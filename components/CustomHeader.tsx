import { FONT } from "@/helpers/scale";
import { useColorModeStore } from "@/stores/colorModeStore";
import { router } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
import RemixIcon from "react-native-remix-icon";
import { scale } from "react-native-size-matters";

interface Props {
  title?: string
  enableBack?: boolean
  showSettings?: boolean
}

export default function CustomHeader({title, enableBack, showSettings}: Props) {
  const { mode } = useColorModeStore()

  return(
    <View className='pt-4 pb-4 px-4 flex-row items-center' style={{backgroundColor: mode.background, borderBottomWidth: 1, borderColor: mode.neutral}}>
      <View className="flex-1">
        {enableBack &&
          <TouchableOpacity activeOpacity={0.6} onPress={() => router.back()}>
            <RemixIcon name="arrow-left-s-line" size={scale(26)} color={mode.textSecondary}/>
          </TouchableOpacity>
        }
      </View>
      <View className="w-full items-center">
        <Text className="font-funnel_bold" style={{fontSize: FONT.md, color: mode.textPrimary}}>{title}</Text>
      </View>
      <View className="flex-1 items-end">
        {showSettings && 
          <TouchableOpacity activeOpacity={0.6} onPress={() => router.push('/menu')}>
            <RemixIcon name="settings-3-fill" size={26} color={'gray'}/>
          </TouchableOpacity>
        }      
      </View>
    </View>
  )
}