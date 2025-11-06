import { FONT } from '@/helpers/scale';
import { useColorModeStore } from '@/stores/colorModeStore';
import { router } from 'expo-router';
import React, { useRef } from 'react';
import { Dimensions, Image, Text, TouchableOpacity, View } from 'react-native';
import { scale } from 'react-native-size-matters';
import Svg, { Defs, Path, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

export default function index() {
  const { mode } = useColorModeStore();
  const isNavigatingRef = useRef(false);

  const navigateLogin = async () => {
    if (isNavigatingRef.current) return;
    
    isNavigatingRef.current = true;
    router.push('/login');
    
    setTimeout(() => {
      isNavigatingRef.current = false;
    }, 500);
  }

  return (
    <View className='h-screen' style={{ backgroundColor: mode.background }}>
      {/* Top Section - 60% */}
      <View className='items-center justify-center' style={{flex: 0.6}}>
        <Image source={require('@/assets/app-icons/icon.png')} resizeMode={'contain'} style={{ height: 150, width: 150 }} />
        <Text className='font-jersey' style={{ color: mode.textPrimary, fontSize: scale(70)}}> Alert Now </Text>
        <Text className='font-funnel_regular w-[80%] text-center' style={{ color: mode.textSecondary, fontSize: FONT.xs }} >
          Easily send emergency alerts to authorities or responders in one tap.
        </Text>
      </View>

      {/* Gradient Curve Section with SVG - 40% */}
      <View style={{ flex: 0.4, position: 'relative' }}>
        <Svg
          height="100%"
          width="100%"
          viewBox={`0 0 ${width} ${height * 0.4}`}
          style={{ position: 'absolute', top: 0 }}
        >
          <Defs>
            <SvgLinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#242acf" stopOpacity="1" />
              <Stop offset="1" stopColor="#34073d" stopOpacity="1" />
            </SvgLinearGradient>
          </Defs>
          <Path d={`M 0 ${height * 0.08} Q ${width * 0.5} ${height * 0.02} ${width} ${height * 0.08} L ${width} ${height * 0.4} L 0 ${height * 0.4} Z`} fill="url(#grad)" />
        </Svg>

        {/* Content on top of gradient */}
        <View className='flex-1 items-center justify-center '>
          <TouchableOpacity className=' px-16 py-4 rounded-full' activeOpacity={0.7} delayPressIn={100} onPress={navigateLogin}>
            <Text className='font-jersey text-[28px] text-white' style={{fontSize: FONT.xxl}}> Login </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}