/**
 * Rovo tools.
 *
 * These are the point of the project. Rovo already does retrieval well - its
 * semantic search will happily find issues that are *about* the same thing.
 * What it cannot do is tell you what happened to those issues afterwards,
 * because that is not written in any document: it is a sequence of state
 * transitions in the changelog.
 *
 * So we do not expose a "find similar issues" tool. We expose the computation
 * Rovo is missing, and let Rovo keep doing the part it is good at.
 */

import api, { route } from '@forge/api';
import { findPrecedent } from './precedent/engine';

/**
 * Tool: find_precedent
 * Given an issue, what has happened before, and how do we know?
 */
export async function findPrecedentAction(payload) {
  const issueKey = payload?.issueKey;
  if (!issueKey) return { error: 'issueKey is required' };

  const report = await findPrecedent(issueKey);
  if (report.error) return report;

  // Shape the answer for a language model rather than for a UI. Spell the
  // evidence tier out in words, so the agent cannot quietly present a guess
  // as a fact when it summarises this.
  return {
    issue: report.issue,
    verdict: report.verdict,
    guidance:
      'Each entry carries TWO independent evidence levels. Do not merge them. ' +
      'linkEvidence describes how this issue relates to the one being viewed: ' +
      '"measured" means a human recorded a causal link; "inferred" means a weak ' +
      'link or a shared component, which is a guess. outcomeEvidence describes ' +
      'what happened to that issue afterwards, read from its own changelog. ' +
      'An entry can have a measured OUTCOME and an inferred LINK - its fix ' +
      'provably failed, but its relevance here is not established. Say both. ' +
      'Never describe such an entry as simply "measured". If there are no ' +
      'measured links at all, say so plainly instead of presenting resemblance ' +
      'as evidence. ' +
      'Every entry carries a "url" for this site. When you link an issue, use ' +
      'that url exactly. Do not build a Jira URL yourself and do not guess a ' +
      'site hostname - a link you invent will be dead, and inventing one here ' +
      'is the same mistake this tool exists to stop.',
    measured: report.precedents
      .filter((p) => p.tier === 'measured')
      .map((p) => ({
        key: p.key,
        url: p.url,
        summary: p.summary,
        linkEvidence: p.linkEvidence,
        outcomeEvidence: p.outcomeEvidence,
        whyThisCounts: p.basis || p.evidence,
        timesResolved: p.outcome.timesResolved,
        timesReopened: p.outcome.timesReopened,
        fixHeld: p.outcome.fixHeld,
      })),
    inferred: report.precedents
      .filter((p) => p.tier === 'inferred')
      .map((p) => ({
        key: p.key,
        url: p.url,
        summary: p.summary,
        linkEvidence: p.linkEvidence,
        outcomeEvidence: p.outcomeEvidence,
        basis: p.basis || p.evidence,
      })),
  };
}

/**
 * Tool: did_fix_hold
 * The narrow question, for one issue. Useful when an agent already knows which
 * issue it cares about and only wants the outcome.
 */
export async function didFixHoldAction(payload) {
  const issueKey = payload?.issueKey;
  if (!issueKey) return { error: 'issueKey is required' };

  const asApp = api.asApp();
  const response = await asApp.requestJira(
    route`/rest/api/3/issue/${issueKey}/changelog?maxResults=100`
  );
  if (!response.ok) {
    return { issue: issueKey, error: `Changelog not readable (HTTP ${response.status})` };
  }
  const data = await response.json();

  // Count transitions out of a done state, from either signal. Gate 0 showed
  // reopens are recorded on `status`, on `resolution`, or on both.
  let resolvedCount = 0;
  let reopenedCount = 0;
  const timeline = [];
  for (const entry of data.values || []) {
    for (const item of entry.items || []) {
      if (item.field === 'resolution') {
        if (!item.fromString && item.toString) {
          resolvedCount += 1;
          timeline.push({ at: entry.created, event: 'resolved' });
        }
        if (item.fromString && !item.toString) {
          reopenedCount += 1;
          timeline.push({ at: entry.created, event: 'reopened' });
        }
      }
    }
  }

  return {
    issue: issueKey,
    timesResolved: resolvedCount,
    timesReopened: reopenedCount,
    fixHeld: resolvedCount === 0 ? null : reopenedCount === 0,
    answer:
      resolvedCount === 0
        ? 'This issue was never resolved, so there is no fix to judge.'
        : reopenedCount === 0
          ? 'The fix held. This issue was resolved and never reopened.'
          : `The fix did NOT hold. This issue was reopened ${reopenedCount} time(s) after being resolved.`,
    timeline,
    confidence: 'measured - read from the issue changelog, not inferred',
  };
}
