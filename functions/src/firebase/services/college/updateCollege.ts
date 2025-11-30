import { College } from '../../../model';
import { updateDocument } from '../../DocumentMutator';
import { FIRESTORE_COLLECTIONS } from '../../utils';

export const updateCollege = async (collegeId: string, updates: Partial<College>): Promise<void> => {
  const updatesWithTimestamp = {
    ...updates,
    updatedAt: Date.now(),
  };

  await updateDocument(FIRESTORE_COLLECTIONS.COLLEGES, collegeId, updatesWithTimestamp);
};

