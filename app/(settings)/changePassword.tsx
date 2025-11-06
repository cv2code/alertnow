import CustomHeader from '@/components/CustomHeader';
import LoadingScreen from '@/components/LoadingScreen';
import SuccessModal from '@/components/SuccessModal';
import { changePassword } from '@/function/password';
import { FONT } from '@/helpers/scale';
import { changePasswordSchema, type ChangePasswordData } from '@/helpers/schema/changePasswordSchema';
import { useAuthStore } from '@/stores/authStore';
import { useColorModeStore } from '@/stores/colorModeStore';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { TextInput } from 'react-native-gesture-handler';
import RemixIcon from 'react-native-remix-icon';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scale } from 'react-native-size-matters';
import { z } from 'zod';

export default function ChangePassword() {
  const { mode } = useColorModeStore();
  const { user } = useAuthStore();
  const [oldPassword, setOldPassword] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof ChangePasswordData, string>>>({});
  const [isPending, setIsPending] = useState(false);
  
  const [success, setSuccess] = useState(false)

  const handleChangePassword = async () => {
    try {
      // Validate inputs
      changePasswordSchema.parse({
        oldPassword,
        newPassword,
        confirmPassword,
      });

      if (!user?.id) {
        Alert.alert('Error', 'User not found. Please login again.');
        return;
      }

      setErrors({});
      setIsPending(true);

      // Call API
      const result = await changePassword(user.id, oldPassword, newPassword);
      
      setIsPending(false);

      if (result.success) {       
        setSuccess(true)
             
      } else {
        if (result.error === 'Current password is incorrect') {
          setErrors({ oldPassword: 'Current password is incorrect' });
        } else {
          Alert.alert('Error', result.error || 'Failed to change password');
        }
      }
    } catch (error) {
      setIsPending(false);
      
      if (error instanceof z.ZodError) {
        const newErrors: Partial<Record<keyof ChangePasswordData, string>> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0] as keyof ChangePasswordData] = err.message;
          }
        });
        setErrors(newErrors);
      } else {
        console.error('❌ Change password error:', error);
        Alert.alert('Error', 'Something went wrong. Please try again.');
      }
    }
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: mode.background }}>
      <CustomHeader title="Change Password" enableBack />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="items-center w-full mb-10 p-4 gap-4">
          <View className="w-full p-4 rounded-xl gap-6" style={{ backgroundColor: mode.card }}>
            {/* Old Password */}
            <View style={{ gap: scale(6) }} className='mb-10'>
              <Text className="font-funnel_regular text-left" style={{ color: mode.textSecondary, fontSize: FONT.xs }}> Current Password </Text>
              <View className="w-full border-[1px] rounded-xl p-2 flex-row" style={{ backgroundColor: mode.card, borderColor: errors.oldPassword ? '#dc2626' : mode.neutral }} >
                <TextInput
                  placeholder="Current Password"
                  className="font-nt_regular flex-1"
                  placeholderTextColor={'gray'}
                  secureTextEntry={!showOldPassword}
                  value={oldPassword}
                  onChangeText={(text) => setOldPassword(text)}
                  style={{
                    fontSize: FONT.xs,
                    color: mode.textPrimary,
                  }}
                />
                <TouchableOpacity className="w-[10%] justify-center" activeOpacity={0.7} onPress={() => setShowOldPassword((prev) => !prev)}>
                  <RemixIcon name={showOldPassword ? 'eye-off-fill' : 'eye-fill'} size={scale(18)} color={mode.textSecondary} />
                </TouchableOpacity>
              </View>
              {errors.oldPassword && (
                <Text className="font-funnel_regular" style={{ color: '#dc2626', fontSize: FONT.xxs }}> {errors.oldPassword} </Text>
              )}
            </View>

            {/* New Password */}
            <View style={{ gap: scale(6) }}>
              <Text className="font-funnel_regular text-left" style={{ color: mode.textSecondary, fontSize: FONT.xs }}> New Password </Text>
              <View className="w-full border-[1px] rounded-xl p-2 flex-row" style={{ backgroundColor: mode.card, borderColor: errors.newPassword ? '#dc2626' : mode.neutral }} >
                <TextInput
                  placeholder="New Password"
                  className="font-nt_regular flex-1"
                  placeholderTextColor={'gray'}
                  secureTextEntry={!showNewPassword}
                  value={newPassword}
                  onChangeText={(text) => setNewPassword(text)}
                  style={{
                    fontSize: FONT.xs,
                    color: mode.textPrimary,
                  }}
                />
                <TouchableOpacity className="w-[10%] justify-center" activeOpacity={0.7} onPress={() => setShowNewPassword((prev) => !prev)}>
                  <RemixIcon name={showNewPassword ? 'eye-off-fill' : 'eye-fill'} size={scale(18)} color={mode.textSecondary} />
                </TouchableOpacity>
              </View>
              {errors.newPassword && (
                <Text className="font-funnel_regular" style={{ color: '#dc2626', fontSize: FONT.xxs }}> {errors.newPassword} </Text> )}
            </View>

            {/* Confirm Password */}
            <View style={{ gap: scale(6) }}>
              <Text className="font-funnel_regular text-left" style={{ color: mode.textSecondary, fontSize: FONT.xs }}> Confirm New Password </Text>
              <View className="w-full border-[1px] rounded-xl p-2 flex-row" style={{ backgroundColor: mode.card, borderColor: errors.confirmPassword ? '#dc2626' : mode.neutral }} >
                <TextInput
                  placeholder="Confirm New Password"
                  className="font-nt_regular flex-1"
                  placeholderTextColor={'gray'}
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={(text) => setConfirmPassword(text)}
                  style={{
                    fontSize: FONT.xs,
                    color: mode.textPrimary,
                  }}
                />
                <TouchableOpacity className="w-[10%] justify-center" activeOpacity={0.7} onPress={() => setShowConfirmPassword((prev) => !prev)}>
                  <RemixIcon name={showConfirmPassword ? 'eye-off-fill' : 'eye-fill'} size={scale(18)} color={mode.textSecondary} />
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && (
                <Text className="font-funnel_regular" style={{ color: '#dc2626', fontSize: FONT.xxs }}> {errors.confirmPassword} </Text>
              )}
            </View>

            {/* Change Password Button */}
            <TouchableOpacity className="py-4 bg-blue-900 w-full items-center justify-center mt-4" style={{ borderRadius: 10, opacity: isPending ? 0.5 : 1 }} activeOpacity={0.8} onPress={handleChangePassword} disabled={isPending} >
              <Text className="font-funnel_semi text-white" style={{ fontSize: FONT.md }}>
                {isPending ? 'Changing...' : 'Change Password'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      <LoadingScreen visible={isPending} />
      <SuccessModal visible={success} title='Password Changed!' message='Your password has been changed successfully.' status='success' icon='shield-check-fill'
        setVisible={() => {
          setSuccess(false)
          setOldPassword('');
          setNewPassword('');
          setConfirmPassword('');
          router.back();
        }}
      />
    </SafeAreaView>
  );
}