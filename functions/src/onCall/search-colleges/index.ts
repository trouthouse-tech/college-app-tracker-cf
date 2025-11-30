import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as functions from 'firebase-functions';
import { searchCollegesInFirestore } from '../../firebase/services/college';
import { SearchCollegesRequest, SearchCollegesResponse } from './types';
import { validateSearchInput } from './validateSearchInput';

export const searchColleges = onCall<SearchCollegesRequest>(
  {
    maxInstances: 10,
    timeoutSeconds: 30,
  },
  async (request): Promise<SearchCollegesResponse> => {
    const data = request.data;

    functions.logger.info('🔍 searchColleges called', data);

    // STEP 1: Validate input
    try {
      validateSearchInput(data);
    } catch (validationError) {
      functions.logger.warn('⚠️ Validation failed:', validationError);
      throw new HttpsError(
        'invalid-argument',
        validationError instanceof Error ? validationError.message : 'Invalid input'
      );
    }

    // STEP 2: Search Firestore
    functions.logger.info('🔥 Searching Firestore...');

    const page = data.page ?? 0;
    const perPage = data.perPage ?? 20;
    const offset = page * perPage;

    try {
      const result = await searchCollegesInFirestore({
        name: data.name,
        state: data.state,
        city: data.city,
        limit: perPage,
        offset,
      });

      functions.logger.info(`✅ Found ${result.colleges.length} colleges (total: ${result.total})`);

      return {
        success: true,
        data: {
          total: result.total,
          page,
          perPage,
          colleges: result.colleges,
        },
      };
    } catch (error) {
      functions.logger.error('❌ Error searching colleges:', error);
      throw new HttpsError(
        'internal',
        error instanceof Error ? error.message : 'An unexpected error occurred'
      );
    }
  }
);

