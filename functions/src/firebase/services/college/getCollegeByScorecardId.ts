import { College } from '../../../model';
import { getDocumentsWithCriteria, WhereCriteria } from '../../DocumentRetriever';
import { FIRESTORE_COLLECTIONS } from '../../utils';

export const getCollegeByScorecardId = async (scorecardId: number) => {
  const criteria: WhereCriteria<College> = {
    field: 'scorecardId',
    operation: '==',
    criteria: scorecardId,
  };

  const result = await getDocumentsWithCriteria<College>(FIRESTORE_COLLECTIONS.COLLEGES, criteria);

  if (result.wasSuccessful && result.data && result.data.length > 0) {
    return result.data[0];
  }

  return null;
};

