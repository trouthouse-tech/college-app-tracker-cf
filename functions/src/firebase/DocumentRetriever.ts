import admin = require("firebase-admin");

export const firestore = admin.firestore();

import { getDocumentsFromQuerySnapshot } from "./utils";
import QuerySnapshot = FirebaseFirestore.QuerySnapshot;
import DocumentData = FirebaseFirestore.DocumentData;

export type WhereFilterOp =
  | "<"
  | "<="
  | "=="
  | "!="
  | ">="
  | ">"
  | "array-contains"
  | "in"
  | "array-contains-any"
  | "not-in";

/**
 * Retrieve a specific document
 * @param path The collection to read from
 * @param documentId The document to retrieve
 */
export const getDocumentWithPathAndId = async <T>(
  path: string,
  documentId: string
) => {
  return await firestore
    .collection(path)
    .doc(documentId)
    .get()
    .then((doc) => {
      if (doc.exists) {
        return {
          path: path,
          id: documentId,
          data: doc.data() as T,
          wasSuccessful: true,
          error: undefined,
        };
      } else {
        return handleUnsuccessfulRetrieval(
          path,
          documentId,
          `No document found at path(${path})`
        );
      }
    })
    .catch((error) => {
      return handleUnsuccessfulRetrieval(path, documentId, error);
    });
};

/**
 * Used to filter documents.
 */
export type WhereCriteria<T = any> = {
  field: keyof T;
  operation: FirebaseFirestore.WhereFilterOp;
  criteria: any;
};

/**
 * Retrieve document at a given path that matches one set of criteria
 * @param path The collection to read from
 * @param criteria The set of criteria to filter documents by
 */
export async function getDocumentsWithCriteria<T>(
  path: string,
  criteria: WhereCriteria
) {
  const { criteria: value, field, operation } = criteria;

  const query = firestore
    .collection(path)
    .where(field as any, operation, value);

  return await query
    .get()
    .then((querySnapshot) => {
      return handleWhereQuery<T>(path, querySnapshot);
    })
    .catch((error) => {
      return handleUnsuccessfulRetrieval(path, null, error);
    });
}

export async function getDocumentsWithMultipleCriteria<T>(
  path: string,
  criteria: WhereCriteria[]
) {
  let query: FirebaseFirestore.Query = firestore.collection(path);

  for (const criterion of criteria) {
    query = query.where(
      criterion.field as any,
      criterion.operation,
      criterion.criteria
    );
  }

  return await query
    .get()
    .then((querySnapshot) => {
      return handleWhereQuery<T>(path, querySnapshot);
    })
    .catch((error) => {
      return handleUnsuccessfulRetrieval(path, null, error);
    });
}

export async function getAllDocumentsWithPath<T>(path: string) {
  return await firestore
    .collection(path)
    .get()
    .then((querySnapshot) => {
      const documents = getDocumentsFromQuerySnapshot(querySnapshot);
      if (documents.length > 0) {
        return {
          path: path,
          id: null,
          data: documents as T[],
          wasSuccessful: true,
          error: undefined,
        };
      }

      return handleUnsuccessfulRetrieval(
        path,
        null,
        `No documents found at path(${path})`
      );
    });
}

export const getMultipleDocsWithIds = async <T>(path: string, ids: string[]) => {
  const reads = ids
    .filter((m) => m)
    .map((id) => firestore.collection(path).doc(id).get());
  const results = await Promise.all(reads);
  const docs = results
    .map((m) => (m.exists ? m.data() : null))
    .filter((m) => m);

  return docs as T[];
};

/**
 * Handle the result of a where query and it's list of QuerySnapshots
 * @param path The collection that the documents are returned from
 * @param snapshot The result of a where query - containing a list of data
 */
async function handleWhereQuery<T>(
  path: string,
  snapshot: QuerySnapshot<DocumentData>
) {
  const documents = getDocumentsFromQuerySnapshot(snapshot);
  if (documents.length > 0) {
    return {
      path: path,
      id: null,
      data: documents as T[],
      wasSuccessful: true,
      error: undefined,
    };
  } else {
    return handleUnsuccessfulRetrieval(
      path,
      null,
      `No documents found at path(${path})`
    );
  }
}

const handleUnsuccessfulRetrieval = (
  path: string,
  documentId: string | null,
  error: any
) => {
  return {
    path: path,
    id: documentId,
    data: null,
    wasSuccessful: false,
    error: error,
  };
};

