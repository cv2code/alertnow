import CustomHeader from '@/components/CustomHeader'
import LoadingScreen from '@/components/LoadingScreen'
import { fetchAllAdmins, subscribeToEmergencyAlerts } from '@/function/firebaseService'
import { alertTypeImages, formatAddress } from '@/helpers/formats'
import { FONT } from '@/helpers/scale'
import { EmergencyAlerts } from '@/helpers/types'
import { useCreateEmergencyAlert } from '@/hooks/queryAlerts'
import { useAuthStore } from '@/stores/authStore'
import { useColorModeStore } from '@/stores/colorModeStore'
import axios from 'axios'
import * as Location from 'expo-location'
import { router } from 'expo-router'
import React, { useEffect, useRef, useState } from 'react'
import { Alert, Animated, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import RemixIcon from 'react-native-remix-icon'
import { SafeAreaView } from 'react-native-safe-area-context'
import { scale } from 'react-native-size-matters'

export default function Home() {
  const { mode } = useColorModeStore()
  const { user } = useAuthStore()
  const { mutate: createAlert, isPending } = useCreateEmergencyAlert();
  
  const [holdingButton, setHoldingButton] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false)
  const [alertId, setAlertId] = useState<string | undefined>(undefined);
  const [userAlertList, setUserAlertsList] = useState<any[]>([]);

  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const requestLocationPermission = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Allow location access to use this feature.");
        setIsLoading(false);
        return;
      }

      const isEnabled = await Location.hasServicesEnabledAsync();
      if (!isEnabled) {
        Alert.alert("Location Disabled", "Turn on your device's GPS.");
        setIsLoading(false);
        return;
      }
    }
    requestLocationPermission()
  }, [])


  useEffect(() => {
    const unsubscribe = subscribeToEmergencyAlerts(
      (alerts) => {
        const userAlerts = alerts.filter(alert => alert.user_id === user?.id);
        setUserAlertsList(userAlerts);
      },
      (error) => {
        console.error('Error subscribing to alerts:', error);
      }
    );

    return () => {
      console.log('🧹 Unsubscribing from alerts');
      unsubscribe();
    };
  }, []);

  const alertNotif = async (type: string) => {
    try {
      setIsLoading(true);

      const adminResult = await fetchAllAdmins();
      console.log('Admin list', adminResult);
    
      if (!adminResult.success || !adminResult.users) {
        throw new Error('Failed to fetch admins');
      }

      // Get all admin device tokens
      const adminTokens = adminResult.users
        .map((admin: any) => admin.deviceToken)
        .filter((token): token is string => !!token);

      console.log('Admin tokens:', adminTokens);

      const { coords } = await Location.getCurrentPositionAsync({});
      const emergencyAlerts: EmergencyAlerts = {
        user_id: user?.id || '',
        username: user?.username || '',
        lastName: user?.lastName || '',
        firstName: user?.firstName || '',
        phone: user?.phone || '',
        status: 'pending',
        type,
        role: user?.role || 'user',
        latitude: coords.latitude,
        longitude: coords.longitude,
        deviceToken: user?.deviceToken || ''
      };

      const addressResponse = await Location.reverseGeocodeAsync({
        latitude: coords.latitude,
        longitude: coords.longitude,
      });
  
      const address = formatAddress(addressResponse[0]);  


      await new Promise<void>((resolve, reject) => {
        createAlert(emergencyAlerts, {
          onSuccess: async (response) => {
            console.log('✅ Successfully saved:', response);
            setAlertId(response?.id);
            router.push({
              pathname: '/emergency_que',
              params: { alertId: response?.id || '' }
            });
  
            for (const token of adminTokens) {  // Send notification to all admin tokens
              try {
                await axios.post('https://exp.host/--/api/v2/push/send', {
                  to: token,
                  title: `${type} Emergency Alert! 🚨`,
                  subtitle: `Emergency reported by ${user?.firstName} ${user?.lastName}`,
                  body: `${user?.firstName} ${user?.lastName} needs urgent help at ${address}. Please respond immediately.`,
                  priority: 'high',
                });
                console.log('✅ Notification sent to:', token);
              } catch (notifError) {
                console.error('❌ Failed to send notification:', notifError);
              }
            }
            resolve();
          },
          onError: (error) => {
            console.error('❌ Error occurred:', error);
            Alert.alert('Error', 'Something went wrong. Please try again.');
            reject(error);
          }
        });
      });
    } catch (error) {
      console.error('❌ Error occurred:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };


  const handlePressIn = (type: string) => {
    if (isPending || isLoading || holdingButton) return; // Prevent multiple buttons from being held
    
    setHoldingButton(type);
    progressAnim.setValue(0); // Reset animation value
    
    // Start progress animation
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 2000,
      useNativeDriver: false,
    }).start();

    // Set timer for 2 seconds
    holdTimer.current = setTimeout(() => {
      alertNotif(type);
      handlePressOut();
    }, 2000);
  };

  const handlePressOut = () => {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    
    setHoldingButton(null);
    
    // Reset progress animation
    Animated.timing(progressAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  // Calculate positions for circular layout
  const getCircularPosition = (index: number, total: number, radius: number) => {
    const angle = (index * 2 * Math.PI) / total - Math.PI / 2; // Start from top
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    };
  };

  const circleRadius = scale(130);

  return (
    <SafeAreaView className='flex-1' style={{backgroundColor: mode.background}}>
      <CustomHeader title='Alert Now' showSettings/>
      
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Radial Alert Layout - Hero Section */}
        <View className='items-center' style={{ paddingVertical: scale(40), paddingHorizontal: scale(20), minHeight: scale(450) }}>
          <View className='relative items-center justify-center' style={{ width: scale(350), height: scale(350) }}> 
            <View className='absolute opacity-20' style={{ width: circleRadius * 2, height: circleRadius * 2, borderRadius: circleRadius, borderWidth: scale(1.5), borderColor: mode.neutral, borderStyle: 'dashed', }} />

            {/* Orbiting Alert Buttons */}
            {alertTypeImages.slice(1).map((alert, index) => {
              const position = getCircularPosition(index - 2, alertTypeImages.length, circleRadius);
              const isHolding = holdingButton === alert.type;
              
              return (
                <TouchableOpacity
                  key={index}
                  onPressIn={() => handlePressIn(alert.type)}
                  onPressOut={handlePressOut}
                  activeOpacity={0.7}
                  disabled={isPending || isLoading || (holdingButton !== null && holdingButton !== alert.type)}
                  className='absolute items-center justify-center'
                  style={{
                    left: '50%',
                    top: '50%',
                    marginLeft: position.x - scale(40),
                    marginTop: position.y - scale(40),
                    width: scale(80),
                    height: scale(80),
                    backgroundColor: mode.card,
                    borderColor: isHolding ? alert.color : alert.color + '50',
                    borderRadius: scale(40),
                    borderWidth: scale(3),
                    opacity: (holdingButton !== null && !isHolding) ? 0.5 : 1,
                  }}
                >
                  {/* Progress ring */}
                  {isHolding && (
                    <Animated.View
                      className='absolute'
                      style={{
                        width: scale(88),
                        height: scale(88),
                        borderRadius: scale(44),
                        borderWidth: scale(4),
                        borderColor: alert.color,
                        opacity: progressAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.3, 1]
                        }),
                        transform: [{
                          scale: progressAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [1, 1.15]
                          })
                        }]
                      }}
                    />
                  )}
                  
                  <View className='flex-col items-center justify-center w-full h-full rounded-full' style={{backgroundColor: alert.bgOpacity}}>
                    <Image source={alert.icon} style={{height: scale(30), width: scale(30)}} />
                    
                    <Text className='font-funnel_semi text-center mt-1' style={{fontSize: FONT.xxs, color: mode.textPrimary}} > {alert.type} </Text>
                  </View>
                </TouchableOpacity>
              );
            })}

            {/* Center Emergency Button */}
            <View className='relative' style={{ zIndex: 10 }}>
              {/* Outer glow effect */}
              <View className='absolute' style={{ width: scale(180), height: scale(180), borderRadius: scale(90), backgroundColor: mode.name === 'dark' ? 'rgba(220, 38, 38, 0.20)' : 'rgba(227, 0, 0, 0.1)', left: -scale(10), top: -scale(10), }} />
              
              <TouchableOpacity 
                onPressIn={() => handlePressIn('Urgent')}
                onPressOut={handlePressOut}
                className='items-center justify-center' 
                activeOpacity={0.8}
                disabled={isPending || isLoading || (holdingButton !== null && holdingButton !== 'Urgent')}
                style={{
                  width: scale(160),
                  height: scale(160),
                  borderRadius: scale(80),
                  backgroundColor: mode.name === 'dark' ? '#950606' : '#E30000',
                  borderWidth: scale(4),
                  borderColor: mode.name === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.4)',
                  elevation: 12,
                  shadowColor: mode.name === 'dark' ? '#DC2626' : '#E30000',
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.5,
                  shadowRadius: 8,
                  opacity: (holdingButton !== null && holdingButton !== 'Urgent') ? 0.5 : 1,
                }}
              >
                {/* Progress ring for emergency button */}
                {holdingButton === 'Urgent' && (
                  <Animated.View
                    className='absolute'
                    style={{
                      width: scale(168),
                      height: scale(168),
                      borderRadius: scale(84),
                      borderWidth: scale(5),
                      borderColor: '#ffffff',
                      opacity: progressAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.3, 1]
                      }),
                      transform: [{
                        scale: progressAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 1.08]
                        })
                      }]
                    }}
                  />
                )}
                
                <Image source={require('@/assets/images/alert-types/emergency.png')} style={{height: scale(70), width: scale(70)}} />
                <Text className='font-funnel_bold text-white mt-2' style={{fontSize: FONT.md}}> Emergency </Text>
              </TouchableOpacity>
            </View>
          </View>
          
          <Text className='font-funnel_regular text-center mt-8 px-4' style={{color: mode.textSecondary, fontSize: FONT.xs, maxWidth: '85%', lineHeight: 18}} >
            Press and hold any button for 2 seconds to send an alert. Your location will be shared with responders immediately.
          </Text>
        </View>

        {/* Alert History Card */}
        {userAlertList.length > 0 && (
          <View className='mx-5 mb-4'>
            <TouchableOpacity 
              onPress={() => router.push('/emergency_records')}
              activeOpacity={0.7}
              className='p-4 rounded-2xl flex-row items-center justify-between'
              style={{
                backgroundColor: mode.card,
                borderWidth: 1,
                borderColor: mode.neutral,
              }}
            >
              <View className='flex-row items-center gap-3'>
                <View 
                  className='items-center justify-center'
                  style={{
                    width: scale(48),
                    height: scale(48),
                    borderRadius: scale(24),
                    backgroundColor: mode.card,
                    borderWidth: 1.5,
                    borderColor: mode.neutral,
                  }}
                >
                  <RemixIcon name='list-check' color={mode.textSecondary} size={scale(24)}/>
                </View>
                <View>
                  <Text className='font-funnel_bold' style={{fontSize: FONT.sm, color: mode.textPrimary}}> Past Emergency Records </Text>
                  <Text className='font-funnel_regular' style={{fontSize: FONT.xs, color: mode.textSecondary}}>
                    You have {userAlertList.length} {userAlertList.length === 1 ? 'record' : 'records'}
                  </Text>
                </View>
              </View>
              <View className='items-center justify-center' style={{ width: scale(32), height: scale(32), borderRadius: scale(16), backgroundColor: mode.neutral, }} >
                <Text style={{color: mode.textPrimary, fontSize: FONT.md}}>›</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Divider */}
        <View className='mx-5 my-2' style={{height: 1, backgroundColor: mode.neutral, opacity: 0.5}} />

        {/* Info Section */}
        <View className='mx-5 mb-6 p-5 rounded-2xl' style={{backgroundColor: mode.card, borderWidth: 1, borderColor: mode.neutral}} >
          <View className='flex-row items-center mb-3 gap-2'>
            <View style={{width: scale(4), height: scale(16), backgroundColor: '#3B82F6', borderRadius: 2}} />
            <Text className='font-funnel_bold' style={{fontSize: FONT.md, color: mode.textPrimary}}> Quick Tips </Text>
          </View>
          <View className='gap-3'>
            <View className='flex-row items-start gap-3'>
              <View style={{width: scale(6), height: scale(6), backgroundColor: mode.textSecondary, borderRadius: 3, marginTop: 6}} />
              <Text className='font-funnel_regular flex-1' style={{fontSize: FONT.xs, color: mode.textSecondary, lineHeight: 20}}>
                Hold any button for 2 seconds to activate
              </Text>
            </View>
            <View className='flex-row items-start gap-3'>
              <View style={{width: scale(6), height: scale(6), backgroundColor: mode.textSecondary, borderRadius: 3, marginTop: 6}} />
              <Text className='font-funnel_regular flex-1' style={{fontSize: FONT.xs, color: mode.textSecondary, lineHeight: 20}}>
                Your location will be shared with responders
              </Text>
            </View>
            <View className='flex-row items-start gap-3'>
              <View style={{width: scale(6), height: scale(6), backgroundColor: mode.textSecondary, borderRadius: 3, marginTop: 6}} />
              <Text className='font-funnel_regular flex-1' style={{fontSize: FONT.xs, color: mode.textSecondary, lineHeight: 20}}>
                Stay calm and in a safe location
              </Text>
            </View>
            <View className='flex-row items-start gap-3'>
              <View style={{width: scale(6), height: scale(6), backgroundColor: mode.textSecondary, borderRadius: 3, marginTop: 6}} />
              <Text className='font-funnel_regular flex-1' style={{fontSize: FONT.xs, color: mode.textSecondary, lineHeight: 20}}>
                Keep your phone nearby for updates
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
      <LoadingScreen visible={isLoading} message="Submitting your emergency request. Please stay where you are — responders will be notified immediately."/>
    </SafeAreaView>
  )
}