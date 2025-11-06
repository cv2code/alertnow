import { saveEmergencyAlertData } from '@/function/firebaseService';
import { EmergencyAlerts } from '@/helpers/types';
import { useMutation } from '@tanstack/react-query';

export function useCreateEmergencyAlert() {
  return useMutation({
    mutationFn: (data: EmergencyAlerts) => saveEmergencyAlertData(data),
    onSuccess: (result) => {
      if (result.success) {
        console.log('✅ Emergency alert created! ID:', result.id);
      }
    },
    onError: (error) => {
      console.error('❌ Failed to create alert:', error);
    }
  });
}