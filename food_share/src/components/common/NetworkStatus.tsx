import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { lightColors } from '../../styles/colors';

interface NetworkStatusProps {
  showOfflineBanner?: boolean;
}

const NetworkStatus: React.FC<NetworkStatusProps> = ({ showOfflineBanner = true }) => {
  const [isConnected, setIsConnected] = useState(true);
  const [bannerOpacity] = useState(new Animated.Value(0));

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const connected = state.isConnected && state.isInternetReachable;
      setIsConnected(connected || false);

      if (!connected && showOfflineBanner) {
        // Show offline banner
        Animated.timing(bannerOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      } else if (connected && showOfflineBanner) {
        // Hide offline banner
        Animated.timing(bannerOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }
    });

    return () => unsubscribe();
  }, [bannerOpacity, showOfflineBanner]);

  if (!showOfflineBanner || isConnected) {
    return null;
  }

  return (
    <Animated.View style={[styles.container, { opacity: bannerOpacity }]}>
      <View style={styles.banner}>
        <Text style={styles.text}>No Internet Connection</Text>
        <Text style={styles.subtext}>Some features may be unavailable</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  banner: {
    backgroundColor: lightColors.error,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  subtext: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.8,
    marginTop: 2,
  },
});

export default NetworkStatus; 