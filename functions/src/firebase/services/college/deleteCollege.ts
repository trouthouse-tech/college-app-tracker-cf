import { deleteDocument } from '../../DocumentMutator';
import { FIRESTORE_COLLECTIONS } from '../../utils';

export const deleteCollege = async (collegeId: string): Promise<void> => {
  await deleteDocument(FIRESTORE_COLLECTIONS.COLLEGES, collegeId);
};

