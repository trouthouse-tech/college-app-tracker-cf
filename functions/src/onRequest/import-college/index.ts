import { onRequest } from 'firebase-functions/v2/https';
import * as functions from 'firebase-functions';
import { transformScorecardToCollege } from '../../college-scorecard';
import { createCollege, getCollegeByScorecardId } from '../../firebase/services/college';
import { ImportCollegeRequest, ImportCollegeResponse } from './types';
import { validateImportInput } from './validateImportInput';

export const importCollege = onRequest({
  maxInstances: 10,
  timeoutSeconds: 30,
  cors: true,
}, async (req, res) => {
  try {
    functions.logger.info('📥 importCollege called');

    // Only allow POST requests
    if (req.method !== 'POST') {
      res.status(405).json({
        success: false,
        message: 'Method not allowed. Use POST.',
      } as ImportCollegeResponse);
      return;
    }

    // Parse request body
    const data: ImportCollegeRequest = req.body.data || req.body;

    functions.logger.info('📝 Import request for:', data.scorecardData?.['school.name']);

    // STEP 1: Validate input
    try {
      validateImportInput(data);
    } catch (validationError) {
      functions.logger.warn('⚠️ Validation failed:', validationError);
      res.status(400).json({
        success: false,
        message: validationError instanceof Error ? validationError.message : 'Invalid input',
      } as ImportCollegeResponse);
      return;
    }

    // STEP 2: Check if college already exists in Firestore
    functions.logger.info('🔍 Checking if college already exists...');
    const existingCollege = await getCollegeByScorecardId(data.scorecardData.id);

    if (existingCollege) {
      functions.logger.info(`✅ College already exists: ${existingCollege.id}`);
      res.status(409).json({
        success: false,
        message: 'College already exists in your list',
        collegeId: existingCollege.id,
      } as ImportCollegeResponse);
      return;
    }

    // STEP 3: Transform and save to Firestore
    functions.logger.info('💾 Transforming and saving college...');
    const college = transformScorecardToCollege(data.scorecardData);

    const result = await createCollege(college);

    if (result.error) {
      functions.logger.error('❌ Error saving college:', result.error);
      res.status(500).json({
        success: false,
        message: 'Failed to save college to database',
      } as ImportCollegeResponse);
      return;
    }

    functions.logger.info(`✅ College imported successfully: ${college.id} - ${college.name}`);

    res.json({
      success: true,
      message: 'College imported successfully',
      collegeId: college.id,
    } as ImportCollegeResponse);

  } catch (error) {
    functions.logger.error('❌ Error in importCollege:', error);

    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'An unexpected error occurred',
    } as ImportCollegeResponse);
  }
});
