import { ImportCollegeRequest } from './types';

export const validateImportInput = (data: ImportCollegeRequest): void => {
  if (!data.scorecardData) {
    throw new Error('scorecardData is required');
  }

  if (!data.scorecardData.id || typeof data.scorecardData.id !== 'number') {
    throw new Error('scorecardData.id is required and must be a number');
  }

  if (!data.scorecardData['school.name'] || typeof data.scorecardData['school.name'] !== 'string') {
    throw new Error('scorecardData[school.name] is required');
  }
};
