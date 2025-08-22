import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Dimensions, Keyboard, Animated } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';

const { width } = Dimensions.get('window');
const TAB_BAR_HEIGHT = 60;
const TAB_COUNT = 5;

const icons = [
  { name: 'home-variant', label: 'Home' },
  { name: 'gift', label: 'Donations' },
  { name: 'package-variant', label: 'Claims' },
  { name: 'target', label: 'Matching' },
  { name: 'account', label: 'Profile' },
];

const CustomTabBar: React.FC<BottomTabBarProps> = ({ state, descriptors, navigation }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  
  // Animation values for each tab
  const tabAnimations = state.routes.map(() => new Animated.Value(0));

  // Hide tab bar when keyboard is open
  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  // Update animations when tab changes
  useEffect(() => {
    // Animate tab icons
    tabAnimations.forEach((anim, index) => {
      const isActive = index === state.index;
      Animated.spring(anim, {
        toValue: isActive ? 1 : 0,
        damping: 15,
        stiffness: 150,
        useNativeDriver: true,
      }).start();
    });
  }, [state.index]);

  // Only conditionally render the UI, not the hooks
  if (keyboardVisible) return <View style={{ height: 0 }} />;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        const icon = icons[index];
        const animation = tabAnimations[index];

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

        const iconScale = animation.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.1],
        });

        const iconOpacity = animation.interpolate({
          inputRange: [0, 1],
          outputRange: [0.7, 1],
        });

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
            <Animated.View
              style={[
                styles.iconContainer,
                {
                  transform: [{ scale: iconScale }],
                  opacity: iconOpacity,
                },
              ]}
            >
              <MaterialCommunityIcons
                name={icon.name}
                size={24}
                color={isFocused ? theme.colors.primary : theme.colors.textSecondary}
              />
            </Animated.View>
            
            <Text
              style={[
                styles.tabLabel,
                {
                  color: isFocused ? theme.colors.primary : theme.colors.textSecondary,
                  fontWeight: isFocused ? '600' : '400',
                },
              ]}
            >
              {icon.label}
            </Text>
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
    height: TAB_BAR_HEIGHT,
    borderTopWidth: 1,
    alignItems: 'stretch',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 10,
    width: '100%',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    height: '100%',
    paddingVertical: 4,
  },
  iconContainer: {
    marginBottom: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 32,
  },
  tabLabel: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 0,
  },
});

export default CustomTabBar;
