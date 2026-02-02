import admin from 'firebase-admin';

const firebaseConfig = {
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || 'shyam-yatra-e89bd',
};

if (!admin.apps.length) {
  admin.initializeApp({
    projectId: firebaseConfig.projectId,
  });
}

export const firebaseAuth = admin.auth();
export default admin;
