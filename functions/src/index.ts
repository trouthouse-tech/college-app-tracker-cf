import * as admin from 'firebase-admin';

admin.initializeApp();

// onCall functions (for Firebase SDK httpsCallable)
export { searchColleges } from './onCall/search-colleges';
export { seedCollegesCallable } from './onCall/seed-colleges';

// onRequest functions (for HTTP endpoints)
export { importCollege } from './onRequest/import-college';
export { seedColleges } from './onRequest/seed-colleges';
export { seedAllColleges } from './onRequest/seed-colleges-all';
