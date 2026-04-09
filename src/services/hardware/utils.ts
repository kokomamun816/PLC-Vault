import { 
  collection, 
  query, 
  where, 
  getDocs, 
  limit 
} from 'firebase/firestore';
import { db } from '../../firebase';

export const HardwareUtils = {
  /**
   * Generates a URL-friendly slug from a string
   */
  generateSlug: (text: string): string => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  },

  /**
   * Returns standard timestamp fields for new or updated documents
   */
  getTimestamps: (isNew: boolean = true) => {
    const now = new Date().toISOString();
    return isNew 
      ? { createdAt: now, updatedAt: now }
      : { updatedAt: now };
  },

  /**
   * Validates if a field value already exists in a collection (to prevent duplicates)
   */
  isDuplicate: async (collectionName: string, field: string, value: string, excludeId?: string): Promise<boolean> => {
    const q = query(
      collection(db, collectionName), 
      where(field, '==', value),
      limit(1)
    );
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) return false;
    
    if (excludeId) {
      return snapshot.docs[0].id !== excludeId;
    }
    
    return true;
  }
};
