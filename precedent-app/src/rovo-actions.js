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
      'MEASURED entries are facts: a human linked the issues causally, or the ' +
      'issue demonstrably went Done and then back to not-Done. INFERRED entries ' +
      'are resemblance only and must be described as such. If there are no ' +
      'measured entries, say so plainly instead of presenting resemblance as evidence.',
    measured: report.precedents
      .filter((p) => p.tier === 'measured')
      .map((p) => ({
        key: p.key,
        summary: p.summary,
        whyThisCounts: p.evidence,
        timesResolved: p.outcome.timesResolved,
        timesReopened: p.outcome.timesReopened,
        fixHeld: p.outcome.fixHeld,
      })),
    inferred: report.precedents
      .filter((p) => p.tier === 'inferred')
      .map((p) => ({ key: p.key, summary: p.summary, basis: p.evidence })),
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
