/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Store and providers
import { store, persistor } from './src/redux/store';
import { ThemeProvider } from './src/contexts/ThemeContext';

// Navigation
import RootNavigator from './src/navigation/RootNavigator';

// Global components
import { ErrorBoundary } from './src/components/common/ErrorBoundary';
import NetworkStatus from './src/components/common/NetworkStatus';

const App: React.FC = () => {
  console.log('🚀 App component rendering');
  
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <ThemeProvider>
            <SafeAreaProvider>
              <NavigationContainer>
                <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
                <NetworkStatus />
                <RootNavigator />
              </NavigationContainer>
            </SafeAreaProvider>
          </ThemeProvider>
        </PersistGate>
      </Provider>
    </ErrorBoundary>
  );
};

export default App;
