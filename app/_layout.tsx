import LoadingScreen from '@/components/LoadingScreen'; // ✅ Import your LoadingScreen
import { useAuthStore } from '@/stores/authStore';
import { useColorModeStore } from '@/stores/colorModeStore';
import { emergencyStatusStore } from '@/stores/emergencyStatusStore';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { router, SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';
import '../global.css';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

export default function RootLayout() {
  const { mode } = useColorModeStore();
  const [ready, setReady] = useState(false);
  const [isNavigating, setIsNavigating] = useState(true); // ✅ Track navigation state
  
  const [fontsLoaded, error] = useFonts({
    "NataRegular": require("../assets/fonts/NataSans-Regular.ttf"),
    "NataMedium": require("../assets/fonts/NataSans-Medium.ttf"),
    "NataSemiBold": require("../assets/fonts/NataSans-SemiBold.ttf"),
    "NataBold": require("../assets/fonts/NataSans-Bold.ttf"),
    "CherryRegular": require("../assets/fonts/CherryBombOne-Regular.ttf"),
    "JerseyRegular": require("../assets/fonts/Jersey10-Regular.ttf"),
    "FunnelRegular": require("../assets/fonts/FunnelSans-Regular.ttf"),
    "FunnelSemibold": require("../assets/fonts/FunnelSans-SemiBold.ttf"),
    "FunnelMedium": require("../assets/fonts/FunnelSans-Medium.ttf"),
    "FunnelBold": require("../assets/fonts/FunnelSans-Bold.ttf"),
  });

  // Wait for store hydration
  useEffect(() => {
    const initAuth = async () => {
      try {
        await useAuthStore.persist.rehydrate();
        setReady(true);
      } catch (error) {
        console.error('Init auth error:', error);
        setReady(true);
      }
    };
    
    initAuth();
  }, []);

  // Navigate after everything is ready
  useEffect(() => {
    if (!ready || !fontsLoaded) return;

    const checkAuth = async () => {
      try {
        const { isLoggedIn, user } = useAuthStore.getState();

        if (!isLoggedIn || !user) {
          router.replace('/');
          return;
        }

        const role = user.role;
        if (role === 'admin') {
          router.replace('/map');
          return;
        }

        // ✅ User role - check for emergency alerts
        const alertData = await emergencyStatusStore.checkAlertStatus();

        if (alertData) {
          const { id, status } = alertData;
          
          if (status === 'pending') {
            router.replace({ 
              pathname: '/emergency_que', 
              params: { alertId: id } 
            });
            return;
          } 
          
          if (status === 'responding' || status === 'resolved') {
            router.replace({ 
              pathname: '/emergency_summary', 
              params: { alertId: id } 
            });
            return;
          }
        }
        
        console.log('⚠️ No alert data or unmatched status, going to main');
        router.replace('/home');
        
      } catch (err) {
        console.error('Error checking alert:', err);
        router.replace('/home');
      } finally {
        // ✅ Hide loading screen after navigation is complete
        setIsNavigating(false);
      }
    };

    checkAuth();
  }, [ready, fontsLoaded]);

  useEffect(() => {
    if (error) throw error;
    if (fontsLoaded && ready) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, error, ready]);

  if (!fontsLoaded || !ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{flex: 1}}>
        <StatusBar style={mode.name === 'dark' ? 'light' : 'dark'} />
        <Stack>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(admin)" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(user)" options={{ headerShown: false }} />
          <Stack.Screen name="viewEmergencyDetails" options={{ headerShown: false }} />
          <Stack.Screen name="(settings)" options={{ headerShown: false }} />
        </Stack>
        
        {/* ✅ Show loading screen while navigating */}
        <LoadingScreen visible={isNavigating} />
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}