import LoadingScreen from '@/components/LoadingScreen'
import { checkPhoneExists, checkUsernameExists } from '@/function/validation'
import { FONT } from '@/helpers/scale'
import { signupSchema, step1Schema, step2Schema, step3Schema, type SignupFormData } from '@/helpers/schema/signUpSchema'
import { useSignup } from '@/hooks/queryAuth'
import { useColorModeStore } from '@/stores/colorModeStore'
import { usePushTokenStore } from '@/stores/pushTokenStore'
import { router } from 'expo-router'
import React, { useRef, useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import RemixIcon from 'react-native-remix-icon'
import { scale } from 'react-native-size-matters'
import { z } from 'zod'

export default function Signup() {
  const { mode } = useColorModeStore()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const { deviceToken } = usePushTokenStore()
  const isNavigatingRef = useRef(false);
  const [isValidating, setIsValidating] = useState(false);

  const [formData, setFormData] = useState<SignupFormData>({
    username: '',
    firstName: '',
    lastName: '',
    phone: '',
    password: '',
    role: 'user',
    confirmPassword: '',
    deviceToken: deviceToken, 
  });
  const { mutate: signup, isPending } = useSignup();
  const [errors, setErrors] = useState<Partial<Record<keyof SignupFormData, string>>>({})


  const validateStep = async (step: number) => {
    try {
      if (step === 1) {
        step1Schema.parse({ lastName: formData.lastName, firstName: formData.firstName, username: formData.username })
        
        // Check if username already exists
        setIsValidating(true);
        const usernameExists = await checkUsernameExists(formData.username);
        setIsValidating(false);
        
        if (usernameExists) {
          setErrors({ username: 'Username is already taken' });
          return false;
        }
        
        setErrors({})
        return true
      } else if (step === 2) {
        step2Schema.parse({ phone: formData.phone })
        
        // Check if phone already exists
        setIsValidating(true);
        const phoneExists = await checkPhoneExists(formData.phone);
        setIsValidating(false);
        
        if (phoneExists) {
          setErrors({ phone: 'Phone number is already registered' });
          return false;
        }
        
        setErrors({})
        return true
      } else if (step === 3) {
        step3Schema.parse({ password: formData.password, confirmPassword: formData.confirmPassword })
        setErrors({})
        return true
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
      }
      setIsValidating(false);
      return false
    }
    return false
  }

  const handleNext = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep === 1) {
      if (isNavigatingRef.current) return;
    
      isNavigatingRef.current = true;
      router.replace('/login');
      
      setTimeout(() => {
        isNavigatingRef.current = false;
      }, 500);
    } else {
      setCurrentStep(currentStep - 1)
      setErrors({})
    }
  }

  const handleSignUp = async () => {
    try {
      const result = signupSchema.safeParse(formData)
      
      if (!result.success) {
        console.error('Validation errors:', result.error);
        return;
      }
      
      // Final check before submission
      setIsValidating(true);
      const [usernameExists, phoneExists] = await Promise.all([
        checkUsernameExists(formData.username),
        checkPhoneExists(formData.phone)
      ]);
      setIsValidating(false);
      
      if (usernameExists || phoneExists) {
        const newErrors: Partial<Record<keyof SignupFormData, string>> = {};
        if (usernameExists) newErrors.username = 'Username is already taken';
        if (phoneExists) newErrors.phone = 'Phone number is already registered';
        setErrors(newErrors);
        return;
      }
      
      const { confirmPassword, ...dataToSave } = formData;
      console.log(dataToSave)
      signup(dataToSave, {
        onSuccess: (response) => {
          if (response.success) {
            console.log('✅ Signup successful! User ID:', response.id);
            router.replace('/login')
          } else {
            console.error('❌ Signup failed:', response.error);
          }
        },
        onError: (error: any) => {
          console.error('❌ Signup error:', error);
        }
      });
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
      setIsValidating(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: mode.background }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }} >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} >
          <View className='flex-1 items-center mt-20'>
            {/* Progress Indicator */}
            <View className='flex-row gap-2 w-[80%]'>
              {[1, 2, 3].map((step) => (
                <View key={step} style={{borderRadius: 40, backgroundColor: step <= currentStep ? '#7f1d1d' : mode.neutral}} className='flex-1 h-2'></View>
              ))}
            </View> 

            {currentStep === 1 ? (
              <View className='w-[80%]' style={{gap: scale(20), paddingVertical: scale(40)}}>
                <TouchableOpacity className='flex-row gap-2 items-center' onPress={handleBack}>
                  <RemixIcon name='arrow-left-s-line' size={scale(18)} color={mode.textSecondary}/>
                  <Text className='font-funnel_regular ' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Back to Login</Text>
                </TouchableOpacity>

                <View>
                  <Text className='font-jersey text-red-900' style={{fontSize: scale(40)}}>What's your name?</Text>
                  <Text className='font-funnel_regular' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Enter your details below</Text>
                </View>

                {/* Last Name */}
                <View style={{gap: scale(6)}}>
                  <Text className='font-funnel_regular text-left' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Last Name</Text>
                  <View className='w-full border-[1px] rounded-xl p-2' style={{backgroundColor: mode.card, borderColor: errors.lastName ? '#dc2626' : mode.neutral}}>
                    <TextInput 
                      placeholder="Last Name"
                      className='font-nt_regular w-full'
                      placeholderTextColor={'gray'}
                      value={formData.lastName}
                      onChangeText={(text) => setFormData({...formData, lastName: text})}
                      autoCapitalize="words"
                      autoCorrect={false}
                      style={{
                        fontSize: FONT.xs,
                        color: mode.textPrimary
                      }}
                    />
                  </View>
                  {errors.lastName && (
                    <Text className='font-funnel_regular' style={{color: '#dc2626', fontSize: FONT.xxs}}>
                      {errors.lastName}
                    </Text>
                  )}
                </View>

                {/* First Name */}
                <View style={{gap: scale(6)}}>
                  <Text className='font-funnel_regular text-left' style={{color: mode.textSecondary, fontSize: FONT.xs}}>First Name</Text>
                  <View className='w-full border-[1px] rounded-xl p-2' style={{backgroundColor: mode.card, borderColor: errors.firstName ? '#dc2626' : mode.neutral}}>
                    <TextInput 
                      placeholder="First Name"
                      className='font-nt_regular w-full'
                      placeholderTextColor={'gray'}
                      value={formData.firstName}
                      onChangeText={(text) => setFormData({...formData, firstName: text})}
                      autoCapitalize="words"
                      autoCorrect={false}
                      style={{
                        fontSize: FONT.xs,
                        color: mode.textPrimary
                      }}
                    />
                  </View>
                  {errors.firstName && (
                    <Text className='font-funnel_regular' style={{color: '#dc2626', fontSize: FONT.xxs}}>
                      {errors.firstName}
                    </Text>
                  )}
                </View>

                 {/* Username */}
                <View style={{gap: scale(6)}}>
                  <Text className='font-funnel_regular text-left' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Username</Text>
                  <View className='w-full border-[1px] rounded-xl p-2' style={{backgroundColor: mode.card, borderColor: errors.username ? '#dc2626' : mode.neutral}}>
                    <TextInput 
                      placeholder="Username"
                      className='font-nt_regular w-full'
                      placeholderTextColor={'gray'}
                      value={formData.username}
                      onChangeText={(text) => setFormData({...formData, username: text})}
                      autoCorrect={false}
                      autoCapitalize="none"
                      style={{
                        fontSize: FONT.xs,
                        color: mode.textPrimary
                      }}
                    />
                  </View>
                  {errors.username && (
                    <Text className='font-funnel_regular' style={{color: '#dc2626', fontSize: FONT.xxs}}>
                      {errors.username}
                    </Text>
                  )}
                </View>
                
                <TouchableOpacity 
                  className='py-4 bg-red-900 w-full items-center justify-center' 
                  style={{borderRadius: 10, opacity: isValidating ? 0.5 : 1}} 
                  activeOpacity={0.8} 
                  onPress={handleNext}
                  disabled={isValidating}
                >
                  <Text className='font-funnel_semi text-white' style={{fontSize: FONT.md}}>
                    {isValidating ? 'Checking...' : 'Continue'}
                  </Text>
                </TouchableOpacity>
              </View>
            ): currentStep === 2 ? (
              <View className='w-[80%]' style={{gap: scale(20), paddingVertical: scale(40)}}>
                <TouchableOpacity className='flex-row gap-2 items-center' onPress={handleBack}>
                  <RemixIcon name='arrow-left-s-line' size={scale(18)} color={mode.textSecondary}/>
                  <Text className='font-funnel_regular ' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Back</Text>
                </TouchableOpacity>

                <View>
                  <Text className='font-jersey text-red-900' style={{fontSize: scale(40)}}>What's your phone number?</Text>
                  <Text className='font-funnel_regular ' style={{color: mode.textSecondary, fontSize: FONT.xs}}>We'll use this to verify your account</Text>
                </View>

                <View style={{gap: scale(6)}}>
                  <Text className='font-funnel_regular text-left' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Phone Number</Text>
                  <View className='w-full border-[1px] rounded-xl p-2 flex-row items-center' style={{backgroundColor: mode.card, borderColor: errors.phone ? '#dc2626' : mode.neutral}}>
                    <Text className='font-nt_regular' style={{color: mode.textSecondary}}>+63 </Text>
                    <TextInput 
                      placeholder="9##########"
                      className='font-nt_regular flex-1'
                      keyboardType='phone-pad'
                      placeholderTextColor={'gray'}
                      value={formData.phone}
                      onChangeText={(text) => setFormData({...formData, phone: text})}
                      maxLength={10}
                      autoCorrect={false}
                      style={{
                        fontSize: FONT.xs,
                        color: mode.textPrimary
                      }}
                    />
                  </View>
                  {errors.phone && (
                    <Text className='font-funnel_regular' style={{color: '#dc2626', fontSize: FONT.xxs}}>
                      {errors.phone}
                    </Text>
                  )}
                </View>           
                
                <TouchableOpacity 
                  className='py-4 bg-red-900 w-full items-center justify-center' 
                  style={{borderRadius: 10, opacity: isValidating ? 0.5 : 1}} 
                  activeOpacity={0.8} 
                  onPress={handleNext}
                  disabled={isValidating}
                >
                  <Text className='font-funnel_semi text-white' style={{fontSize: FONT.md}}>
                    {isValidating ? 'Checking...' : 'Continue'}
                  </Text>
                </TouchableOpacity>
              </View>
            ):(
              <View className='w-[80%] justify-center' style={{gap: scale(20), paddingVertical: scale(40)}}>
                <TouchableOpacity className='flex-row gap-2 items-center' onPress={handleBack}>
                  <RemixIcon name='arrow-left-s-line' size={scale(18)} color={mode.textSecondary}/>
                  <Text className='font-funnel_regular ' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Back</Text>
                </TouchableOpacity>
                
                <View>
                  <Text className='font-jersey text-red-900' style={{fontSize: scale(40)}}>Create a password</Text>
                  <Text className='font-funnel_regular ' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Make it strong and secure</Text>
                </View>
                
                {/* Password */}
                <View style={{gap: scale(6)}}>
                  <Text className='font-funnel_regular text-left' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Password</Text>
                  <View className='w-full border-[1px] rounded-xl p-2 flex-row' style={{backgroundColor: mode.card, borderColor: errors.password ? '#dc2626' : mode.neutral}}>
                    <TextInput 
                      placeholder="Password"
                      className='font-nt_regular flex-1'
                      placeholderTextColor={'gray'}
                      secureTextEntry={!showPassword}
                      value={formData.password}
                      onChangeText={(text) => setFormData({...formData, password: text})}
                      autoCorrect={false}
                      style={{
                        fontSize: FONT.xs,
                        color: mode.textPrimary
                      }}
                    />
                    <TouchableOpacity className='w-[10%] justify-center' activeOpacity={0.7} onPress={() => setShowPassword(prev => !prev)}>
                      <RemixIcon name={showPassword === true ? 'eye-off-fill' : 'eye-fill'} size={scale(18)} color={mode.textSecondary}/>
                    </TouchableOpacity>
                  </View>
                  {errors.password && (
                    <Text className='font-funnel_regular' style={{color: '#dc2626', fontSize: FONT.xxs}}>
                      {errors.password}
                    </Text>
                  )}
                </View>

                {/* Confirm Password */}
                <View style={{gap: scale(6)}}>
                  <Text className='font-funnel_regular text-left' style={{color: mode.textSecondary, fontSize: FONT.xs}}>Confirm Password</Text>
                  <View className='w-full border-[1px] rounded-xl p-2 flex-row' style={{backgroundColor: mode.card, borderColor: errors.confirmPassword ? '#dc2626' : mode.neutral}}>
                    <TextInput 
                      placeholder="Confirm Password"
                      className='font-nt_regular flex-1'
                      placeholderTextColor={'gray'}
                      secureTextEntry={!showConfirmPassword}
                      value={formData.confirmPassword}
                      onChangeText={(text) => setFormData({...formData, confirmPassword: text})}
                      autoCorrect={false}
                      style={{
                        fontSize: FONT.xs,
                        color: mode.textPrimary
                      }}
                    />
                    <TouchableOpacity className='w-[10%] justify-center' activeOpacity={0.7} onPress={() => setShowConfirmPassword(prev => !prev)}>
                      <RemixIcon name={showConfirmPassword === true ? 'eye-off-fill' : 'eye-fill'} size={scale(18)} color={mode.textSecondary}/>
                    </TouchableOpacity>
                  </View>
                  {errors.confirmPassword && (
                    <Text className='font-funnel_regular' style={{color: '#dc2626', fontSize: FONT.xxs}}>
                      {errors.confirmPassword}
                    </Text>
                  )}
                </View>     
                
                <TouchableOpacity 
                  className='py-4 bg-red-900 w-full items-center justify-center' 
                  style={{borderRadius: 10, opacity: isValidating ? 0.5 : 1}} 
                  activeOpacity={0.8} 
                  onPress={handleSignUp}
                  disabled={isValidating}
                >
                  <Text className='font-funnel_semi text-white' style={{fontSize: FONT.md}}>
                    {isValidating ? 'Checking...' : 'Sign up'}
                  </Text>
                </TouchableOpacity>        
              </View>
            )}
          </View>
        </ScrollView>
        <LoadingScreen visible={isPending || isValidating}/>
      </KeyboardAvoidingView>
    </View>
  )
}