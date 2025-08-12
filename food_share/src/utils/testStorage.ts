import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Test AsyncStorage functionality
 */
export const testAsyncStorage = async () => {
  console.log('🧪 Testing AsyncStorage...');
  
  try {
    // Test basic storage
    const testKey = 'test_storage_key';
    const testValue = 'test_storage_value';
    
    // Write test data
    await AsyncStorage.setItem(testKey, testValue);
    console.log('✅ Test data written to AsyncStorage');
    
    // Read test data
    const retrievedValue = await AsyncStorage.getItem(testKey);
    console.log('✅ Test data retrieved from AsyncStorage:', retrievedValue);
    
    // Verify data
    if (retrievedValue === testValue) {
      console.log('✅ AsyncStorage test passed!');
    } else {
      console.log('❌ AsyncStorage test failed!');
    }
    
    // Clean up
    await AsyncStorage.removeItem(testKey);
    console.log('✅ Test data cleaned up');
    
    return true;
  } catch (error) {
    console.error('❌ AsyncStorage test failed:', error);
    return false;
  }
};

/**
 * List all keys in AsyncStorage
 */
export const listAsyncStorageKeys = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    console.log('📋 All AsyncStorage keys:', keys);
    
    // Get all values
    const keyValuePairs = await AsyncStorage.multiGet(keys);
    console.log('📋 All AsyncStorage key-value pairs:');
    keyValuePairs.forEach(([key, value]) => {
      if (key.includes('token') || key.includes('auth')) {
        console.log(`  ${key}: ${value ? '[REDACTED]' : 'null'}`);
      } else {
        console.log(`  ${key}: ${value ? value.substring(0, 100) + '...' : 'null'}`);
      }
    });
    
    return keys;
  } catch (error) {
    console.error('❌ Error listing AsyncStorage keys:', error);
    return [];
  }
};

/**
 * Clear all AsyncStorage data
 */
export const clearAllAsyncStorage = async () => {
  try {
    await AsyncStorage.clear();
    console.log('✅ All AsyncStorage data cleared');
  } catch (error) {
    console.error('❌ Error clearing AsyncStorage:', error);
  }
};
