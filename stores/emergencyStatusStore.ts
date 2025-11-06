// utils/emergencyStorage.ts
import { db } from '@/FirebaseConfig';
import * as SecureStore from 'expo-secure-store';
import { doc, getDoc } from 'firebase/firestore';

const ALERT_KEY = 'active_alert_id';

export const emergencyStatusStore = {
  // Store active alert ID
  setActiveAlert: async (alertId: string) => {
    await SecureStore.setItemAsync(ALERT_KEY, alertId);
  },

  // Get active alert ID
  getActiveAlert: async (): Promise<string | null> => {
    return await SecureStore.getItemAsync(ALERT_KEY);
  },

  // Clear active alert ID
  clearActiveAlert: async () => {
    await SecureStore.deleteItemAsync(ALERT_KEY);
  },

  checkAlertStatus: async (): Promise<{ id: string; status: string } | null> => {
    try {
      const alertId = await SecureStore.getItemAsync(ALERT_KEY);
      if (!alertId) return null;

      const alertDoc = await getDoc(doc(db, 'emergency_alerts', alertId));
      if (!alertDoc.exists()) {
        await SecureStore.deleteItemAsync(ALERT_KEY);
        return null;
      }

      const status = alertDoc.data()?.status;
      
      // Keep active for these statuses
      const ACTIVE_STATUSES = ['pending', 'responding', 'resolved'];

      if (ACTIVE_STATUSES.includes(status)) {
        return { id: alertId, status };
      }
      else{
        await SecureStore.deleteItemAsync(ALERT_KEY);
      }

      return null; // Don't return the cleared alert
    } catch (error) {
      console.error('Error checking alert status:', error);
      return null;
    }
  }

};