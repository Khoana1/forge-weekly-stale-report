import Resolver from '@forge/resolver';
import { kvs } from '@forge/kvs';
import { STALE_REPORT_KEY } from '../constants.js';

const resolver = new Resolver();

resolver.define('getStaleReport', async () => {
  const report = await kvs.get(STALE_REPORT_KEY);
  return report ?? null;
});

export const handler = resolver.getDefinitions();
