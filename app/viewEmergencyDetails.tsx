import CustomHeader from '@/components/CustomHeader';
import LoadingScreen from '@/components/LoadingScreen';
import { db } from '@/FirebaseConfig';
import { alertStatusMessages, alertStatusStyles, formatAddress, formatDate, timelineMessages } from '@/helpers/formats';
import { FONT } from '@/helpers/scale';
import { useAuthStore } from '@/stores/authStore';
import { useColorModeStore } from '@/stores/colorModeStore';
import axios from 'axios';
import * as Location from 'expo-location';
import { useLocalSearchParams } from 'expo-router';
import { arrayUnion, doc, onSnapshot, Timestamp, updateDoc } from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import RemixIcon from 'react-native-remix-icon';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scale } from 'react-native-size-matters';

export default function ViewEmergencyDetails() {
  const { alertId } = useLocalSearchParams()
  const [ data, setData ] = useState<any>(null)
  const { user } = useAuthStore()
  const [alertConfig, setAlertConfig] = useState<any>(null)
  const [message, setMessage] = useState<any>(null)
  const [userLocation, setUserLocation] = useState<any>(null);
  const { mode } = useColorModeStore()
  const isNavigatingRef = useRef(false)
  const [isDisabled, setIsDisabled] = useState(true);

  useEffect(() => {
    if (!alertId || Array.isArray(alertId)) return;

    const unsub = onSnapshot(doc(db, 'emergency_alerts', alertId), async (snapshot) => {
      if(snapshot.exists()) {
        const data = snapshot.data()
        setData(data)
         
        const res = await Location.reverseGeocodeAsync({
          latitude: data?.latitude,
          longitude: data?.longitude,
        });

        const address = formatAddress(res[0]);  // ✅ use helper
        setUserLocation(address);

        console.log('address', formatAddress(res[0]))
        console.log(data)

        setAlertConfig(alertStatusStyles.find(x => x.status === data.status))
        setMessage(alertStatusMessages.find(m => m.status === data?.status))
      
      }
    })
    return () => unsub();
  }, [alertId])

  const handleRespond = async () => {
    if (!alertId || Array.isArray(alertId)) return;

    try {
      await updateDoc(doc(db, 'emergency_alerts', alertId), {
        status: 'responding',
        timeline: arrayUnion({
          event: timelineMessages.resolved,
          status: 'responding',
          timestamp: Timestamp.now(),
        })
      });

      await axios.post('https://exp.host/--/api/v2/push/send', {
        "to": data.deviceToken,
        "title": `🚨 ${data.type} Response Dispatched`,
        "body": `${data.firstName}, emergency responders are on their way to your location for your ${data.type.toLowerCase()} alert. Stay safe and keep your phone accessible. Help will arrive shortly.`,
      })

    } catch (error) {
      console.error('Error cancelling alert:', error);
    }
  }

  const handleResolved = async () => {
    if (!alertId || Array.isArray(alertId)) return;

    try {
      await updateDoc(doc(db, 'emergency_alerts', alertId), {
        status: 'resolved',
        timeline: arrayUnion({
          event: timelineMessages.resolved,
          status: 'resolved',
          timestamp: Timestamp.now(),
        })
      });

    await axios.post('https://exp.host/--/api/v2/push/send', {
      "to": data.deviceToken,
      "title": `✅ ${data.type} Alert Resolved`,
      "body": `Hello ${data.firstName}, your ${data.type.toLowerCase()} emergency alert has been resolved. Our team has concluded assistance. If further support is needed, please reach out at any time.`,
    });



    } catch (error) {
      console.error('Error cancelling alert:', error);
    }
  }

  return (
    <SafeAreaView className='flex-1' style={{backgroundColor: mode.background}}>
      <CustomHeader title='Emergency Details' enableBack={true}/> 
      {!data ? (
        <LoadingScreen visible={true}/>
      ):(     
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} >
          <View className=" items-center w-full gap-4 mb-10 p-4">
            <View className="w-full border rounded-xl py-6 px-8" style={{backgroundColor: alertConfig?.bgOpacity, borderColor: alertConfig?.color}}>
              <View className='flex-row gap-2 items-center'>  
                <View style={{height: scale(12), width: scale(12), backgroundColor: alertConfig?.color, borderRadius: 20}} />
                <Text className='font-jersey' style={{color: mode.textPrimary, fontSize: FONT.sm}}>STATUS</Text>
              </View>
              <Text className='font-jersey' style={{fontSize: scale(40), textTransform: 'uppercase', color:  alertConfig?.color}}>{data?.status}</Text>
              <Text className='font-funnel_regular' style={{color: mode.textSecondary, fontSize: FONT.xs}}>{message?.admin}</Text>
              <Text className='font-jersey mt-6' style={{color: mode.textPrimary, fontSize: FONT.sm}}>Alert type: {data?.type}</Text>
            </View>
            {/* <View className='w-full py-6 px-8 gap-4' style={{backgroundColor: mode.card, borderWidth: 1, borderColor: mode.neutral, borderRadius: scale(10)}}>
              <Text className='font-jersey' style={{color: mode.textPrimary, fontSize: FONT.lg}}>ALERT TYPE</Text>
              <View className='gap-2 flex-row justify-between'>
                <View className='flex-row justify-between'>
                  <Text className='font-funnel_semi' style={{color: mode.textPrimary, fontSize: FONT.xs}}>{data?.type}</Text>
                </View>
                <Image source={alertTypeImages.find(item => item.type === data?.type)?.icon} style={{height: scale(30), width: scale(30)}}/>
              </View>
            </View> */}

            <View className='w-full py-6 px-8 gap-4' style={{backgroundColor: mode.card, borderWidth: 1, borderColor: mode.neutral, borderRadius: scale(10)}}>
              <Text className='font-jersey' style={{color: mode.textPrimary, fontSize: FONT.lg}}>{user?.role === 'admin' ? 'CITIZEN\'S' : 'YOUR'} INFORMATION</Text>
              <View className='gap-2'>
                <View className='flex-row justify-between'>
                  <Text className='font-funnel_regular' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Full Name: </Text>
                  <Text className='font-funnel_semi' style={{color: mode.textPrimary, fontSize: FONT.xs}}>{data?.firstName} {data?.lastName}</Text>
                </View>
                <View className='flex-row justify-between'>
                  <Text className='font-funnel_regular' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Contact Number:</Text>
                  <Text className='font-funnel_semi' style={{color: mode.textPrimary, fontSize: FONT.xs}}>+63{data?.phone}</Text>
                </View>
                <View className='flex-row justify-between'>
                  <Text className='font-funnel_regular' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Alert Initialized: </Text>
                  <Text className='font-funnel_semi' style={{color: mode.textPrimary, fontSize: FONT.xs}}>{formatDate(data?.createdAt)}</Text>
                </View>
                <View className="flex-row justify-between items-start">
                  <Text className="font-funnel_regular" style={{ color: mode.textSecondary, fontSize: FONT.xs }}>Location:</Text>
                  <Text className="font-funnel_semi text-right flex-1 ml-2" style={{ color: mode.textPrimary, fontSize: FONT.xs }} numberOfLines={2}>{userLocation}</Text>
                </View>

              </View>
            </View>
            <View className='w-full py-6 px-8 gap-8' style={{backgroundColor: mode.card, borderWidth: 1, borderColor: mode.neutral, borderRadius: scale(10)}}>
              <Text className='font-jersey' style={{color: mode.textPrimary, fontSize: FONT.lg}}>STATUS TIMELINE</Text>
          
              <View className=''>
              {data?.timeline.slice().reverse().map((tl: any, index: any) => {
                const timelineStyle = alertStatusStyles.find(s => s.status === tl.status);
                return(
                  <View key={index} className='flex-row gap-4'>
                    <View className='items-center'>
                      <View className='items-center justify-center' style={{height: scale(42), width: scale(42), borderRadius: 50, backgroundColor: timelineStyle?.bgOpacity}}>
                        {timelineStyle?.icon && (
                          <RemixIcon name={timelineStyle.icon} size={scale(24)} color={timelineStyle.color} />
                        )}
                      </View>                      
                      {index < data.timeline.length -1 &&                    
                        <View className='bg-white h-8 w-1' style={{backgroundColor: mode.neutral}} />          
                      }                   
                    </View>

                    <View className='flex-1 pb-6'>
                      <Text className='font-funnel_semi' style={{color: mode.textPrimary, fontSize: FONT.xs}} > {tl.event} </Text>
                      <Text className='font-funnel_regular' style={{color: mode.textSecondary, fontSize: FONT.xs}} > {formatDate(tl.timestamp)} </Text>
                    </View>
                  </View>
                )
              })}
             
              </View>
            </View>
                 
            {data?.status === 'responding' ? (
              <TouchableOpacity className='py-4 bg-green-900 w-full items-center justify-center' style={{borderRadius: 10}} activeOpacity={0.8} onPress={handleResolved}>
                <Text className='font-jersey text-white' style={{fontSize: FONT.lg}}>Mark as Resolved</Text>
              </TouchableOpacity>
            ):
            null}
            {data?.status === 'pending' && (
              <TouchableOpacity 
                className='py-4 w-full items-center justify-center bg-blue-900' 
                style={{borderRadius: 10, }} 
                activeOpacity={0.8} 
                onPress={handleRespond}
              >
                <Text className='font-jersey text-white' style={{fontSize: FONT.lg}}> Respond </Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>                   
      )}   
    </SafeAreaView>
  )
}