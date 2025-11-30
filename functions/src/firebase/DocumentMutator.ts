import admin = require("firebase-admin");

const firestore = admin.firestore();

export const createDocument = async (
  path: string,
  documentId: string,
  data: Object
) => {
  return await firestore
    .collection(path)
    .doc(documentId)
    .set(data)
    .then(() => {
      return { error: undefined };
    })
    .catch((error) => {
      return { error: error };
    });
};

export const updateDocument = async (path: string, id: string, data: {}) => {
  await firestore.collection(path).doc(id).update(data);
};

export const updateDocumentWithTransaction = async <T>(
  path: string,
  id: string,
  data: Partial<T>
) => {
  return await firestore.runTransaction(async (transaction) => {
    const doc = await transaction.get(firestore.collection(path).doc(id));
    if (!doc.exists) {
      throw new Error("Document does not exist");
    }

    const dataToUpdate = {
      ...doc.data(),
      ...data,
    };

    await transaction.update(firestore.collection(path).doc(id), dataToUpdate);

    return dataToUpdate as T;
  });
};

export const setDocument = async (path: string, id: string, data: {}) => {
  await firestore.collection(path).doc(id).set(data);
};

export const createDocumentWithRandomId = async (
  path: string,
  data: Object
) => {
  return await firestore
    .collection(path)
    .add(data)
    .then((doc) => {
      return doc.id;
    });
};

export const createDocumentWithId = async (
  path: string,
  documentId: string,
  data: Object
) => {
  return await firestore
    .collection(path)
    .doc(documentId)
    .set(data)
    .then(() => {
      return { error: undefined };
    })
    .catch((error) => {
      return { error: error };
    });
};

export const deleteDocument = async (path: string, id: string) => {
  await firestore
    .collection(path)
    .doc(id)
    .delete()
    .then(() => console.log("successfully deleted document: ", id))
    .catch((err) => console.log(`error deleting document ${id}: ${err}`));
};

