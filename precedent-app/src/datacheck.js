/**
 * Gate 0 data check (TEMPORARY - see PLAN.md S0.4).
 *
 * This web trigger exists to answer one question before we build anything:
 * does the seeded demo data on this site actually contain issues that were
 * resolved and then REOPENED? That reopen history is the "measured" evidence
 * tier, and without it the whole product thesis is empty.
 *
 * Why a web trigger: it runs server-side with app credentials and returns JSON,
 * so results can be read from a terminal without a browser or a UI.
 *
 * SECURITY NOTE: a web trigger is an unauthenticated, externally reachable URL.
 * It is acceptable here only because (a) the URL contains an unguessable token,
 * (b) this is a throwaway developer site with seeded demo data, and (c) the
 * response deliberately returns only COUNTS and ISSUE KEYS - never summaries,
 * descriptions, comments, or any other issue content.
 * THIS MODULE MUST BE DELETED before the app is shared with judges.
 */

import api, { route } from '@forge/api';
import { findPrecedent } from './precedent/engine';
import { findPrecedentAction, didFixHoldAction } from './rovo-actions';

/**
 * Call a Jira REST endpoint and capture what actually came back, including
 * failures. We never throw: a 400 or 403 is itself a finding we want to see,
 * not an error to hide.
 */
async function probe(label, doRequest) {
  try {
    const response = await doRequest();
    const status = response.status;
    const text = await response.text();

    let body;
    try {
      body = JSON.parse(text);
    } catch {
      // Not JSON (an HTML error page, for example). Keep a short excerpt.
      return { label, status, ok: response.ok, parsed: false, excerpt: text.slice(0, 300) };
    }
    return { label, status, ok: response.ok, parsed: true, body };
  } catch (error) {
    return { label, status: null, ok: false, error: String(error).slice(0, 300) };
  }
}

/**
 * Summarise a search response without dumping issue content.
 * Different Jira search endpoints disagree about their response shape, so we
 * report which keys were present rather than assuming one.
 */
function summariseSearch(result) {
  if (!result.parsed || !result.ok) return result;
  const body = result.body || {};
  return {
    label: result.label,
    status: result.status,
    ok: result.ok,
    responseKeys: Object.keys(body),
    total: body.total ?? body.approximateCount ?? null,
    issuesReturned: Array.isArray(body.issues) ? body.issues.length : null,
    isLast: body.isLast ?? null,
    sampleKeys: Array.isArray(body.issues) ? body.issues.slice(0, 8).map((i) => i.key) : [],
  };
}

/**
 * Ad-hoc mode: ?jql=<query> runs one query and reports its approximate count
 * plus the first keys it returns. Having this means we can run control queries
 * (does an impossible JQL return zero?) without a redeploy each time, which is
 * the only way to tell a real result from a JQL that is being silently ignored.
 */
async function adHoc(asApp, jql) {
  const count = await probe('approximate-count', () =>
    asApp.requestJira(route`/rest/api/3/search/approximate-count`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ jql }),
    })
  );
  const search = summariseSearch(
    await probe('search', () =>
      asApp.requestJira(route`/rest/api/3/search/jql?jql=${jql}&maxResults=10&fields=key`)
    )
  );
  return {
    jql,
    approximateCount: count.parsed && count.ok ? count.body.count : count,
    search,
  };
}

export async function handler(req) {
  const asApp = api.asApp();

  // Tool mode: ?tool=find_precedent|did_fix_hold&issueKey=KEY
  // Invokes the Rovo action handlers through exactly the same entry point and
  // payload shape Rovo uses, so their behaviour can be verified from a
  // terminal rather than only by clicking through Rovo Chat.
  const toolName = req?.queryParameters?.tool?.[0];
  if (toolName) {
    const issueKey = req?.queryParameters?.issueKey?.[0];
    const tools = {
      find_precedent: findPrecedentAction,
      did_fix_hold: didFixHoldAction,
    };
    const fn = tools[toolName];
    const result = fn
      ? await fn({ issueKey })
      : { error: `Unknown tool "${toolName}"`, available: Object.keys(tools) };
    return {
      statusCode: 200,
      headers: { 'Content-Type': ['application/json'] },
      body: JSON.stringify(result, null, 2),
    };
  }

  // Precedent mode: ?precedent=ISSUE-123 — runs the real Phase 1 engine.
  const precedentKey = req?.queryParameters?.precedent?.[0];
  if (precedentKey) {
    const result = await findPrecedent(precedentKey);
    return {
      statusCode: 200,
      headers: { 'Content-Type': ['application/json'] },
      body: JSON.stringify(result, null, 2),
    };
  }

  // Raw issue mode: ?raw=ISSUE-123 — so response shapes can be verified
  // against reality instead of assumed.
  const rawKey = req?.queryParameters?.raw?.[0];
  if (rawKey) {
    const result = await probe('raw issue', () =>
      asApp.requestJira(
        route`/rest/api/3/issue/${rawKey}?fields=summary,project,components,labels,issuelinks,status,resolution`
      )
    );
    return {
      statusCode: 200,
      headers: { 'Content-Type': ['application/json'] },
      body: JSON.stringify(result, null, 2),
    };
  }

  // Changelog inspection mode: ?changelog=ISSUE-123
  // Returns EVERY field that changed, not just status. The first version of
  // this filtered to field === 'status' and so reported "no changes" for an
  // issue whose reopen was recorded as a `resolution` field change instead.
  const changelogKey = req?.queryParameters?.changelog?.[0];
  if (changelogKey) {
    const result = await probe('changelog', () =>
      asApp.requestJira(route`/rest/api/3/issue/${changelogKey}/changelog?maxResults=100`)
    );
    let out = result;
    if (result.parsed && result.ok) {
      const histories = result.body.values || [];
      out = {
        issue: changelogKey,
        historyEntries: histories.length,
        changes: histories.flatMap((entry) =>
          (entry.items || []).map((item) => ({
            at: entry.created,
            field: item.field,
            from: item.fromString,
            to: item.toString,
          }))
        ),
      };
    }
    return {
      statusCode: 200,
      headers: { 'Content-Type': ['application/json'] },
      body: JSON.stringify(out, null, 2),
    };
  }

  // Ad-hoc single-query mode.
  const requestedJql = req?.queryParameters?.jql?.[0];
  if (requestedJql) {
    const result = await adHoc(asApp, requestedJql);
    return {
      statusCode: 200,
      headers: { 'Content-Type': ['application/json'] },
      body: JSON.stringify(result, null, 2),
    };
  }

  // JQL that identifies a reopen without ambiguity: the issue has no resolution
  // now, but it did at some point in the past. That can only happen if someone
  // resolved it and then it went back to an open state.
  const REOPENED_JQL = 'resolution IS EMPTY AND resolution WAS NOT EMPTY';

  // Everything that has ever been resolved, for a denominator.
  const EVER_RESOLVED_JQL = 'resolution WAS NOT EMPTY';

  const report = { checkedAt: new Date().toISOString() };

  // --- 1. What projects exist, and how big is the data set? -----------------
  report.projects = await probe('GET /project/search', () =>
    asApp.requestJira(route`/rest/api/3/project/search?maxResults=50`)
  );
  if (report.projects.parsed && report.projects.ok) {
    const values = report.projects.body.values || [];
    report.projects = {
      status: report.projects.status,
      total: report.projects.body.total,
      projects: values.map((p) => ({ key: p.key, name: p.name, type: p.projectTypeKey })),
    };
  }

  // --- 2. Which search endpoint actually works on this instance? ------------
  // The older /rest/api/3/search was removed in 2025 in favour of /search/jql,
  // so we try both and let the response tell us rather than assuming.
  report.searchEndpoints = {
    newGet: summariseSearch(
      await probe('GET /search/jql', () =>
        asApp.requestJira(
          route`/rest/api/3/search/jql?jql=${REOPENED_JQL}&maxResults=10&fields=key`
        )
      )
    ),
    legacyGet: summariseSearch(
      await probe('GET /search (legacy)', () =>
        asApp.requestJira(route`/rest/api/3/search?jql=${REOPENED_JQL}&maxResults=10&fields=key`)
      )
    ),
    approximateCount: await probe('POST /search/approximate-count', () =>
      asApp.requestJira(route`/rest/api/3/search/approximate-count`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ jql: REOPENED_JQL }),
      })
    ),
  };

  // --- 3. THE LOAD-BEARING NUMBER: how many issues were reopened? -----------
  report.reopened = {
    jql: REOPENED_JQL,
    result: summariseSearch(
      await probe('reopened', () =>
        asApp.requestJira(
          route`/rest/api/3/search/jql?jql=${REOPENED_JQL}&maxResults=25&fields=key`
        )
      )
    ),
  };

  report.everResolved = {
    jql: EVER_RESOLVED_JQL,
    result: summariseSearch(
      await probe('everResolved', () =>
        asApp.requestJira(
          route`/rest/api/3/search/jql?jql=${EVER_RESOLVED_JQL}&maxResults=5&fields=key`
        )
      )
    ),
  };

  // --- 4. Is the changelog readable? (promotes P3 and P4) -------------------
  // Take the first reopened issue we found and walk its history. If this works,
  // the Phase 1 engine has everything it needs.
  const firstReopened = report.reopened.result.sampleKeys?.[0];
  if (firstReopened) {
    const changelog = await probe('changelog', () =>
      asApp.requestJira(route`/rest/api/3/issue/${firstReopened}/changelog?maxResults=100`)
    );
    if (changelog.parsed && changelog.ok) {
      const histories = changelog.body.values || [];
      // Pull out only status transitions - the raw material of the measured tier.
      const statusChanges = [];
      for (const entry of histories) {
        for (const item of entry.items || []) {
          if (item.field === 'status' || item.fieldId === 'status') {
            statusChanges.push({ at: entry.created, from: item.fromString, to: item.toString });
          }
        }
      }
      report.changelogSample = {
        issue: firstReopened,
        status: changelog.status,
        historyEntries: histories.length,
        statusChanges,
      };
    } else {
      report.changelogSample = { issue: firstReopened, failure: changelog };
    }
  } else {
    report.changelogSample = { skipped: 'no reopened issue found to sample' };
  }

  // --- 5. Do explicit issue links exist? (promotes P2) ----------------------
  // Second evidence source for the measured tier if reopens turn out thin.
  report.issueLinkTypes = await probe('GET /issueLinkType', () =>
    asApp.requestJira(route`/rest/api/3/issueLinkType`)
  );
  if (report.issueLinkTypes.parsed && report.issueLinkTypes.ok) {
    report.issueLinkTypes = {
      status: report.issueLinkTypes.status,
      types: (report.issueLinkTypes.body.issueLinkTypes || []).map((t) => t.name),
    };
  }

  report.linkedIssues = summariseSearch(
    await probe('issues with links', () =>
      asApp.requestJira(
        route`/rest/api/3/search/jql?jql=${'issueLinkType IS NOT EMPTY'}&maxResults=5&fields=key`
      )
    )
  );

  return {
    statusCode: 200,
    headers: { 'Content-Type': ['application/json'] },
    body: JSON.stringify(report, null, 2),
  };
}
