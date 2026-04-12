import { collection, query, where, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { HardwareComponent, Sensor } from '../../types';

export const AuditService = {
  /**
   * Detect components and sensors with missing or rejected images
   */
  getMissingAssets: async () => {
    try {
      const componentsRef = collection(db, 'components');
      const sensorsRef = collection(db, 'sensors');

      const [compSnap, sensSnap] = await Promise.all([
        getDocs(query(componentsRef, where('imageStatus', 'in', ['missing', 'rejected']))),
        getDocs(query(sensorsRef, where('imageStatus', 'in', ['missing', 'rejected'])))
      ]);

      const missingComponents = compSnap.docs.map(doc => ({ id: doc.id, ...doc.data(), type: 'component' } as any));
      const missingSensors = sensSnap.docs.map(doc => ({ id: doc.id, ...doc.data(), type: 'sensor' } as any));

      return [...missingComponents, ...missingSensors];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'audit/missing');
      return [];
    }
  },

  /**
   * Get statistics about image library completion
   */
  getAssetStats: async () => {
    try {
      const componentsRef = collection(db, 'components');
      const sensorsRef = collection(db, 'sensors');

      const [compSnap, sensSnap] = await Promise.all([
        getDocs(componentsRef),
        getDocs(sensorsRef)
      ]);

      const allItems = [...compSnap.docs, ...sensSnap.docs].map(d => d.data());
      const total = allItems.length;
      const approved = allItems.filter(i => i.imageStatus === 'approved').length;
      const pending = allItems.filter(i => i.imageStatus === 'pending').length;
      const missing = allItems.filter(i => i.imageStatus === 'missing' || i.imageStatus === 'rejected').length;

      return {
        total,
        approved,
        pending,
        missing,
        completionRate: total > 0 ? Math.round((approved / total) * 100) : 0
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'audit/stats');
      return { total: 0, approved: 0, pending: 0, missing: 0, completionRate: 0 };
    }
  }
};
