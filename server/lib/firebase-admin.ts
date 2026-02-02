import admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp({
    projectId: 'shyam-yatra-e89bd',
  });
}

export const firebaseAuth = admin.auth();
export default admin;
