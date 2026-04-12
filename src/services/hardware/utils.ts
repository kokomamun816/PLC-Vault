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
  },

  /**
   * Returns the storage path for a component image based on its category
   */
  getStoragePath: (categoryName: string, fileName: string): string => {
    const folder = categoryName.toLowerCase().replace(/[^a-z0-9]/g, '-');
    return `components/${folder}/${fileName}`;
  },

  /**
   * Converts a base64 string to a Blob
   */
  base64ToBlob: (base64: string, mimeType: string = 'image/png'): Blob => {
    const byteString = atob(base64.split(',')[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeType });
  }
};
