import { db } from '@/FirebaseConfig';
import { timelineMessages } from '@/helpers/formats';
import { FONT } from '@/helpers/scale';
import { useColorModeStore } from '@/stores/colorModeStore';
import { emergencyStatusStore } from '@/stores/emergencyStatusStore';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { arrayUnion, doc, onSnapshot, Timestamp, updateDoc } from 'firebase/firestore';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, Text, TouchableOpacity, View } from 'react-native';

export default function EmergencyQue() {
  const { responded, alertId } = useLocalSearchParams();

  const pulse1 = useRef(new Animated.Value(1)).current;
  const fade1 = useRef(new Animated.Value(0.8)).current;
  const pulse2 = useRef(new Animated.Value(1)).current;
  const fade2 = useRef(new Animated.Value(0.6)).current;
  const pulse3 = useRef(new Animated.Value(1)).current;
  const fade3 = useRef(new Animated.Value(0.4)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const heartbeat = useRef(new Animated.Value(1)).current;
  const fadeOut = useRef(new Animated.Value(1)).current;
  const textPulse = useRef(new Animated.Value(1)).current;

  const { mode } = useColorModeStore()

  useEffect(() => {
    if (!responded) {
      // Triple wave pulses with staggered timing
      const createPulseAnimation = (pulseValue: Animated.Value, fadeValue: Animated.Value, delay: number) => {
        return Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.parallel([
              Animated.timing(pulseValue, {
                toValue: 3.5,
                duration: 2000,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
              }),
              Animated.timing(fadeValue, {
                toValue: 0,
                duration: 2000,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
              }),
            ]),
            Animated.parallel([
              Animated.timing(pulseValue, {
                toValue: 1,
                duration: 0,
                useNativeDriver: true,
              }),
              Animated.timing(fadeValue, {
                toValue: fadeValue === fade1 ? 0.8 : fadeValue === fade2 ? 0.6 : 0.4,
                duration: 0,
                useNativeDriver: true,
              }),
            ]),
          ])
        );
      };

      createPulseAnimation(pulse1, fade1, 0).start();
      createPulseAnimation(pulse2, fade2, 400).start();
      createPulseAnimation(pulse3, fade3, 800).start();

      // Slow rotation for dynamic effect
      Animated.loop(
        Animated.timing(rotate, {
          toValue: 1,
          duration: 20000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();

      // Heartbeat effect on center
      Animated.loop(
        Animated.sequence([
          Animated.timing(heartbeat, {
            toValue: 1.15,
            duration: 400,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(heartbeat, {
            toValue: 1,
            duration: 400,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.delay(200),
        ])
      ).start();

      // Text pulse
      Animated.loop(
        Animated.sequence([
          Animated.timing(textPulse, {
            toValue: 1.05,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(textPulse, {
            toValue: 1,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      Animated.timing(fadeOut, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  }, [responded]);

  useEffect(() => {
    if (!alertId || Array.isArray(alertId)) return;

    const unsub = onSnapshot(doc(db, 'emergency_alerts', alertId), async (snapshot) => {
      if(snapshot.exists()) {
        const data = snapshot.data()
        
        if(data.status === 'responding'){
          console.log('routing')

          router.replace({
            pathname: '/emergency_summary',
            params: {alertId}
          })
        }
        else if(data.status !== 'pending' && data.status !== 'responding' && data.status !== 'resolved'){
          await emergencyStatusStore.clearActiveAlert();
          router.replace('/home')
        }
      }
    })
    return () => unsub();
  }, [alertId])

  const handleCancel = async () => {
     if (!alertId || Array.isArray(alertId)) return;

    try {
      await updateDoc(doc(db, 'emergency_alerts', alertId), {
        status: 'cancelled',
        timeline: arrayUnion({
          event: timelineMessages.cancelled,
          status: 'cancelled',
          timestamp: Timestamp.now(),
        })
      });
      await emergencyStatusStore.clearActiveAlert();
      router.replace('/home');
    } catch (error) {
      console.error('Error cancelling alert:', error);
      router.replace('/home');
    }
  }

  const rotateInterpolate = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Modal transparent animationType="fade" statusBarTranslucent >
      <Animated.View className="absolute w-full min-h-screen justify-center items-center" style={{ backgroundColor: mode.background, opacity: fadeOut, }} >
        {/* Radial gradient effect using overlays */}
        <View className="absolute w-full h-full">
          <View className="absolute w-full h-full bg-gradient-to-b from-red-950/20 via-transparent to-transparent" />
        </View>

        {/* Pulse waves container */}
        <View className="w-80 h-80 justify-center items-center">
          {/* Outer pulse ring 1 */}
          <Animated.View
            className="absolute w-64 h-64 rounded-full"
            style={{
              transform: [{ scale: pulse1 }],
              opacity: fade1,
              backgroundColor: 'rgba(239, 68, 68, 0.3)',
            }}
          />

          {/* Outer pulse ring 2 */}
          <Animated.View
            className="absolute w-64 h-64 rounded-full"
            style={{
              transform: [{ scale: pulse2 }],
              opacity: fade2,
              backgroundColor: 'rgba(220, 38, 38, 0.3)',
            }}
          />

          {/* Outer pulse ring 3 */}
          <Animated.View
            className="absolute w-64 h-64 rounded-full"
            style={{
              transform: [{ scale: pulse3 }],
              opacity: fade3,
              backgroundColor: 'rgba(185, 28, 28, 0.3)',
            }}
          />

          {/* Rotating accent ring */}
          <Animated.View
            className="absolute w-56 h-56 rounded-full border-2 border-red-500/20"
            style={{
              transform: [{ rotate: rotateInterpolate }],
            }}
          >
            <View className="absolute top-0 left-1/2 w-3 h-3 -ml-1.5 -mt-1.5 rounded-full bg-red-400" />
            <View className="absolute bottom-0 left-1/2 w-3 h-3 -ml-1.5 -mb-1.5 rounded-full bg-red-400" />
          </Animated.View>

          {/* Center core with heartbeat */}
          <Animated.View
            className="w-48 h-48 rounded-full justify-center items-center"
            style={{
              transform: [{ scale: heartbeat }],
              backgroundColor: 'rgba(153, 27, 27, 0.5)',
              shadowColor: '#ef4444',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.8,
              shadowRadius: 40,
            }}
          >
            {/* Inner glow ring */}
            <View className="w-40 h-40 rounded-full bg-red-900/40 justify-center items-center">
              <View className="w-32 h-32 rounded-full border-4 border-red-500/40 justify-center items-center bg-red-950/60">
                {/* Icon */}
                <Image source={require('@/assets/images/alert-types/alert.png')} contentFit='contain' style={{height: '60%', width: '60%'}}/>
              
              </View>
            </View>
          </Animated.View>

          {/* Corner accents */}
          <View className="absolute top-8 left-8 w-2 h-2 rounded-full bg-red-500/60" />
          <View className="absolute top-8 right-8 w-2 h-2 rounded-full bg-red-500/60" />
          <View className="absolute bottom-8 left-8 w-2 h-2 rounded-full bg-red-500/60" />
          <View className="absolute bottom-8 right-8 w-2 h-2 rounded-full bg-red-500/60" />
        </View>

        <TouchableOpacity activeOpacity={0.8} className="px-6 py-3 rounded-full bg-red-700/80" onPress={() => handleCancel()} >
          <Text className="text-white font-funnel_medium" style={{ fontSize: FONT.xs }}> Cancel </Text>
        </TouchableOpacity>
        {/* Bottom text */}
        <View className="absolute bottom-24 items-center px-8">       
          <Text className="text-red-400 text-3xl font-funnel_bold mb-3 tracking-wide" style={{fontSize: FONT.lg}}> ALERT SENT </Text>
          <Text className="text-base text-center max-w-sm font-funnel_regular leading-6" style={{fontSize: FONT.xs, color: mode.textSecondary}}> Emergency responders have been notified. Please stay calm and wait for assistance. We’ll update you once help is on the way.</Text>       
        </View>
      </Animated.View>
    </Modal>
  );
}