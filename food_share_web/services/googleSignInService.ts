// Google configuration - in a real app, this would come from environment variables
const GOOGLE_CONFIG = {
  WEB_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || 'your-google-client-id',
  SCOPES: ['openid', 'profile', 'email'],
};

export interface GoogleUserInfo {
  id: string;
  email: string;
  givenName: string;
  familyName: string;
  photo?: string;
  idToken: string;
  accessToken?: string;
}

// Google OAuth2 client type
interface GoogleOAuth2Client {
  requestAccessToken: (request: { prompt?: string }) => void;
}

class GoogleSignInService {
  private configured = false;
  private googleAuth: GoogleOAuth2Client | null = null;

  constructor() {
    this.configure();
  }

  private configure() {
    try {
      // Load Google Identity Services script
      if (typeof window !== 'undefined' && !window.google) {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => {
          this.initializeGoogleAuth();
        };
        document.head.appendChild(script);
      } else if (window.google) {
        this.initializeGoogleAuth();
      }
    } catch (error) {
      console.error('❌ Google Sign-In configuration failed:', error);
    }
  }

  private initializeGoogleAuth() {
    try {
      const client = window.google?.accounts?.oauth2?.initTokenClient({
        client_id: GOOGLE_CONFIG.WEB_CLIENT_ID,
        scope: GOOGLE_CONFIG.SCOPES.join(' '),
        callback: (response: { access_token: string; id_token: string }) => {
          console.log('Google OAuth callback:', response);
        },
      });
      
      if (client) {
        this.googleAuth = client;
        this.configured = true;
        console.log('✅ Google Sign-In configured successfully');
      } else {
        console.error('❌ Google Sign-In client initialization failed');
      }
    } catch (error) {
      console.error('❌ Google Sign-In initialization failed:', error);
    }
  }

  async signIn(): Promise<GoogleUserInfo> {
    return new Promise((resolve, reject) => {
      try {
        if (!this.configured || !this.googleAuth) {
          reject(new Error('Google Sign-In not configured'));
          return;
        }

        // For web, we'll use a simplified approach
        // In a real implementation, you'd use Google Identity Services
        reject(new Error('Google Sign-In not implemented for web yet'));
      } catch (error: unknown) {
        console.error('❌ Google Sign-In error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        reject(new Error(`Google Sign-In failed: ${errorMessage}`));
      }
    });
  }

  async signOut(): Promise<void> {
    try {
      // For web, clear any stored tokens
      localStorage.removeItem('google_access_token');
      localStorage.removeItem('google_id_token');
      console.log('✅ Google Sign-Out successful');
    } catch (error) {
      console.error('❌ Google Sign-Out error:', error);
      throw new Error('Failed to sign out from Google');
    }
  }

  async revokeAccess(): Promise<void> {
    try {
      // For web, clear stored tokens
      localStorage.removeItem('google_access_token');
      localStorage.removeItem('google_id_token');
      console.log('✅ Google access revoked');
    } catch (error) {
      console.error('❌ Google revoke access error:', error);
      throw new Error('Failed to revoke Google access');
    }
  }

  async isSignedIn(): Promise<boolean> {
    try {
      const idToken = localStorage.getItem('google_id_token');
      return !!idToken;
    } catch (error) {
      console.error('❌ Error checking Google Sign-In status:', error);
      return false;
    }
  }

  async getCurrentUser(): Promise<GoogleUserInfo | null> {
    try {
      const idToken = localStorage.getItem('google_id_token');
      if (!idToken) {
        return null;
      }

      // In a real implementation, you'd decode the JWT token
      // For now, return null
      return null;
    } catch (error) {
      console.error('❌ Error getting current Google user:', error);
      return null;
    }
  }

  async getTokens(): Promise<{ idToken: string; accessToken?: string } | null> {
    try {
      const idToken = localStorage.getItem('google_id_token');
      const accessToken = localStorage.getItem('google_access_token');
      
      if (!idToken) {
        return null;
      }

      return {
        idToken,
        accessToken: accessToken || undefined,
      };
    } catch (error) {
      console.error('❌ Error getting Google tokens:', error);
      return null;
    }
  }
}

// Export singleton instance
export const googleSignInService = new GoogleSignInService();
export default googleSignInService;