import { Stack } from 'expo-router'
import React from 'react'

export default function SettingsLayout() {
  return (
    <Stack>
      <Stack.Screen name="menu" options={{ headerShown: false }} />
      <Stack.Screen name="deleteAccount" options={{ headerShown: false }} />
      <Stack.Screen name="changePassword" options={{ headerShown: false }} />
      <Stack.Screen name="addAdmin" options={{ headerShown: false }} />
    </Stack>
  )
}