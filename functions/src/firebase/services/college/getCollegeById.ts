import { College } from '../../../model';
import { getDocumentWithPathAndId } from '../../DocumentRetriever';
import { FIRESTORE_COLLECTIONS } from '../../utils';

export const getCollegeById = async (collegeId: string) => {
  return await getDocumentWithPathAndId<College>(FIRESTORE_COLLECTIONS.COLLEGES, collegeId);
};

