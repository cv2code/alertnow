import { usePushNotifications } from '@/usePushNotifications';
import { Stack } from 'expo-router';
import React, { useEffect } from 'react';

export default function AdminLayout() {
  const { expoPushToken } = usePushNotifications();

  useEffect(() => {
    try {
      if (expoPushToken) {
        console.log('Expo Push Token:', expoPushToken.data);
    
      }
    } catch (error) {
      console.error('❌ Firebase connection failed:', error);
    }
  }, [expoPushToken])

  return (
    <Stack>
      <Stack.Screen name="map" options={{ headerShown: false }} />
    </Stack>
  )
}