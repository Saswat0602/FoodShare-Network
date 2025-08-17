import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Dimensions, Keyboard } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';

const { width } = Dimensions.get('window');
const TAB_BAR_HEIGHT = 60;
const TAB_COUNT = 5; // Home, Donations, Claims, Schedule, Profile

const icons = [
  { name: 'home-variant', label: 'Home' },
  { name: 'gift', label: 'Donations' },
  { name: 'handshake', label: 'Claims' },
  { name: 'calendar', label: 'Schedule' },
  { name: 'account', label: 'Profile' },
];

const CustomTabBar: React.FC<BottomTabBarProps> = ({ state, descriptors, navigation }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const indicatorPosition = useSharedValue(state.index * (width / TAB_COUNT));

  // Hide tab bar when keyboard is open
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    indicatorPosition.value = withSpring(state.index * (width / TAB_COUNT), { damping: 15 });
  }, [state.index]);

  const animatedIndicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorPosition.value }],
  }));

  // Only conditionally render the UI, not the hooks
  if (keyboardVisible) return <View style={{ height: 0 }} />;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          shadowColor: theme.colors.shadow,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.indicator,
          animatedIndicatorStyle,
          {
            backgroundColor: theme.colors.primary,
            width: width / TAB_COUNT - 32,
            left: 16,
            opacity: 0.12,
          },
        ]}
      />
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        const icon = icons[index];

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            onPress={onPress}
            style={styles.tab}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons
              name={icon.name}
              size={22}
              color={isFocused ? theme.colors.primary : theme.colors.textSecondary}
            />
            {isFocused && (
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: theme.colors.primary,
                    fontWeight: '700',
                    fontSize: 14,
                  },
                ]}
              >
                {icon.label}
              </Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    position: 'relative',
    left: 0,
    right: 0,
    bottom: 0,
    height: TAB_BAR_HEIGHT,
    borderTopWidth: 1,
    alignItems: 'stretch',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 10,
    width: '100%',
  },
  indicator: {
    position: 'absolute',
    top: 10,
    height: TAB_BAR_HEIGHT - 20,
    borderRadius: 20,
    zIndex: 1,
    alignSelf: 'center',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    height: '100%',
    flexDirection: 'row',
    gap: 7,
  },
  tabLabel: {
    marginLeft: 4,
  },
});

export default CustomTabBar;
