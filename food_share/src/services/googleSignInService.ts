import { GoogleSignin, statusCodes, User } from '@react-native-google-signin/google-signin';
import { GOOGLE_CONFIG } from '../config';
import { logger } from '../utils/logger';

export interface GoogleUserInfo {
  id: string;
  email: string;
  givenName: string;
  familyName: string;
  photo?: string;
  idToken: string;
  accessToken?: string;
}

class GoogleSignInService {
  private configured = false;

  constructor() {
    this.configure();
  }

  private configure() {
    try {
      GoogleSignin.configure({
        webClientId: GOOGLE_CONFIG.WEB_CLIENT_ID,
        iosClientId: GOOGLE_CONFIG.IOS_CLIENT_ID,
        scopes: GOOGLE_CONFIG.SCOPES,
        offlineAccess: GOOGLE_CONFIG.OFFLINE_ACCESS,
        hostedDomain: '', // specify a hosted domain if needed
        forceCodeForRefreshToken: true,
        accountName: '', // specifies an account name on the device to use
      });
      this.configured = true;
      logger.debug('✅ Google Sign-In configured successfully');
    } catch (error) {
      logger.error('❌ Google Sign-In configuration failed:', error);
    }
  }

  async signIn(): Promise<GoogleUserInfo> {
    try {
      if (!this.configured) {
        throw new Error('Google Sign-In not configured');
      }

      // Check if Google Play Services are available (Android only)
      await GoogleSignin.hasPlayServices();

      // Sign in
      const signInResponse = await GoogleSignin.signIn();

      if (signInResponse.type !== 'success') {
        throw new Error('Google Sign-In was cancelled or failed');
      }

      const userInfo = signInResponse.data;

      if (!userInfo.idToken) {
        throw new Error('Failed to get ID token from Google');
      }

      // Extract user information
      const googleUser: GoogleUserInfo = {
        id: userInfo.user.id,
        email: userInfo.user.email,
        givenName: userInfo.user.givenName || '',
        familyName: userInfo.user.familyName || '',
        photo: userInfo.user.photo || undefined,
        idToken: userInfo.idToken,
        accessToken: userInfo.serverAuthCode || undefined,
      };

      logger.debug('✅ Google Sign-In successful:', {
        email: googleUser.email,
        name: `${googleUser.givenName} ${googleUser.familyName}`,
      });

      return googleUser;
    } catch (error: any) {
      logger.error('❌ Google Sign-In error:', error);
      
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        throw new Error('Google Sign-In was cancelled');
      } else if (error.code === statusCodes.IN_PROGRESS) {
        throw new Error('Google Sign-In is already in progress');
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new Error('Google Play Services not available');
      } else {
        throw new Error(`Google Sign-In failed: ${error.message || 'Unknown error'}`);
      }
    }
  }

  async signOut(): Promise<void> {
    try {
      await GoogleSignin.signOut();
      logger.debug('✅ Google Sign-Out successful');
    } catch (error) {
      logger.error('❌ Google Sign-Out error:', error);
      throw new Error('Failed to sign out from Google');
    }
  }

  async revokeAccess(): Promise<void> {
    try {
      await GoogleSignin.revokeAccess();
      logger.debug('✅ Google access revoked');
    } catch (error) {
      logger.error('❌ Google revoke access error:', error);
      throw new Error('Failed to revoke Google access');
    }
  }

  async isSignedIn(): Promise<boolean> {
    try {
      const currentUser = GoogleSignin.getCurrentUser();
      return currentUser !== null;
    } catch (error) {
      logger.error('❌ Error checking Google Sign-In status:', error);
      return false;
    }
  }

  async getCurrentUser(): Promise<GoogleUserInfo | null> {
    try {
      const userInfo = GoogleSignin.getCurrentUser();
      if (!userInfo || !userInfo.idToken) {
        return null;
      }

      return {
        id: userInfo.user.id,
        email: userInfo.user.email,
        givenName: userInfo.user.givenName || '',
        familyName: userInfo.user.familyName || '',
        photo: userInfo.user.photo || undefined,
        idToken: userInfo.idToken,
        accessToken: userInfo.serverAuthCode || undefined,
      };
    } catch (error) {
      logger.error('❌ Error getting current Google user:', error);
      return null;
    }
  }

  async getTokens(): Promise<{ idToken: string; accessToken?: string } | null> {
    try {
      const tokens = await GoogleSignin.getTokens();
      return {
        idToken: tokens.idToken,
        accessToken: tokens.accessToken,
      };
    } catch (error) {
      logger.error('❌ Error getting Google tokens:', error);
      return null;
    }
  }
}

// Export singleton instance
export const googleSignInService = new GoogleSignInService();
export default googleSignInService;