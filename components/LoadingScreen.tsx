import { FONT } from '@/helpers/scale'
import React from 'react'
import { ActivityIndicator, Modal, Text, View } from 'react-native'

interface LoadingScreenProps {
  visible: boolean
  message?: string
}

export default function LoadingScreen({ visible, message }: LoadingScreenProps) {
  return (
    <Modal transparent visible={visible} animationType="fade" statusBarTranslucent >
      <View className='flex-1 items-center justify-center gap-10' style={{backgroundColor: '#00000090'}}>
        <ActivityIndicator size="large" color={'blue'} />
        {message && (
          <Text className='text-white text-center w-[60%] font-funnel_regular' style={{fontSize: FONT.xs}}>{message}</Text>
        )}
        {/* comment */}
      </View>
    </Modal>
  )
}