import CustomHeader from '@/components/CustomHeader';
import LoadingScreen from '@/components/LoadingScreen';
import { deleteAccount } from '@/function/password';
import { FONT } from '@/helpers/scale';
import { useAuthStore } from '@/stores/authStore';
import { useColorModeStore } from '@/stores/colorModeStore';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import RemixIcon from 'react-native-remix-icon';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scale } from 'react-native-size-matters';


export default function DeleteAccount() {
  const { mode, setMode } = useColorModeStore()
  const { user } = useAuthStore()
  const [openModal, setOpenModal] = useState(false)
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleDeleteAccount = async () => {
    try {
      if (!user?.id) {
        Alert.alert('Error', 'User not found. Please login again.');
        return;
      } 
      setLoading(true)

      const result = await deleteAccount(user.id, password);
      if(result.success){
        await useAuthStore.getState().logout();
        router.replace('/login')
      }
      else{
        if (result.error === 'Password is incorrect') {
          setErrors(true);
          setLoading(false)
        } else {
          Alert.alert('Error', result.error || 'Failed to change password');
          setLoading(false)
        }
      }   
    } catch (error) {
      console.error('Error', error)
      setLoading(false)
    }
   

  }

  return (
    <SafeAreaView className='flex-1' style={{backgroundColor: mode.background}}>
      <CustomHeader title='Delete Account' enableBack/> 
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} >
        <View className="items-center w-full mb-10 p-4 gap-10">
         <Text className='font-funnel_regular' style={{color: mode.textPrimary, fontSize: FONT.sm}}>
            You are requesting to permanently delete your account. Once deleted, your profile information, login credentials, saved contacts, and preferences will be permanently removed and you will no longer have access to this app.

            {"\n\n"}
            Please note: For safety, emergency compliance, and record-keeping purposes, your past alert history and emergency reports will remain in our system, even after your account is deleted. This data cannot be traced back to you once the deletion is completed.
          </Text>
          <TouchableOpacity className='py-4 w-full items-center justify-center mt-10' style={{backgroundColor: '#F00058', borderRadius: 10}} activeOpacity={0.8} onPress={() => setOpenModal(true)}>
            <Text className='font-funnel_semi text-white' style={{fontSize: FONT.md}}>Do you still want to continue?</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <Modal transparent animationType="fade" statusBarTranslucent visible={openModal}>
        <View className='flex-1 items-center justify-center' style={{backgroundColor: '#00000090'}}>
          <View style={{borderRadius: 12, backgroundColor: mode.background}} className='items-center w-[90%]'>
            <RemixIcon name={'error-warning-fill'} color={'#dc2626'} size={scale(60)} style={{marginTop: 10}}/>
            <View className='p-4 gap-2' style={{ borderBottomWidth: 1, borderColor: mode.neutral}}>
              <Text className={`text-center font-funnel_bold text-red-600`} style={{fontSize: FONT.md}}>Delete your account</Text>
              <Text className='text-center font-funnel_regular' style={{fontSize: FONT.xs, color: mode.textSecondary}}>To confirm, type your current password.</Text>
              <View className="w-full border-[1px] rounded-xl p-2 flex-row" style={{ backgroundColor: mode.card, borderColor: errors === true ? '#dc2626' : mode.neutral }} >
                <TextInput
                  className="font-nt_regular flex-1 text-center"
                  placeholderTextColor={'gray'}
                  secureTextEntry
                  value={password}
                  onChangeText={(text) => setPassword(text)}
                  style={{
                    fontSize: FONT.xs,
                    color: mode.textPrimary,
                  }}
                />            
              </View>
              {errors && (
                <Text className="font-funnel_regular text-center" style={{ color: '#dc2626', fontSize: FONT.xxs }}> Password is incorrect </Text> 
              )}
            </View>
            <View className='gap-2 flex-row' style={{}}>
              <TouchableOpacity className='flex-1 items-center justify-center py-4' style={{borderRightWidth: 1, borderColor: mode.neutral}} activeOpacity={0.7} onPress={() => setOpenModal(false)}>
                <Text className='text-center font-funnel_regular' style={{fontSize: FONT.md, color: mode.textSecondary}}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity className='flex-1 items-center justify-center py-4' activeOpacity={0.7} onPress={handleDeleteAccount}>
                <Text className='text-center font-funnel_regular' style={{fontSize: FONT.md, color: mode.textPrimary}}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <LoadingScreen visible={loading}/>
    </SafeAreaView>
  )
}