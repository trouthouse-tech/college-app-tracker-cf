import admin = require('firebase-admin');

const firestore = admin.firestore();

import QuerySnapshot = FirebaseFirestore.QuerySnapshot;
import DocumentData = FirebaseFirestore.DocumentData;

export const getDocumentsFromQuerySnapshot = (querySnapshot: QuerySnapshot<DocumentData>) => {
  const documents: any = [];
  querySnapshot.forEach((doc) => {
    documents.push({...doc.data(), id: doc.id});
  });
  return documents;
};

export const generateFirebaseId = (path: string) => {
  const firRef = firestore.collection(path).doc();
  return firRef.id;
};

export const getRefToDocument = (path: string, id: string) => {
  return firestore.collection(path).doc(id);
};

export enum FIRESTORE_COLLECTIONS {
  COLLEGES = 'colleges',
}

