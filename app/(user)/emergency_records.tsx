import CustomHeader from '@/components/CustomHeader';
import { subscribeToEmergencyAlerts } from '@/function/firebaseService';
import { alertStatusStyles, alertTypeImages, formatAddress, formatDate } from '@/helpers/formats';
import { FONT } from '@/helpers/scale';
import { EmergencyAlerts } from '@/helpers/types';
import { useAuthStore } from '@/stores/authStore';
import { useColorModeStore } from '@/stores/colorModeStore';
import { Image } from 'expo-image';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scale } from 'react-native-size-matters';

interface AlertWithAddress extends EmergencyAlerts {
  address: string;
}

export default function EmergencyRecords() {
  const { mode, setMode } = useColorModeStore();
  const { user } = useAuthStore();
  const [alertList, setAlertList] = useState<EmergencyAlerts[]>([]);
  const [loading, setLoading] = useState(true);
  const isNavigatingRef = useRef(false);
  const [alertsWithAddresses, setAlertsWithAddresses] = useState<AlertWithAddress[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToEmergencyAlerts(
      (alerts) => {
        const userAlerts = alerts.filter(alert => alert.user_id === user?.id);
        setAlertList(userAlerts);
        setLoading(false);
      },
      (error) => {
        console.error('Error subscribing to alerts:', error);
        setLoading(false);
      }
    );

    return () => {
      console.log('🧹 Unsubscribing from alerts');
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    const fetchAddresses = async () => {
      const alertsData = await Promise.all(
        alertList.map(async (alert) => {
          try {
            const addressResponse = await Location.reverseGeocodeAsync({
              latitude: alert.latitude,
              longitude: alert.longitude,
            });
            const address = addressResponse[0] ? formatAddress(addressResponse[0]) : 'Unknown location';
            return { ...alert, address };
          } catch (error) {
            console.error('Geocoding error:', error);
            return { ...alert, address: 'Unknown location' };
          }
        })
      );

      alertsData.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(0);
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(0);
        return dateB.getTime() - dateA.getTime();
      });
      
      setAlertsWithAddresses(alertsData);
    };

    if (alertList.length > 0) {
      fetchAddresses();
    } else {
      setAlertsWithAddresses([]);
    }
  }, [alertList]);

  return (
    <SafeAreaView className='flex-1' style={{backgroundColor: mode.background}}>
      <CustomHeader title='Your Emergency Alert Records' enableBack/> 
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} >
        <View className="items-center w-full mb-10 p-4 gap-10">
           {alertsWithAddresses.length !== 0 ? (
              <> 
                {alertsWithAddresses.map((alert, index) => {     
                  const alertConfig = alertTypeImages.find(t => t.type === alert.type);
                  const s = alertStatusStyles.find(x => x.status === alert.status);
  
                  return(
                    <View key={index} className='w-full' style={{ backgroundColor: mode.card, padding: 16, borderRadius: 10, borderWidth: 1, borderColor: mode.neutral }}>
                      <View className='mb-6 justify-center'>
                        <View>
                          <View className='flex-row gap-2 items-center'>
                            <Text className='font-funnel_semi' style={{ color: mode.textPrimary, fontSize: FONT.lg }}>{alert.firstName} {alert.lastName}</Text>
                            <View className='px-2 py' style={{borderRadius: 6, backgroundColor: s?.bgOpacity, borderWidth: 1, borderColor: s?.color + '40'}}>
                              <Text className='font-jersey' style={{color: s?.color, fontSize: FONT.sm}}>{alert.status}</Text>
                            </View>
                          </View>
                          <Text className='font-funnel_semi' style={{ color: mode.textSecondary, fontSize: FONT.xs }}>+63 {alert.phone}</Text>
                        </View>
                        <View className='items-center justify-center absolute right-0' style={{height: scale(40), width: scale(40),borderRadius: 10, backgroundColor:  alertConfig?.bgOpacity, borderColor: alertConfig?.color, borderWidth: 1}}>
                          <Image source={alertConfig?.icon} style={{height: scale(20), width: scale(20)}}/>
                        </View>
                      </View>
                      <View className='flex-col gap-2'>
                        <View className='flex-row gap-2 items-center'>
                          <View style={{height: scale(8), width: scale(8), borderRadius: 20, backgroundColor: alertConfig?.color}}/>
                          <Text className='font-funnel_bold' style={{color: mode.textPrimary, fontSize: FONT.xs}}>{alert.type}</Text>
                        </View>
                        <View className='flex-row gap-2 items-center'>
                          <View className='bg-gray-600' style={{height: scale(6), width: scale(6), borderRadius: 20}}/>
                          <Text className='font-funnel_regular' style={{color: mode.textPrimary, fontSize: FONT.xs}}>{formatDate(alert.createdAt)}</Text>
                        </View>
                        <View className='flex-row gap-2 items-center'>
                          <View className='bg-gray-600' style={{height: scale(6), width: scale(6), borderRadius: 20}}/>
                          <Text className='font-funnel_regular' style={{color: mode.textPrimary, fontSize: FONT.xs}}>{alert.address}</Text>
                        </View>
                      </View>
                      <TouchableOpacity className='py-4 w-full items-center justify-center mt-4' style={{borderRadius: 10, backgroundColor: mode.neutral}} activeOpacity={0.8}
                        onPress={() => {
                          if (isNavigatingRef.current) return;
                            
                            isNavigatingRef.current = true;
                            router.push({
                              pathname: '/viewEmergencyDetails',
                              params: { alertId: alert.id}
                            })
                            
                            setTimeout(() => {
                              isNavigatingRef.current = false;
                            }, 500);
                          }                
                        }
                      >
                        <Text className='font-jersey' style={{fontSize: FONT.lg, color: mode.textSecondary}}>VIEW DETAILS</Text>
                      </TouchableOpacity>
                    </View>
                  )
                })}
              </>
            ):(
              <View className='items-center justify-center'>
                <View className='mt-20 gap-4'>
                  <Image source={require('@/assets/images/no-results.png')} style={{height: scale(80), width: scale(80)}}/>
                  <Text className='font-funnel_regular' style={{ color: mode.textSecondary, fontSize: FONT.xs }}>No data found.</Text>
                </View>
              </View>
            )}
        </View>
      </ScrollView>
    
    </SafeAreaView>
  )
}