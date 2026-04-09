import { 
  collection, 
  doc, 
  getDocs, 
  writeBatch, 
  query, 
  where,
  deleteDoc,
  setDoc
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export const AdminService = {
  // Clean duplicate curriculum topics (based on title)
  cleanDuplicateTopics: async () => {
    const path = 'public_courses/plc_automation/curriculum';
    try {
      const snapshot = await getDocs(collection(db, path));
      const seen = new Set<string>();
      const batch = writeBatch(db);
      let count = 0;

      snapshot.docs.forEach(doc => {
        const title = doc.data().title;
        if (seen.has(title)) {
          batch.delete(doc.ref);
          count++;
        } else {
          seen.add(title);
        }
      });

      if (count > 0) {
        await batch.commit();
        console.log(`Cleaned ${count} duplicate topics.`);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  // Manage Admins
  addAdmin: async (uid: string, email: string) => {
    const path = 'admins';
    try {
      await setDoc(doc(db, path, uid), { email, assignedAt: new Date().toISOString() });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${path}/${uid}`);
    }
  },

  removeAdmin: async (uid: string) => {
    const path = 'admins';
    try {
      await deleteDoc(doc(db, path, uid));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${path}/${uid}`);
    }
  },

  // Fetch all attendance records (Admin only)
  getAllAttendance: async () => {
    // This is a complex query because attendance is in sub-collections
    // In a real app, we might want a top-level collection for global attendance
    // For now, we'll assume we can use a collection group query if enabled, 
    // or we fetch all users and then their attendance.
    // Let's assume we have a 'global_attendance' collection for easier admin management.
    const path = 'global_attendance';
    try {
      const snapshot = await getDocs(collection(db, path));
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  }
};
