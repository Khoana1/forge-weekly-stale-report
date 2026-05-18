import { STALE_REPORT_KEY } from '../constants.js';
import { log } from '../lib/logger.js';
import { saveStaleReport } from '../lib/staleReportService.js';

export const run = async (request, context) => {
  log('info', 'testStaleReport (webtrigger) started', {
    cloudId: context?.cloudId,
    method: request?.method,
  });

  try {
    const report = await saveStaleReport();
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        success: true,
        key: STALE_REPORT_KEY,
        report,
      }),
    };
  } catch (err) {
    log('error', 'testStaleReport failed', { error: err.message });
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: false, error: err.message }),
    };
  }
};
