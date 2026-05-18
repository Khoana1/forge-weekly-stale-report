import { log } from '../lib/logger.js';
import { saveStaleReport } from '../lib/staleReportService.js';

export const run = async (request, context) => {
  log('info', 'generateStaleReport (scheduled) started', {
    cloudId: context?.cloudId,
  });

  try {
    await saveStaleReport();
  } catch (err) {
    log('error', 'generateStaleReport failed', { error: err.message });
    throw err;
  }
};
