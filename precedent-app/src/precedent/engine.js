/**
 * Precedent engine.
 *
 * Answers one question about a Jira issue: "has this happened before, what was
 * done about it, and did that fix hold?"
 *
 * The design rule, and the whole point of the product: evidence tiers are never
 * blended. Every precedent we return says how we know it is a precedent.
 *
 *   measured  - someone recorded it. A human linked the two issues with a
 *               causal link type, or the issue demonstrably went Done and then
 *               back to not-Done. Facts, from the changelog and the link graph.
 *
 *   inferred  - it merely resembles the issue. Same project, component or
 *               label. A guess, and labelled as one.
 *
 * Rovo's semantic search already does retrieval well, and semantic similarity
 * is an excellent *inferred* signal. What retrieval cannot do is compute what
 * happened to an issue after it was closed: that is not in any document, it is
 * a sequence of state transitions. That computation is this file.
 */

import api, { route } from '@forge/api';

/**
 * Link types on this Jira instance that express CAUSATION or incident
 * relationships, as opposed to loose association. A human chose these
 * deliberately, which is what makes them measured evidence.
 *
 * Verified present on the demo site at Gate 0 (16 link types total).
 * "Relates" is deliberately excluded: it means "somebody thought these were
 * connected", which is not a causal claim.
 */
const CAUSAL_LINK_TYPES = new Set([
  'Problem/Incident',
  'Post-Incident Reviews',
  'Causes',
  'Duplicate',
  'Escalate',
  'Conversation escalation',
  'Developer Escalations',
]);

/**
 * Budgets per source, not one shared cap. Each candidate costs one changelog
 * API call, so the total is bounded — but the sources get reserved slots.
 *
 * Why: with a single shared cap, an issue carrying several low-value links
 * (MOBL-8 has four "is deployed by" links to deployment records) consumed the
 * entire budget and crowded out the similarity candidate that actually
 * mattered — MOBL-36, whose fix demonstrably failed. Reserved slots stop one
 * noisy source starving the others.
 */
const MAX_LINKED = 5;
const MAX_SIMILAR = 5;

/** Fetch JSON from Jira as the app, returning null rather than throwing. */
async function getJson(asApp, path) {
  const response = await asApp.requestJira(path);
  if (!response.ok) return null;
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/**
 * Walk an issue's changelog and work out what actually happened to it.
 *
 * A reopen shows up in the history as a transition OUT of a done-category
 * status, or as the resolution being cleared. Gate 0 proved both forms occur
 * on real data (PLAT-29 records it on status AND resolution), so we watch both
 * and de-duplicate by timestamp.
 */
async function readOutcome(asApp, issueKey, doneStatusNames) {
  const data = await getJson(asApp, route`/rest/api/3/issue/${issueKey}/changelog?maxResults=100`);
  if (!data) return { readable: false };

  const entries = data.values || [];
  const resolvedAt = [];
  const reopenedAt = [];

  for (const entry of entries) {
    for (const item of entry.items || []) {
      const field = item.field;

      if (field === 'resolution') {
        // Resolution set = resolved. Resolution cleared = reopened.
        if (!item.fromString && item.toString) resolvedAt.push(entry.created);
        if (item.fromString && !item.toString) reopenedAt.push(entry.created);
      }

      if (field === 'status') {
        const leftDone = doneStatusNames.has(item.fromString);
        const enteredDone = doneStatusNames.has(item.toString);
        // Ignore Done -> Done, which the seeded data does contain.
        if (enteredDone && !leftDone) resolvedAt.push(entry.created);
        if (leftDone && !enteredDone) reopenedAt.push(entry.created);
      }
    }
  }

  // Two signals can record the same event a second apart. Collapse them.
  const collapse = (timestamps) => {
    const sorted = [...new Set(timestamps)].sort();
    const kept = [];
    for (const t of sorted) {
      const last = kept[kept.length - 1];
      if (!last || Math.abs(new Date(t) - new Date(last)) > 5000) kept.push(t);
    }
    return kept;
  };

  const resolutions = collapse(resolvedAt);
  const reopens = collapse(reopenedAt);

  return {
    readable: true,
    historyEntries: entries.length,
    timesResolved: resolutions.length,
    timesReopened: reopens.length,
    firstResolvedAt: resolutions[0] || null,
    lastReopenedAt: reopens[reopens.length - 1] || null,
    // Did the fix hold? Only answerable if it was resolved at least once.
    fixHeld: resolutions.length === 0 ? null : reopens.length === 0,
  };
}

/** Status names in the "done" category, so we can recognise a resolution. */
async function loadDoneStatusNames(asApp) {
  const statuses = await getJson(asApp, route`/rest/api/3/status`);
  const names = new Set();
  for (const status of statuses || []) {
    if (status?.statusCategory?.key === 'done') names.add(status.name);
  }
  // Fall back to the obvious default if the lookup fails, so we degrade rather
  // than silently report "never resolved" for everything.
  if (names.size === 0) names.add('Done');
  return names;
}

/**
 * MEASURED source 1: issues a human explicitly linked to this one with a
 * causal link type.
 */
function linkedCandidates(issue) {
  const out = [];
  for (const link of issue.fields?.issuelinks || []) {
    const typeName = link.type?.name;
    const other = link.inwardIssue || link.outwardIssue;
    if (!other) continue;

    // A causal link type is a human asserting cause: that is measured.
    // A weak link ("Relates") is a human asserting *association*, which is not
    // a causal claim — so it starts as inferred. It is still better evidence
    // than text resemblance, and it gets promoted to measured if we can prove
    // the linked issue's fix failed. Discarding it entirely lost real cases:
    // ENGS-6 relates to MOBL-36, which was genuinely reopened.
    out.push({
      key: other.key,
      summary: other.fields?.summary || null,
      // The human-readable direction, e.g. "is caused by" vs "causes".
      relationship: link.inwardIssue ? link.type?.inward : link.type?.outward,
      linkType: typeName,
      tier: CAUSAL_LINK_TYPES.has(typeName) ? 'measured' : 'inferred',
    });
  }
  // Causal links first, so they survive the budget cut.
  out.sort((a, b) => (a.tier === b.tier ? 0 : a.tier === 'measured' ? -1 : 1));

  // Cap how many candidates any ONE weak link type may contribute.
  //
  // Real projects attach bulk links: an issue can carry eight "is deployed by"
  // change records, all titled "Deployment N for ...". Left alone they fill the
  // whole budget with rows that say the same thing, and push out the genuinely
  // different candidates behind them. We saw exactly this on MOBL-8, where five
  // deployment records buried two real ones.
  //
  // Causal types are never capped - if a human recorded eight causal links, all
  // eight are evidence and we show them.
  const MAX_PER_WEAK_TYPE = 2;
  const seenPerType = new Map();
  return out.filter((c) => {
    if (CAUSAL_LINK_TYPES.has(c.linkType)) return true;
    const n = (seenPerType.get(c.linkType) || 0) + 1;
    seenPerType.set(c.linkType, n);
    return n <= MAX_PER_WEAK_TYPE;
  });
}

/**
 * INFERRED source: issues that merely look similar. Deliberately cheap — this
 * tier is labelled a guess, and Rovo does this better than we ever would.
 */
async function similarIssues(asApp, issue, excludeKeys) {
  const project = issue.fields?.project?.key;
  if (!project) return [];

  const components = (issue.fields?.components || []).map((c) => c.name);
  const labels = issue.fields?.labels || [];

  const clauses = [`project = "${project}"`, `key != "${issue.key}"`, 'resolution IS NOT EMPTY'];
  if (components.length > 0) {
    clauses.push(`component in (${components.map((c) => `"${c}"`).join(',')})`);
  } else if (labels.length > 0) {
    clauses.push(`labels in (${labels.map((l) => `"${l}"`).join(',')})`);
  }

  const jql = `${clauses.join(' AND ')} ORDER BY updated DESC`;
  const data = await getJson(
    asApp,
    route`/rest/api/3/search/jql?jql=${jql}&maxResults=10&fields=key,summary`
  );

  return (data?.issues || [])
    .filter((i) => !excludeKeys.has(i.key))
    .map((i) => ({ key: i.key, summary: i.fields?.summary || null }));
}

/**
 * Build the precedent report for one issue.
 */
export async function findPrecedent(issueKey) {
  const asApp = api.asApp();

  const issue = await getJson(
    asApp,
    route`/rest/api/3/issue/${issueKey}?fields=summary,project,components,labels,issuelinks,status,resolution,issuetype`
  );
  if (!issue) {
    return { issue: issueKey, error: 'Issue not found or not readable' };
  }

  // Jira returns `self` on every issue regardless of the fields requested:
  // https://<site>.atlassian.net/rest/api/3/issue/10001. That is the only
  // honest source for this site's address, and it costs no extra request and
  // no extra scope.
  //
  // We hand it to the Rovo tools so the agent never has to guess a hostname.
  // Left to itself it guessed one that did not exist, and rendered every
  // issue as a dead "Can't find link" chip. An agent inventing a URL is the
  // same failure this whole app is about, one layer up.
  const siteBase = String(issue.self || '').split('/rest/')[0] || null;
  const browseUrl = (key) => (siteBase && key ? `${siteBase}/browse/${key}` : null);

  const doneStatusNames = await loadDoneStatusNames(asApp);

  // --- Gather candidates, measured first so they win on de-duplication ------
  const linked = linkedCandidates(issue);
  const seen = new Set([issue.key, ...linked.map((l) => l.key)]);
  const similar = await similarIssues(asApp, issue, seen);

  const candidates = [
    ...linked.slice(0, MAX_LINKED).map((l) => ({ ...l, because: 'link' })),
    ...similar.slice(0, MAX_SIMILAR).map((s) => ({ ...s, tier: 'inferred', because: 'similarity' })),
  ];

  // --- Compute what happened to each one -----------------------------------
  const precedents = [];
  for (const candidate of candidates) {
    const outcome = await readOutcome(asApp, candidate.key, doneStatusNames);

    // Two SEPARATE questions, which we used to answer with one word:
    //
    //   1. How strong is the RELATIONSHIP to the issue being viewed?
    //      Measured only when a human recorded a causal link. A shared
    //      component is a guess, however suggestive.
    //
    //   2. What is the OUTCOME of that candidate?
    //      Always read from its own changelog, so always measured when the
    //      changelog is readable.
    //
    // Collapsing these into a single "measured" badge overclaimed. An issue
    // found only by shared component, whose fix provably failed, has a
    // measured OUTCOME and an inferred LINK - and saying so is the whole point
    // of this app. The row now states both.
    const linkEvidence = candidate.tier === 'measured' ? 'measured' : 'inferred';
    const outcomeEvidence = outcome.readable ? 'measured' : 'unreadable';

    // A proven reopen still earns a place in the top section: it is the rare,
    // high-value case. But it is promoted on its OUTCOME, and the row says so.
    const promoted = linkEvidence === 'inferred' && outcome.timesReopened > 0;

    precedents.push({
      key: candidate.key,
      url: browseUrl(candidate.key),
      summary: candidate.summary,
      tier: linkEvidence === 'measured' || promoted ? 'measured' : 'inferred',
      linkEvidence,
      outcomeEvidence,
      // Why this row is in the section it is in, in plain words.
      basis:
        linkEvidence === 'measured'
          ? `causal link: ${candidate.relationship || candidate.linkType}`
          : promoted
            ? 'promoted: its fix provably failed'
            : candidate.because === 'link'
              ? `weak link: ${candidate.relationship || candidate.linkType}`
              : 'shared component or label',
      evidence: promoted
        ? candidate.because === 'link'
          ? `linked: ${candidate.relationship} + reopened`
          : 'reopened'
        : candidate.because === 'link'
          ? `linked: ${candidate.relationship || candidate.linkType}`
          : 'similarity only',
      outcome,
    });
  }

  // --- Rank: measured above inferred, reopened above held -------------------
  precedents.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier === 'measured' ? -1 : 1;
    const aReopened = a.outcome.timesReopened || 0;
    const bReopened = b.outcome.timesReopened || 0;
    return bReopened - aReopened;
  });

  // Two counts, not one. measuredLinks is the strong claim: a human recorded a
  // causal link between that issue and this one. promoted is weaker: the link
  // is only inferred, but that issue's fix provably failed, which is enough to
  // earn it the top section. Adding them together and calling the total
  // "measured" is the same conflation we just removed from the rows, one level
  // up - and the headline is the part a reader believes without checking.
  const measuredLinks = precedents.filter((p) => p.linkEvidence === 'measured').length;
  const promotedCount = precedents.filter(
    (p) => p.tier === 'measured' && p.linkEvidence !== 'measured',
  ).length;
  const measuredCount = measuredLinks + promotedCount;

  return {
    issue: {
      key: issue.key,
      url: browseUrl(issue.key),
      summary: issue.fields?.summary || null,
      project: issue.fields?.project?.key || null,
      status: issue.fields?.status?.name || null,
    },
    // Saying "nothing" is a feature. We do not pad the list to look useful.
    verdict:
      precedents.length === 0
        ? 'no precedent found'
        : measuredLinks > 0
          ? `${measuredLinks} measured precedent${measuredLinks === 1 ? '' : 's'}`
          : promotedCount > 0
            ? `${promotedCount} earlier fix${promotedCount === 1 ? '' : 'es'} provably failed — no measured link`
            : 'no measured precedent — only resemblance',
    counts: {
      measured: measuredCount,
      measuredLinks,
      promoted: promotedCount,
      inferred: precedents.length - measuredCount,
    },
    precedents,
  };
}
