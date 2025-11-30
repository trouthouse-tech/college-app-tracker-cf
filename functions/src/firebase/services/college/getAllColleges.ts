import { College } from '../../../model';
import { getAllDocumentsWithPath } from '../../DocumentRetriever';
import { FIRESTORE_COLLECTIONS } from '../../utils';

export const getAllColleges = async () => {
  return await getAllDocumentsWithPath<College>(FIRESTORE_COLLECTIONS.COLLEGES);
};

