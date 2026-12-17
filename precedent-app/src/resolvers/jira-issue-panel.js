import Resolver from '@forge/resolver';
import { findPrecedent } from '../precedent/engine';

const resolver = new Resolver();

/**
 * Called by the issue panel. The issue key comes from the extension context
 * rather than the frontend, so the panel cannot ask about an issue the viewer
 * is not already looking at.
 */
resolver.define('getPrecedent', async (req) => {
  const issueKey = req.context?.extension?.issue?.key;
  if (!issueKey) {
    return { error: 'No issue in context' };
  }
  return findPrecedent(issueKey);
});

export const handler = resolver.getDefinitions();
