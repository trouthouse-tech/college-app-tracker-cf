import { onRequest } from 'firebase-functions/v2/https';
import * as functions from 'firebase-functions';
import { fetchCollegesFromScorecard, transformScorecardToCollege, MAX_PER_PAGE } from '../../college-scorecard';
import { createCollege, getCollegeByScorecardId } from '../../firebase/services/college';
import { SeedAllCollegesRequest, SeedAllCollegesResponse } from './types';

const COLLEGE_SCORECARD_API_KEY = process.env.COLLEGE_SCORECARD_API_KEY || '';

export const seedAllColleges = onRequest({
  maxInstances: 1,
  timeoutSeconds: 540,
  memory: '2GiB',
  cors: true,
}, async (req, res) => {
  try {
    functions.logger.info('🌱🌱 seedAllColleges called - FULL DATABASE SEED');

    // Only allow POST requests
    if (req.method !== 'POST') {
      res.status(405).json({
        success: false,
        message: 'Method not allowed. Use POST.',
      } as SeedAllCollegesResponse);
      return;
    }

    // Parse request body
    const data: SeedAllCollegesRequest = req.body.data || req.body || {};
    const stateFilter = data.stateFilter;
    const batchSize = Math.min(data.batchSize ?? MAX_PER_PAGE, MAX_PER_PAGE);

    functions.logger.info('📝 Seed params:', { stateFilter, batchSize });

    // STEP 1: Validate API key
    if (!COLLEGE_SCORECARD_API_KEY) {
      functions.logger.error('❌ College Scorecard API key not configured');
      res.status(500).json({
        success: false,
        message: 'Server configuration error: API key not set',
      } as SeedAllCollegesResponse);
      return;
    }

    // STEP 2: Get first page to know total count
    functions.logger.info('🌐 Fetching initial page to get total count...');
    
    const initialResponse = await fetchCollegesFromScorecard(COLLEGE_SCORECARD_API_KEY, {
      state: stateFilter,
      page: 0,
      perPage: batchSize,
    });

    const totalFromApi = initialResponse.metadata.total;
    const totalPages = Math.ceil(totalFromApi / batchSize);

    functions.logger.info(`📊 Total colleges to import: ${totalFromApi} across ${totalPages} pages`);

    // STEP 3: Process all pages
    let totalImported = 0;
    let totalSkipped = 0;
    let pagesProcessed = 0;

    for (let page = 0; page < totalPages; page++) {
      functions.logger.info(`📄 Processing page ${page + 1}/${totalPages}...`);

      // Fetch page (reuse initial response for page 0)
      const pageResponse = page === 0 
        ? initialResponse 
        : await fetchCollegesFromScorecard(COLLEGE_SCORECARD_API_KEY, {
            state: stateFilter,
            page,
            perPage: batchSize,
          });

      // Process each college in the page
      for (const school of pageResponse.results) {
        try {
          // Check if already exists
          const existing = await getCollegeByScorecardId(school.id);
          
          if (existing) {
            totalSkipped++;
            continue;
          }

          // Transform and save
          const college = transformScorecardToCollege(school);
          await createCollege(college);
          totalImported++;
        } catch (error) {
          functions.logger.warn(`⚠️ Failed to import college ${school.id}:`, error);
          totalSkipped++;
        }
      }

      pagesProcessed++;
      functions.logger.info(`✅ Page ${page + 1} complete: ${totalImported} imported, ${totalSkipped} skipped so far`);

      // Small delay between pages to avoid rate limiting
      if (page < totalPages - 1) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    functions.logger.info(`🎉 FULL SEED COMPLETE: ${totalImported} imported, ${totalSkipped} skipped`);

    res.json({
      success: true,
      message: `Full seed complete: ${totalImported} colleges imported, ${totalSkipped} skipped`,
      data: {
        totalFromApi,
        totalImported,
        totalSkipped,
        pagesProcessed,
      },
    } as SeedAllCollegesResponse);

  } catch (error) {
    functions.logger.error('❌ Error in seedAllColleges:', error);

    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'An unexpected error occurred',
    } as SeedAllCollegesResponse);
  }
});

