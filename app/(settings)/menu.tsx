import CustomHeader from '@/components/CustomHeader';
import LogoutModal from '@/components/LogoutModal';
import SwitchButton from '@/components/SwitchButton';
import { FONT } from '@/helpers/scale';
import { useAuthStore } from '@/stores/authStore';
import { useColorModeStore } from '@/stores/colorModeStore';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import RemixIcon from 'react-native-remix-icon';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scale } from 'react-native-size-matters';


export default function Index() {
  const { mode, setMode } = useColorModeStore()
  const [showLogout, setShowLogout] = useState(false)
  const { user } = useAuthStore()

   const handleAppearanceToggle = (isOn: boolean) => {
    // isOn = true -> dark mode, isOn = false -> light mode
    setMode(isOn ? 'dark' : 'light');
  };

  return (
    <SafeAreaView className='flex-1' style={{backgroundColor: mode.background}}>
      <CustomHeader title='Settings' enableBack/> 
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} >
        <View className="items-center w-full mb-10 p-4">
          <View className='border-b py-5 px-2 justify-between w-full flex-row' style={{borderColor: mode.neutral}}>
            <View className='gap-4 w-full relative'>
              <View className='flex-row justify-between w-full'>
                <Text className='font-nt_semi' style={{color: mode.textPrimary, fontSize: FONT.lg}}>{user?.firstName} {user?.lastName}</Text>
                {user?.role === 'admin' &&  
                  <View className='px-2 items-center justify-center' style={{borderRadius: 6, backgroundColor: 'rgba(240, 0, 88, 0.15)', borderWidth: 1, borderColor: '#F00058'}}>
                    <Text className='font-jersey' style={{color:'#F00058', fontSize: FONT.sm}}>ADMIN</Text>
                  </View>
                }
              </View>
              <View>
                <Text className='font-nt_regular' style={{color: mode.textSecondary, fontSize: FONT.xs}}>{user?.username}</Text>
                {user?.phone &&
                  <Text className='font-nt_regular' style={{color: mode.textSecondary, fontSize: FONT.xs}}>+63 {user?.phone}</Text>
                }
              </View>
            </View>
          </View>
          <TouchableOpacity className='border-b py-5 px-2 justify-between w-full flex-row' style={{borderColor: mode.neutral}} activeOpacity={0.7} onPress={() => router.push('/changePassword')}>
            <View className='flex-row gap-4 items-center'>
              <RemixIcon name={'lock-password-fill'} color={mode.textPrimary} size={scale(18)}/>
              <Text className='font-nt_regular' style={{color: mode.textPrimary, fontSize: FONT.sm}}>Change Password</Text>
            </View>
            <TouchableOpacity activeOpacity={0.6}>
              <RemixIcon name="arrow-right-s-line" size={scale(18)} color={mode.textSecondary}/>
            </TouchableOpacity>
          </TouchableOpacity>
          <TouchableOpacity className='border-b py-5 px-2 justify-between w-full flex-row' style={{borderColor: mode.neutral}} activeOpacity={0.7}>
            <View className='flex-row gap-4 items-center'>
              <RemixIcon name={mode.name === 'dark' ? 'moon-fill' : 'sun-fill'} color={mode.textPrimary} size={scale(18)}/>
              <Text className='font-nt_regular' style={{color: mode.textPrimary, fontSize: FONT.sm}}>{mode.name === 'dark' ? 'Dark' : 'Light'} Mode</Text>
            </View>
            <SwitchButton value={mode.name === 'dark'} onToggle={handleAppearanceToggle}/>
          </TouchableOpacity>
          {user?.role === 'admin' && 
            <TouchableOpacity className='border-b py-5 px-2 justify-between w-full flex-row' style={{borderColor: mode.neutral}} activeOpacity={0.7} onPress={() => router.push('/addAdmin')}>
              <View className='flex-row gap-4 items-center'>
                <RemixIcon name={'admin-fill'} color={ mode.textPrimary} size={scale(18)}/>
                <Text className='font-nt_regular' style={{color: mode.textPrimary, fontSize: FONT.sm}}>Add Admin</Text>
              </View>
              <TouchableOpacity activeOpacity={0.6} onPress={() => router.push('/addAdmin')}>
                <RemixIcon name="arrow-right-s-line" size={scale(18)} color={mode.textSecondary}/>
              </TouchableOpacity>
            </TouchableOpacity>
          }
          {user?.role === 'user' && 
            <TouchableOpacity className='border-b py-5 px-2 justify-between w-full flex-row' style={{borderColor: mode.neutral}} activeOpacity={0.7} onPress={() => router.push('/deleteAccount')}>
              <View className='flex-row gap-4 items-center'>
                <RemixIcon name={'delete-bin-5-fill'} color={'#F00058'} size={scale(18)}/>
                <Text className='font-nt_regular' style={{color: '#F00058', fontSize: FONT.sm}}>Delete Account</Text>
              </View>
              <TouchableOpacity activeOpacity={0.6} onPress={() => router.push('/deleteAccount')}>
                <RemixIcon name="arrow-right-s-line" size={scale(18)} color={mode.textSecondary}/>
              </TouchableOpacity>
            </TouchableOpacity>
          }
          <TouchableOpacity className='border-b py-5 px-2 justify-between w-full flex-row' style={{borderColor: mode.neutral}} activeOpacity={0.7} onPress={() => setShowLogout(true)}>
            <View className='flex-row gap-4 items-center'>
              <RemixIcon name={'logout-box-line'} color={mode.textPrimary} size={scale(18)}/>
              <Text className='font-nt_regular' style={{color: mode.textPrimary, fontSize: FONT.sm}}>Logout</Text>
            </View>
          </TouchableOpacity>
        </View>
        <LogoutModal visible={showLogout} setVisible={() => setShowLogout(false)}/>
      </ScrollView>
    </SafeAreaView>
  )
}