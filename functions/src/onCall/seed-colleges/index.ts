import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as functions from 'firebase-functions';
import { fetchCollegesFromScorecard, transformScorecardToCollege, MAX_PER_PAGE } from '../../college-scorecard';
import { createCollege, getCollegeByScorecardId } from '../../firebase/services/college';

const COLLEGE_SCORECARD_API_KEY = process.env.COLLEGE_SCORECARD_API_KEY || '';

type SeedCollegesRequest = {
  stateFilter?: string;
  maxPages?: number;
};

type SeedCollegesResponse = {
  success: boolean;
  message?: string;
  data?: {
    totalFromApi: number;
    totalImported: number;
    totalSkipped: number;
    pagesProcessed: number;
  };
};

export const seedCollegesCallable = onCall<SeedCollegesRequest>(
  {
    maxInstances: 1,
    timeoutSeconds: 540,
    memory: '2GiB',
  },
  async (request): Promise<SeedCollegesResponse> => {
    const data = request.data;
    const stateFilter = data.stateFilter;
    const maxPages = data.maxPages ?? 10; // Limit pages for safety

    functions.logger.info('🌱 seedCollegesCallable called', { stateFilter, maxPages });

    // Validate API key
    if (!COLLEGE_SCORECARD_API_KEY) {
      throw new HttpsError('failed-precondition', 'College Scorecard API key not configured');
    }

    try {
      // Get first page to know total count
      functions.logger.info('🌐 Fetching initial page...');
      const initialResponse = await fetchCollegesFromScorecard(COLLEGE_SCORECARD_API_KEY, {
        state: stateFilter,
        page: 0,
        perPage: MAX_PER_PAGE,
      });

      const totalFromApi = initialResponse.metadata.total;
      const totalPages = Math.min(Math.ceil(totalFromApi / MAX_PER_PAGE), maxPages);

      functions.logger.info(`📊 Total colleges: ${totalFromApi}, processing ${totalPages} pages`);

      let totalImported = 0;
      let totalSkipped = 0;
      let pagesProcessed = 0;

      for (let page = 0; page < totalPages; page++) {
        functions.logger.info(`📄 Processing page ${page + 1}/${totalPages}...`);

        const pageResponse = page === 0
          ? initialResponse
          : await fetchCollegesFromScorecard(COLLEGE_SCORECARD_API_KEY, {
              state: stateFilter,
              page,
              perPage: MAX_PER_PAGE,
            });

        for (const school of pageResponse.results) {
          try {
            const existing = await getCollegeByScorecardId(school.id);
            if (existing) {
              totalSkipped++;
              continue;
            }

            const college = transformScorecardToCollege(school);
            await createCollege(college);
            totalImported++;
          } catch (error) {
            functions.logger.warn(`⚠️ Failed to import college ${school.id}:`, error);
            totalSkipped++;
          }
        }

        pagesProcessed++;
        functions.logger.info(`✅ Page ${page + 1} done: ${totalImported} imported, ${totalSkipped} skipped`);

        // Small delay between pages
        if (page < totalPages - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      functions.logger.info(`🎉 Seed complete: ${totalImported} imported, ${totalSkipped} skipped`);

      return {
        success: true,
        message: `Imported ${totalImported} colleges, skipped ${totalSkipped}`,
        data: {
          totalFromApi,
          totalImported,
          totalSkipped,
          pagesProcessed,
        },
      };
    } catch (error) {
      functions.logger.error('❌ Error in seedCollegesCallable:', error);
      throw new HttpsError(
        'internal',
        error instanceof Error ? error.message : 'An unexpected error occurred'
      );
    }
  }
);

