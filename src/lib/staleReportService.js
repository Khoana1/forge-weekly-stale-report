import api, { route } from '@forge/api';
import { kvs } from '@forge/kvs';
import { STALE_JQL, STALE_REPORT_KEY } from '../constants.js';
import { log } from './logger.js';

const mapIssue = (issue) => ({
  key: issue.key,
  summary: issue.fields?.summary ?? '',
  status: issue.fields?.status?.name ?? '',
  assignee: issue.fields?.assignee?.displayName ?? 'Chưa được phân công',
  updated: issue.fields?.updated ?? null,
});

export const buildStaleReport = async () => {
  const searchRes = await api.asApp().requestJira(route`/rest/api/3/search/jql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      jql: STALE_JQL,
      maxResults: 50,
      fields: ['summary', 'status', 'assignee', 'updated'],
    }),
  });

  if (!searchRes.ok) {
    const body = await searchRes.text().catch(() => '');
    throw new Error(`JQL search thất bại: HTTP ${searchRes.status} - ${body.slice(0, 200)}`);
  }

  const data = await searchRes.json();
  const issues = (data.issues ?? []).map(mapIssue);

  return {
    generatedAt: new Date().toISOString(),
    jql: STALE_JQL,
    total: data.total ?? issues.length,
    issues,
  };
};

export const saveStaleReport = async () => {
  const startTime = Date.now();
  const report = await buildStaleReport();
  await kvs.set(STALE_REPORT_KEY, report);

  log('info', 'Stale report saved to kvs', {
    key: STALE_REPORT_KEY,
    total: report.total,
    durationMs: Date.now() - startTime,
  });

  return report;
};
