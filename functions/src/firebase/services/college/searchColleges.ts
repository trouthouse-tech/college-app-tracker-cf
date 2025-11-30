import admin = require('firebase-admin');
import { College } from '../../../model';
import { FIRESTORE_COLLECTIONS } from '../../utils';

const firestore = admin.firestore();

export type CollegeSearchFilters = {
  name?: string;
  state?: string;
  city?: string;
  limit?: number;
  offset?: number;
};

export const searchCollegesInFirestore = async (filters: CollegeSearchFilters) => {
  let query: FirebaseFirestore.Query = firestore.collection(FIRESTORE_COLLECTIONS.COLLEGES);

  // Filter by state (exact match)
  if (filters.state) {
    query = query.where('state', '==', filters.state.toUpperCase());
  }

  // Filter by city (exact match)
  if (filters.city) {
    query = query.where('city', '==', filters.city);
  }

  // Order by name for consistent pagination
  query = query.orderBy('name', 'asc');

  // Apply pagination
  const limit = filters.limit ?? 20;
  const offset = filters.offset ?? 0;

  // Get total count first (for pagination metadata)
  const countSnapshot = await query.count().get();
  const total = countSnapshot.data().count;

  // Apply offset using startAfter with a cursor approach
  // For simplicity, we'll use limit and fetch extra then slice
  // (Firestore doesn't have native offset)
  if (offset > 0) {
    const skipDocs = await query.limit(offset).get();
    if (!skipDocs.empty) {
      const lastDoc = skipDocs.docs[skipDocs.docs.length - 1];
      query = query.startAfter(lastDoc);
    }
  }

  query = query.limit(limit);

  const snapshot = await query.get();

  let colleges: College[] = snapshot.docs.map(doc => ({
    ...doc.data(),
    id: doc.id,
  } as College));

  // Client-side name filtering (Firestore doesn't support partial text search)
  if (filters.name) {
    const searchTerm = filters.name.toLowerCase();
    colleges = colleges.filter(college => 
      college.name.toLowerCase().includes(searchTerm)
    );
  }

  return {
    colleges,
    total,
    limit,
    offset,
  };
};

