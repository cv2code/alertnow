import { usePushNotifications } from '@/usePushNotifications';
import { Stack } from 'expo-router';
import React, { useEffect } from 'react';

export default function UserLayout() {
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
      <Stack.Screen name="home" options={{ headerShown: false }} />
      <Stack.Screen name="emergency_que" options={{ headerShown: false }} />
      <Stack.Screen name="emergency_summary" options={{ headerShown: false }} />
       <Stack.Screen name="emergency_records" options={{ headerShown: false }} />
    </Stack>
  )
}