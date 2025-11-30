import { College } from '../../../model';
import { createDocument } from '../../DocumentMutator';
import { FIRESTORE_COLLECTIONS } from '../../utils';

export const createCollege = async (college: College): Promise<{ error?: Error }> => {
  return await createDocument(FIRESTORE_COLLECTIONS.COLLEGES, college.id, college);
};

