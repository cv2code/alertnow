import CustomHeader from '@/components/CustomHeader'
import LoadingScreen from '@/components/LoadingScreen'
import SuccessModal from '@/components/SuccessModal'
import { saveSignupData } from '@/function/firebaseService'
import { checkPhoneExists, checkUsernameExists } from '@/function/validation'
import { FONT } from '@/helpers/scale'
import { SignupFormData, signupSchema } from '@/helpers/schema/signUpSchema'
import { useColorModeStore } from '@/stores/colorModeStore'
import { router } from 'expo-router'
import React, { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import RemixIcon from 'react-native-remix-icon'
import { SafeAreaView } from 'react-native-safe-area-context'
import { scale } from 'react-native-size-matters'
import { z } from 'zod'


export default function AddAdmin() {
  const { mode } = useColorModeStore()
  const [formData, setFormData] = useState<SignupFormData>({
    lastName: '',
    firstName: '',
    username: '',
    phone: '',
    password: '',
    role: 'admin',
    confirmPassword: '',
    deviceToken: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof SignupFormData, string>>>({})
  const [isValidating, setIsValidating] = useState(false)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const handleCreateAdmin = async () => {
    try {
      setErrors({})
      const result = signupSchema.safeParse(formData)
      setLoading(true)

      if (!result.success) {
        const newErrors: Partial<Record<keyof SignupFormData, string>> = {}
        result.error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0] as keyof SignupFormData] = err.message
          }
        })
        setErrors(newErrors)
        setLoading(false)
        console.error('Validation errors:', newErrors)
        return
      }
      
      setIsValidating(true)
      const [usernameExists, phoneExists] = await Promise.all([
        checkUsernameExists(formData.username),
        formData.phone ? checkPhoneExists(formData.phone) : Promise.resolve(false)
      ])
      setIsValidating(false)
      
      if (usernameExists || phoneExists) {
        const newErrors: Partial<Record<keyof SignupFormData, string>> = {}
        if (usernameExists) newErrors.username = 'Username is already taken'
        if (phoneExists) newErrors.phone = 'Phone number is already registered'
        setErrors(newErrors)
        setLoading(false)
        return
      }
      
      const { confirmPassword, ...dataToSave } = formData
      console.log('Creating admin:', dataToSave)
      
      const response = await saveSignupData(dataToSave)
      if (response.success) {
        setLoading(false)
        console.log('✅ Admin created successfully! ID:', response.id)
        // Reset form or navigate
        setFormData({
          lastName: '',
          firstName: '',
          username: '',
          phone: '',
          role: 'admin',
          password: '',
          confirmPassword: '',
          deviceToken: ''
        })
        setSuccess(true)
      } else {
        console.error('❌ Admin creation failed:', response.error)
         setLoading(false)
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Partial<Record<keyof SignupFormData, string>> = {}
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0] as keyof SignupFormData] = err.message
          }
        })
        setErrors(newErrors)
        console.log('Validation errors:', newErrors)
      }
      setIsValidating(false)
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: mode.background }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }} >
        <CustomHeader title='Add Admin' enableBack/>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} >
          <View className='flex-1 items-center mt-10' style={{backgroundColor: mode.background}}>
            <View className='w-[80%] items-center justify-center ' style={{gap: scale(20)}}>
              <View className='flex-row gap-2 justify-between w-full'>
                <View style={{gap: scale(6)}} className='flex-1'>
                  <Text className='font-funnel_regular text-left' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Last Name</Text>
                  <View className='w-full border-[1px] rounded-xl p-2 flex-row items-center' style={{backgroundColor: mode.card, borderColor: errors.lastName ? '#dc2626' : mode.neutral}}>             
                    <TextInput 
                      placeholder="Last Name"
                      className='font-nt_regular flex-1'
                      placeholderTextColor={'gray'}
                      autoCapitalize="words"
                      autoCorrect={false}
                      value={formData.lastName}
                      onChangeText={(text) => setFormData({...formData, lastName: text})}
                      style={{
                        fontSize: FONT.xs,
                        color: mode.textPrimary
                      }}
                    />
                  </View>
                  {errors.lastName && (
                    <Text className='font-funnel_regular text-left' style={{color: '#dc2626', fontSize: FONT.xxs}}>
                      {errors.lastName}
                    </Text>
                  )}
                </View>
                <View style={{gap: scale(6)}} className='flex-1'>
                  <Text className='font-funnel_regular text-left' style={{color: mode.textSecondary, fontSize: FONT.xs}}>First Name</Text>
                  <View className='w-full border-[1px] rounded-xl p-2 flex-row items-center' style={{backgroundColor: mode.card, borderColor: errors.firstName ? '#dc2626' : mode.neutral}}>             
                    <TextInput 
                      placeholder="First Name"
                      className='font-nt_regular flex-1'
                      placeholderTextColor={'gray'}
                      autoCapitalize="words"
                      autoCorrect={false}
                      value={formData.firstName}
                      onChangeText={(text) => setFormData({...formData, firstName: text})}
                      style={{
                        fontSize: FONT.xs,
                        color: mode.textPrimary
                      }}
                    />
                  </View>
                  {errors.firstName && (
                    <Text className='font-funnel_regular text-left' style={{color: '#dc2626', fontSize: FONT.xxs}}>
                      {errors.firstName}
                    </Text>
                  )}
                </View>
              </View>

              <View style={{gap: scale(6)}} className='w-full'>
                <Text className='font-funnel_regular text-left' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Username</Text>
                <View className='w-full border-[1px] rounded-xl p-2 flex-row items-center' style={{backgroundColor: mode.card, borderColor: errors.username ? '#dc2626' : mode.neutral}}>             
                  <TextInput 
                    placeholder="Username"
                    className='font-nt_regular flex-1'
                    placeholderTextColor={'gray'}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={formData.username}
                    onChangeText={(text) => setFormData({...formData, username: text})}
                    style={{
                      fontSize: FONT.xs,
                      color: mode.textPrimary
                    }}
                  />
                </View>
                {errors.username && (
                  <Text className='font-funnel_regular text-left' style={{color: '#dc2626', fontSize: FONT.xxs}}>
                    {errors.username}
                  </Text>
                )}
              </View>

              <View style={{gap: scale(6)}} className='w-full'>
                <Text className='font-funnel_regular text-left' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Phone Number (Optional)</Text>
                <View className='w-full border-[1px] rounded-xl p-2 flex-row items-center' style={{backgroundColor: mode.card, borderColor: errors.phone ? '#dc2626' : mode.neutral}}>             
                  <Text className='font-nt_regular' style={{color: mode.textSecondary}}>+63 </Text>
                  <TextInput 
                    placeholder="9##########"
                    className='font-nt_regular flex-1'
                    placeholderTextColor={'gray'}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="phone-pad"
                    maxLength={10}
                    value={formData.phone}
                    onChangeText={(text) => setFormData({...formData, phone: text})}
                    style={{
                      fontSize: FONT.xs,
                      color: mode.textPrimary
                    }}
                  />
                </View>
                {errors.phone && (
                  <Text className='font-funnel_regular text-left' style={{color: '#dc2626', fontSize: FONT.xxs}}>
                    {errors.phone}
                  </Text>
                )}
              </View>

              <View style={{gap: scale(6)}} className='w-full'>
                <Text className='font-funnel_regular text-left' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Password</Text>
                <View className='w-full border-[1px] rounded-xl p-2 flex-row' style={{backgroundColor: mode.card, borderColor: errors.password ? '#dc2626' : mode.neutral}}>
                  <TextInput 
                    placeholder="Password"
                    className='font-nt_regular flex-1'
                    placeholderTextColor={'gray'}
                    secureTextEntry={!showPassword}
                    value={formData.password}
                    onChangeText={(text) => setFormData({...formData, password: text})}
                    style={{
                      fontSize: FONT.xs,
                      color: mode.textPrimary
                    }}
                  />
                  <TouchableOpacity className='w-[10%] justify-center' activeOpacity={0.7} onPress={() => setShowPassword(prev => !prev)}>
                    <RemixIcon name={showPassword ? 'eye-off-fill' : 'eye-fill'} size={scale(18)} color={mode.textSecondary}/>
                  </TouchableOpacity>
                </View>
                {errors.password && (
                  <Text className='font-funnel_regular text-left' style={{color: '#dc2626', fontSize: FONT.xxs}}>
                    {errors.password}
                  </Text>
                )}
              </View>

              <View style={{gap: scale(6)}} className='w-full'>
                <Text className='font-funnel_regular text-left' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Confirm Password</Text>
                <View className='w-full border-[1px] rounded-xl p-2 flex-row' style={{backgroundColor: mode.card, borderColor: errors.confirmPassword ? '#dc2626' : mode.neutral}}>
                  <TextInput 
                    placeholder="Confirm Password"
                    className='font-nt_regular flex-1'
                    placeholderTextColor={'gray'}
                    secureTextEntry={!showConfirmPassword}
                    value={formData.confirmPassword}
                    onChangeText={(text) => setFormData({...formData, confirmPassword: text})}
                    style={{
                      fontSize: FONT.xs,
                      color: mode.textPrimary
                    }}
                  />
                  <TouchableOpacity className='w-[10%] justify-center' activeOpacity={0.7} onPress={() => setShowConfirmPassword(prev => !prev)}>
                    <RemixIcon name={showConfirmPassword ? 'eye-off-fill' : 'eye-fill'} size={scale(18)} color={mode.textSecondary}/>
                  </TouchableOpacity>
                </View>
                {errors.confirmPassword && (
                  <Text className='font-funnel_regular text-left' style={{color: '#dc2626', fontSize: FONT.xxs}}>
                    {errors.confirmPassword}
                  </Text>
                )}
              </View>
              
              <View className='w-full items-center'>
                <TouchableOpacity 
                  className='py-4 bg-red-900 w-full items-center justify-center' 
                  style={{borderRadius: 10, opacity: isValidating ? 0.7 : 1}} 
                  activeOpacity={0.8}
                  onPress={handleCreateAdmin}
                  disabled={isValidating}
                >
                 
                  <Text className='font-funnel_semi text-white' style={{fontSize: FONT.md}}>Create Account</Text>
                
                </TouchableOpacity>
              </View>
            </View>
          </View>  
        </ScrollView>
        <LoadingScreen visible={loading}/>
        <SuccessModal visible={success} title='Action successful!' message='New admin has been added successfully.' status='success' icon='shield-check-fill'
          setVisible={() => {
            setSuccess(false)
            router.back();
          }}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}