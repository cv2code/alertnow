import { useColorModeStore } from '@/stores/colorModeStore';
import React, { useState } from 'react';
import { Animated, StyleSheet, TouchableOpacity } from 'react-native';

interface SwitchButtonProps {
  value?: boolean;
  onToggle?: (value: boolean) => void;
}

export default function SwitchButton({ value = false, onToggle }: SwitchButtonProps) {
  const [isOn, setIsOn] = useState(value);
  const [animation] = useState(new Animated.Value(value ? 1 : 0));
  const { mode } = useColorModeStore();

  const toggleSwitch = () => {
    const newValue = !isOn;
    const toValue = newValue ? 1 : 0;
    
    Animated.spring(animation, {
      toValue,
      friction: 5,
      tension: 40,
      useNativeDriver: false,
    }).start();
    
    setIsOn(newValue);
    onToggle?.(newValue); // Call the callback with new value
  };

  const translateX = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 24],
  });

  const backgroundColor = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [mode.neutral, '#1e3a8a'],
  });

  return (
    <TouchableOpacity activeOpacity={0.8} onPress={toggleSwitch}>
      <Animated.View
        style={[
          styles.switch,
          { backgroundColor }
        ]}
      >
        <Animated.View
          style={[
            styles.circle,
            { 
              transform: [{ translateX }],
              backgroundColor: mode.foreground,
            }
          ]}
        />
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  switch: {
    width: 50,
    height: 25,
    borderRadius: 16,
    padding: 2,
    justifyContent: 'center',
  },
  circle: {
    width: 21,
    height: 21,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});