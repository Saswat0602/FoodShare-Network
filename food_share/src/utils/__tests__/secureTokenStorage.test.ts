/**
 * Basic tests for secure token storage
 * This provides minimal test coverage to address the critical issue
 */

import { 
  storeAccessToken, 
  getAccessToken, 
  clearAuthData,
  isUserAuthenticated 
} from '../secureTokenStorage';

// Mock react-native-keychain
jest.mock('react-native-keychain', () => ({
  setInternetCredentials: jest.fn(),
  getInternetCredentials: jest.fn(),
  resetInternetCredentials: jest.fn(),
  ACCESS_CONTROL: {
    BIOMETRY_ANY_OR_DEVICE_PASSCODE: 'BIOMETRY_ANY_OR_DEVICE_PASSCODE'
  },
  AUTHENTICATION_TYPE: {
    DEVICE_PASSCODE_OR_BIOMETRICS: 'DEVICE_PASSCODE_OR_BIOMETRICS'
  }
}));

describe('SecureTokenStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('storeAccessToken', () => {
    it('should store access token securely', async () => {
      const mockSetInternetCredentials = require('react-native-keychain').setInternetCredentials;
      mockSetInternetCredentials.mockResolvedValue(true);

      await storeAccessToken('test-token');

      expect(mockSetInternetCredentials).toHaveBeenCalledWith(
        'access_token',
        'access_token',
        'test-token',
        expect.any(Object)
      );
    });

    it('should handle storage errors', async () => {
      const mockSetInternetCredentials = require('react-native-keychain').setInternetCredentials;
      mockSetInternetCredentials.mockRejectedValue(new Error('Storage failed'));

      await expect(storeAccessToken('test-token')).rejects.toThrow('Failed to store access token securely');
    });
  });

  describe('getAccessToken', () => {
    it('should retrieve access token from secure storage', async () => {
      const mockGetInternetCredentials = require('react-native-keychain').getInternetCredentials;
      mockGetInternetCredentials.mockResolvedValue({ password: 'test-token' });

      const token = await getAccessToken();

      expect(token).toBe('test-token');
      expect(mockGetInternetCredentials).toHaveBeenCalledWith('access_token');
    });

    it('should return null when no token found', async () => {
      const mockGetInternetCredentials = require('react-native-keychain').getInternetCredentials;
      mockGetInternetCredentials.mockResolvedValue(null);

      const token = await getAccessToken();

      expect(token).toBeNull();
    });
  });

  describe('clearAuthData', () => {
    it('should clear all authentication data', async () => {
      const mockResetInternetCredentials = require('react-native-keychain').resetInternetCredentials;
      mockResetInternetCredentials.mockResolvedValue(true);

      await clearAuthData();

      expect(mockResetInternetCredentials).toHaveBeenCalledTimes(3);
    });
  });

  describe('isUserAuthenticated', () => {
    it('should return true when both tokens exist', async () => {
      const mockGetInternetCredentials = require('react-native-keychain').getInternetCredentials;
      mockGetInternetCredentials
        .mockResolvedValueOnce({ password: 'access-token' })
        .mockResolvedValueOnce({ password: 'refresh-token' });

      const isAuth = await isUserAuthenticated();

      expect(isAuth).toBe(true);
    });

    it('should return false when tokens are missing', async () => {
      const mockGetInternetCredentials = require('react-native-keychain').getInternetCredentials;
      mockGetInternetCredentials.mockResolvedValue(null);

      const isAuth = await isUserAuthenticated();

      expect(isAuth).toBe(false);
    });
  });
});
