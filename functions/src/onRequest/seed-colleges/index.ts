import { onRequest } from 'firebase-functions/v2/https';
import * as functions from 'firebase-functions';
import { fetchCollegesFromScorecard, transformScorecardToCollege } from '../../college-scorecard';
import { createCollege, getCollegeByScorecardId } from '../../firebase/services/college';
import { SeedCollegesRequest, SeedCollegesResponse } from './types';

const COLLEGE_SCORECARD_API_KEY = process.env.COLLEGE_SCORECARD_API_KEY || '';

export const seedColleges = onRequest({
  maxInstances: 1,
  timeoutSeconds: 540,
  memory: '1GiB',
  cors: true,
}, async (req, res) => {
  try {
    functions.logger.info('🌱 seedColleges called');

    // Only allow POST requests
    if (req.method !== 'POST') {
      res.status(405).json({
        success: false,
        message: 'Method not allowed. Use POST.',
      } as SeedCollegesResponse);
      return;
    }

    // Parse request body
    const data: SeedCollegesRequest = req.body.data || req.body || {};
    const page = data.page ?? 0;
    const perPage = data.perPage ?? 100;
    const stateFilter = data.stateFilter;
    const dryRun = data.dryRun ?? false;

    functions.logger.info('📝 Seed params:', { page, perPage, stateFilter, dryRun });

    // STEP 1: Validate API key
    if (!COLLEGE_SCORECARD_API_KEY) {
      functions.logger.error('❌ College Scorecard API key not configured');
      res.status(500).json({
        success: false,
        message: 'Server configuration error: API key not set',
      } as SeedCollegesResponse);
      return;
    }

    // STEP 2: Fetch colleges from Scorecard API
    functions.logger.info(`🌐 Fetching page ${page} from College Scorecard API...`);
    
    const scorecardResponse = await fetchCollegesFromScorecard(COLLEGE_SCORECARD_API_KEY, {
      state: stateFilter,
      page,
      perPage,
    });

    const totalFromApi = scorecardResponse.metadata.total;
    const hasMorePages = (page + 1) * perPage < totalFromApi;

    functions.logger.info(`📊 API returned ${scorecardResponse.results.length} colleges (total: ${totalFromApi})`);

    if (dryRun) {
      functions.logger.info('🧪 Dry run - not saving to Firestore');
      res.json({
        success: true,
        message: 'Dry run completed',
        data: {
          totalFromApi,
          collegesImported: 0,
          collegesSkipped: scorecardResponse.results.length,
          currentPage: page,
          hasMorePages,
        },
      } as SeedCollegesResponse);
      return;
    }

    // STEP 3: Import each college to Firestore
    let imported = 0;
    let skipped = 0;

    for (const school of scorecardResponse.results) {
      try {
        // Check if already exists
        const existing = await getCollegeByScorecardId(school.id);
        
        if (existing) {
          skipped++;
          continue;
        }

        // Transform and save
        const college = transformScorecardToCollege(school);
        await createCollege(college);
        imported++;

        if (imported % 10 === 0) {
          functions.logger.info(`💾 Imported ${imported} colleges...`);
        }
      } catch (error) {
        functions.logger.warn(`⚠️ Failed to import college ${school.id}:`, error);
        skipped++;
      }
    }

    functions.logger.info(`✅ Seed complete: ${imported} imported, ${skipped} skipped`);

    res.json({
      success: true,
      message: `Imported ${imported} colleges, skipped ${skipped}`,
      data: {
        totalFromApi,
        collegesImported: imported,
        collegesSkipped: skipped,
        currentPage: page,
        hasMorePages,
      },
    } as SeedCollegesResponse);

  } catch (error) {
    functions.logger.error('❌ Error in seedColleges:', error);

    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'An unexpected error occurred',
    } as SeedCollegesResponse);
  }
});

