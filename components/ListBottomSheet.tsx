import { alertStatusStyles, alertTypeImages, formatAddress, formatDate } from '@/helpers/formats'
import { FONT } from '@/helpers/scale'
import { EmergencyAlerts } from '@/helpers/types'
import { useColorModeStore } from '@/stores/colorModeStore'
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet'
import { Image } from 'expo-image'
import * as Location from 'expo-location'
import { router } from 'expo-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { scale } from 'react-native-size-matters'

interface Data {
  data?: EmergencyAlerts[]
}

type AlertWithAddress = EmergencyAlerts & { address: string };

export default function ListBottomSheet({data = []} : Data) {
  const { mode } = useColorModeStore()
  const bottomSheetRef = useRef<BottomSheet>(null)
  const snapPoints = useMemo(() => ['5%', '50%', '75%'], [])
  const insets = useSafeAreaInsets()
  const isNavigatingRef = useRef(false);

  const [alertsWithAddresses, setAlertsWithAddresses] = useState<AlertWithAddress[]>([]);

  useEffect(() => {
    const fetchAddresses = async () => {
      const alertsData = await Promise.all(
        data.map(async (alert) => {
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

    if (data.length > 0) {
      fetchAddresses();
    } else {
      setAlertsWithAddresses([]);
    }
  }, [data]);

  const attentionCount = alertsWithAddresses.filter( item => item.status === 'pending' || item.status === 'responding' ).length;

  return (
    <BottomSheet 
      ref={bottomSheetRef} 
      snapPoints={snapPoints} 
      enableContentPanningGesture={false} 
      enablePanDownToClose={false}
      index={0}
      backgroundStyle={{ backgroundColor: mode.background }}
      handleIndicatorStyle={{ backgroundColor: mode.foreground }}
      topInset={insets.top}
      bottomInset={insets.bottom}
    >
      <View className='px-8 py-4 border-b items-center' style={{borderColor: mode.neutral}}>
        <Text className='font-jersey' style={{ color: mode.textPrimary, fontSize: FONT.xxxl }}>EMERGENCY ALERTS LIST</Text>
        <Text className='font-funnel_regular' style={{ color: mode.textSecondary, fontSize: FONT.xs }}>{attentionCount} alerts requiring attention</Text>
      </View>
      <View className='flex-1 p-4 gap-10'>
        <BottomSheetScrollView
          nestedScrollEnabled={true}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 300, gap: scale(16) }}
        >
          {alertsWithAddresses.length !== 0 ? (
            <> 
              {[...alertsWithAddresses].map((alert, index) => {     
                const alertConfig = alertTypeImages.find(t => t.type === alert.type);
                const s = alertStatusStyles.find(x => x.status === alert.status);

                return(
                  <View key={index} style={{ backgroundColor: mode.card, padding: 16, borderRadius: 10, borderWidth: 1, borderColor: mode.neutral }}>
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
        </BottomSheetScrollView>
      </View>
    </BottomSheet>
  )
}