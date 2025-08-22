import React, { useCallback, useMemo, useRef, useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions, TouchableOpacity, Text, Animated, StatusBar } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import MatchesTab from './MatchesTab';
import PreferencesTab from './PreferencesTab';
import AlertsTab from './AlertsTab';
import InsightsTab from './InsightsTab';

const Tab = createMaterialTopTabNavigator();
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TAB_WIDTH = SCREEN_WIDTH / 4; // 4 tabs

const SmartMatchingScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const indicatorPosition = useRef(new Animated.Value(0)).current;
  const [currentIndex, setCurrentIndex] = useState(0);

  const CustomTabBar = useCallback(({ state, descriptors, navigation, position }: any) => {
    useEffect(() => {
      setCurrentIndex(state.index);
      
      if (position) {
        const listener = position.addListener(({ value }: { value: number }) => {
          indicatorPosition.setValue(value * TAB_WIDTH);
        });
        
        indicatorPosition.setValue(state.index * TAB_WIDTH);
        
        return () => position.removeListener(listener);
      } else {
        indicatorPosition.setValue(state.index * TAB_WIDTH);
      }
    }, [state.index, position]);

    return (
      <View style={[styles.tabBarContainer, { backgroundColor: theme.colors.surface }]}>
        <Animated.View 
          style={[
            styles.indicator, 
            {
              transform: [{ translateX: indicatorPosition }],
              backgroundColor: theme.colors.primary,
            }
          ]} 
        />
        
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          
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
              style={styles.tabButton}
              onPress={onPress}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
            >
              <Text 
                style={[
                  styles.tabLabel,
                  {
                    color: isFocused ? theme.colors.primary : theme.colors.textSecondary,
                    fontWeight: isFocused ? '600' : '500',
                  }
                ]}
              >
                {options.tabBarLabel || route.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }, [indicatorPosition, theme]);

  const screenOptions = useMemo(() => ({
    swipeEnabled: true,
    animationEnabled: true,
    lazy: false,
    lazyPreloadDistance: 1,
    optimizationsEnabled: true,
    swipeVelocityThreshold: 400,
    swipeDistanceThreshold: 80,
  }), []);

  const MatchesTabComponent = useCallback(() => (
    <MatchesTab />
  ), []);

  const PreferencesTabComponent = useCallback(() => (
    <PreferencesTab />
  ), []);

  const AlertsTabComponent = useCallback(() => (
    <AlertsTab />
  ), []);

  const InsightsTabComponent = useCallback(() => (
    <InsightsTab />
  ), []);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
          Smart Matching
        </Text>
        <Text style={[styles.headerSubtitle, { color: theme.colors.textSecondary }]}>
          Find the perfect food matches
        </Text>
      </View>

      {/* Custom Tab Navigator */}
      <View style={styles.tabContainer}>
        <Tab.Navigator
          initialRouteName="Matches"
          screenOptions={screenOptions}
          backBehavior="none"
          tabBar={(props) => <CustomTabBar {...props} />}
        >
          <Tab.Screen
            name="Matches"
            component={MatchesTabComponent}
            options={{ 
              tabBarLabel: 'Matches',
              tabBarAccessibilityLabel: 'Matches Tab',
            }}
          />

          <Tab.Screen
            name="Preferences"
            component={PreferencesTabComponent}
            options={{ 
              tabBarLabel: 'Preferences',
              tabBarAccessibilityLabel: 'Preferences Tab',
            }}
          />

          <Tab.Screen
            name="Alerts"
            component={AlertsTabComponent}
            options={{ 
              tabBarLabel: 'Alerts',
              tabBarAccessibilityLabel: 'Alerts Tab',
            }}
          />

          <Tab.Screen
            name="Insights"
            component={InsightsTabComponent}
            options={{ 
              tabBarLabel: 'Insights',
              tabBarAccessibilityLabel: 'Insights Tab',
            }}
          />
        </Tab.Navigator>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 16,
    marginBottom: 16,
  },
  tabContainer: {
    flex: 1,
  },
  tabBarContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    elevation: 0,
    shadowOpacity: 0,
    height: 48,
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    bottom: 0,
    height: 2,
    width: TAB_WIDTH,
    borderRadius: 1,
  },
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  tabLabel: {
    fontSize: 13,
    textAlign: 'center',
  },
});

export default React.memo(SmartMatchingScreen); 