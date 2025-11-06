import LoadingScreen from '@/components/LoadingScreen'
import { FONT } from '@/helpers/scale'
import { User } from '@/helpers/types'
import { useLogin, useUpdateDeviceToken } from '@/hooks/queryAuth'
import { useAuthStore } from '@/stores/authStore'
import { useColorModeStore } from '@/stores/colorModeStore'
import { usePushTokenStore } from '@/stores/pushTokenStore'
import { usePushNotifications } from '@/usePushNotifications'
import { router } from 'expo-router'
import React, { useEffect, useRef, useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import RemixIcon from 'react-native-remix-icon'
import { scale } from 'react-native-size-matters'


export default function Login() {
  const { mode } = useColorModeStore()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const { expoPushToken } = usePushNotifications();
  const { setDeviceToken, deviceToken } = usePushTokenStore()
  const isNavigatingRef = useRef(false);

  // Check if input is a phone number (starts with 9, at least 3 digits, and all numeric)
  const isPhoneNumber = /^9\d{2,}$/.test(identifier);

   // ✅ TanStack Query hooks
  const { mutate: login, isPending } = useLogin();
  const { mutate: updateToken } = useUpdateDeviceToken();

  useEffect(() => {
    try {
      if (expoPushToken) {
        console.log('Expo Push Token:', expoPushToken.data);
        setDeviceToken(expoPushToken.data);
      }
    } catch (error) {
      console.error('❌ Firebase connection failed:', error);
    }
  }, [expoPushToken])

  const handleIdentifierChange = (text: string) => {
    // If it's a valid phone pattern (starts with 9 and all digits), limit to 10
    if (/^9\d*$/.test(text)) {
      setIdentifier(text.slice(0, 10));
    } else {
      // Otherwise, no limit (for username)
      setIdentifier(text);
    }
  };

  const handleLogin = () => {
    if(!identifier || !password) {
      setError('Please fill out the fields')
      return
    }

    login(
      { identifier, password },
      {
        onSuccess: async (result) => {
          if(result.success && result.user) { 
            console.log('Logged in as: ', result.user)
            const user = result.user as User;
            
            if (deviceToken) {
              updateToken(
                { userId: user.id, deviceToken },
                {
                  onSuccess: () => {
                    user.deviceToken = deviceToken;
                  }
                }
              );
            }

            // Generate token and save to auth store
            const token = `token_${user?.id}_${Date.now()}`;
            await useAuthStore.getState().setCredentials(user, token);
            
            setError('')
            setIdentifier('')
            setPassword('')

            if(user.role === 'admin'){
              router.push('/map')
            }
            else if(user.role === 'user'){
              router.push('/home')
            }
            else{
              router.push('/login')
              console.log('❌ Login failed:', result.error)
            }
          }
          else {
            console.log('❌ Login failed:', result.error)
            if(result.error === 'User not found'){
              setError('Incorrect username/phone or password')
            }
            else{
              setError(result.error || 'Login failed')
            }
          }
        },
        onError: (error: any) => {
          console.error('❌ Login error:', error)
          setError('Something went wrong. Please try again.')
        }
      }
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: mode.background }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }} >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} >
          <View className='flex-1 items-center mt-52' style={{backgroundColor: mode.background}}>
            <View className='w-[80%] items-center justify-center ' style={{gap: scale(20)}}>
              <View>
                <Text className='font-jersey text-blue-900' style={{fontSize: scale(46)}}>Welcome Back!</Text>
                <Text className='font-funnel_regular text-center' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Enter your details below</Text>
              </View>

              {/* Username or Phone Number */}
              <View style={{gap: scale(6)}}>
                <Text className='font-funnel_regular text-left' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Username or Phone Number</Text>
                <View className='w-full border-[1px] rounded-xl p-2 flex-row items-center' style={{backgroundColor: mode.card, borderColor: error ? '#dc2626' : mode.neutral}}>
                  {/* Only show +63 prefix when input is a phone number (9XX...) */}
                  {isPhoneNumber && (
                    <Text className='font-nt_regular' style={{color: mode.textSecondary}}>+63 </Text>
                  )}
                  <TextInput 
                    placeholder={isPhoneNumber ? "9##########" : "Username or Phone"}
                    className='font-nt_regular flex-1'
                    placeholderTextColor={'gray'}
                    value={identifier}
                    onChangeText={handleIdentifierChange}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={{
                      fontSize: FONT.xs,
                      color: mode.textPrimary
                    }}
                  />
                </View>
              </View>

              {/* Password */}
              <View style={{gap: scale(6)}}>
                <Text className='font-funnel_regular text-left' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Password</Text>
                <View className='w-full border-[1px] rounded-xl p-2 flex-row' style={{backgroundColor: mode.card, borderColor: error ? '#dc2626' : mode.neutral}}>
                  <TextInput 
                    placeholder="Password"
                    className='font-nt_regular flex-1'
                    placeholderTextColor={'gray'}
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={(text) => setPassword(text)}
                    style={{
                      fontSize: FONT.xs,
                      color: mode.textPrimary
                    }}
                  />
                  <TouchableOpacity className='w-[10%] justify-center' activeOpacity={0.7} onPress={() => setShowPassword(prev => !prev)}>
                    <RemixIcon name={showPassword === true ? 'eye-off-fill' : 'eye-fill'} size={scale(18)} color={mode.textSecondary}/>
                  </TouchableOpacity>
                </View>
                {error ? (
                  <Text className='font-funnel_regular text-center' style={{color: '#dc2626', fontSize: FONT.xxs}}>
                    {error}
                  </Text> 
                ):(
                  null
                )}
              </View>
              
              <View className='w-full items-center'>
                <TouchableOpacity className='py-4 bg-blue-900 w-full items-center justify-center' style={{borderRadius: 10}} activeOpacity={0.8} onPress={handleLogin}>
                  <Text className='font-funnel_semi text-white' style={{fontSize: FONT.md}}>Login</Text>
                </TouchableOpacity>
                <View className='flex-row items-center gap-2 mt-6'>
                  <Text className='font-funnel_regular' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Don't have an account?</Text>
                  <TouchableOpacity activeOpacity={0.7} 
                    onPress={() => {
                      if (isNavigatingRef.current) return;
    
                      isNavigatingRef.current = true;
                      router.push('/signup');
                      
                      setTimeout(() => {
                        isNavigatingRef.current = false;
                      }, 500);
                    }}
                  >
                    <Text className='font-funnel_bold' style={{fontSize: FONT.xs, color: mode.textPrimary}}>Sign up here</Text>
                  </TouchableOpacity>
                </View>          
              </View>
            </View>
          </View>  
        </ScrollView>
        <LoadingScreen visible={isPending}/>
      </KeyboardAvoidingView>
    </View>
  )
}