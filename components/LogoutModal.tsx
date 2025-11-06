import { FONT } from '@/helpers/scale'
import { useAuthStore } from '@/stores/authStore'
import { useColorModeStore } from '@/stores/colorModeStore'
import { router } from 'expo-router'
import React from 'react'
import { Modal, Text, TouchableOpacity, View } from 'react-native'

interface Props {
  visible: boolean
  setVisible: () => void
}

export default function LogoutModal({visible, setVisible} : Props) {
  const { mode } = useColorModeStore()

  const handleLogout = async () => {
    await useAuthStore.getState().logout();
    router.replace('/login')
  }

  return (
    <Modal transparent animationType="fade" statusBarTranslucent visible={visible}>
      <View className='flex-1 items-center justify-center' style={{backgroundColor: '#00000090'}}>
        <View style={{borderRadius: 12, backgroundColor: mode.background}}>
          <View className='p-4 gap-2' style={{ borderBottomWidth: 1, borderColor: mode.neutral}}>
            <Text className='text-center font-funnel_bold text-red-600' style={{fontSize: FONT.md}}>LOG OUT</Text>
            <Text className='text-center font-funnel_regular px-6' style={{fontSize: FONT.xs, color: mode.textSecondary}}>Are you sure you want to log out?</Text>
          </View>
          <View className='gap-2 flex-row' style={{}}>
            <TouchableOpacity className='flex-1 items-center justify-center py-4' style={{borderRightWidth: 1, borderColor: mode.neutral}} activeOpacity={0.7} onPress={setVisible}>
              <Text className='text-center font-funnel_regular' style={{fontSize: FONT.md, color: mode.textSecondary}}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity className='flex-1 items-center justify-center py-4' activeOpacity={0.7} onPress={handleLogout}>
              <Text className='text-center font-funnel_regular' style={{fontSize: FONT.md, color: mode.textPrimary}}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  )
}