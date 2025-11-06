import { FONT } from '@/helpers/scale'
import { useColorModeStore } from '@/stores/colorModeStore'
import React from 'react'
import { Modal, Text, TouchableOpacity, View } from 'react-native'
import RemixIcon from 'react-native-remix-icon'
import { scale } from 'react-native-size-matters'

interface Props {
  visible: boolean
  title: string
  message: string
  icon: string
  status: string
  setVisible?: () => void
}

export default function SuccessModal({visible, title, message, icon, status, setVisible} : Props) {
  const { mode } = useColorModeStore()

  return (
    <Modal transparent animationType="fade" statusBarTranslucent visible={visible}>
      <View className='flex-1 items-center justify-center' style={{backgroundColor: '#00000090'}}>
        <View style={{borderRadius: 12, backgroundColor: mode.background}} className='items-center w-[90%]'>
          <RemixIcon name={icon as any} color={status === 'success' ? '#16a34a' : '#dc2626'} size={scale(80)} style={{marginTop: 10}}/>
          <View className='p-4 gap-2' style={{ borderBottomWidth: 1, borderColor: mode.neutral}}>
            <Text className={`text-center font-funnel_bold ${status === 'success' ? 'text-green-600' : 'text-red-600'}`} style={{fontSize: FONT.md}}>{title}</Text>
            <Text className='text-center font-funnel_regular' style={{fontSize: FONT.xs, color: mode.textSecondary}}>{message}</Text>
          </View>
          <View className='gap-2 flex-row' style={{}}>
            <TouchableOpacity className='flex-1 items-center justify-center py-4' activeOpacity={0.7} onPress={setVisible}>
              <Text className='text-center font-funnel_regular' style={{fontSize: FONT.md, color: mode.textSecondary}}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  )
}