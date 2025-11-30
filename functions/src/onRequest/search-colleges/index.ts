import { onRequest } from 'firebase-functions/v2/https';
import * as functions from 'firebase-functions';
import { searchCollegesInFirestore } from '../../firebase/services/college';
import { SearchCollegesRequest, SearchCollegesResponse } from './types';
import { validateSearchInput } from './validateSearchInput';

export const searchColleges = onRequest({
  maxInstances: 10,
  timeoutSeconds: 30,
  cors: true,
}, async (req, res) => {
  try {
    functions.logger.info('🔍 searchColleges called');

    // Only allow GET or POST requests
    if (req.method !== 'GET' && req.method !== 'POST') {
      res.status(405).json({
        success: false,
        message: 'Method not allowed. Use GET or POST.',
      } as SearchCollegesResponse);
      return;
    }

    // Parse request - support both query params (GET) and body (POST)
    let data: SearchCollegesRequest;
    if (req.method === 'GET') {
      data = {
        name: req.query.name as string | undefined,
        state: req.query.state as string | undefined,
        city: req.query.city as string | undefined,
        page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
        perPage: req.query.perPage ? parseInt(req.query.perPage as string, 10) : undefined,
      };
    } else {
      data = req.body.data || req.body;
    }

    functions.logger.info('📝 Search params:', data);

    // STEP 1: Validate input
    try {
      validateSearchInput(data);
    } catch (validationError) {
      functions.logger.warn('⚠️ Validation failed:', validationError);
      res.status(400).json({
        success: false,
        message: validationError instanceof Error ? validationError.message : 'Invalid input',
      } as SearchCollegesResponse);
      return;
    }

    // STEP 2: Search Firestore
    functions.logger.info('🔥 Searching Firestore...');
    
    const page = data.page ?? 0;
    const perPage = data.perPage ?? 20;
    const offset = page * perPage;

    const result = await searchCollegesInFirestore({
      name: data.name,
      state: data.state,
      city: data.city,
      limit: perPage,
      offset,
    });

    functions.logger.info(`✅ Found ${result.colleges.length} colleges (total: ${result.total})`);

    res.json({
      success: true,
      data: {
        total: result.total,
        page,
        perPage,
        colleges: result.colleges,
      },
    });

  } catch (error) {
    functions.logger.error('❌ Error in searchColleges:', error);

    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'An unexpected error occurred',
    } as SearchCollegesResponse);
  }
});
