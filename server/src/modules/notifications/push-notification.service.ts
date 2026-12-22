import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';

@Injectable()
export class PushNotificationService implements OnModuleInit {
  private firebaseApp?: admin.app.App;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    // Initialize Firebase Admin SDK only if configuration is available
    const projectId = this.configService.get('FIREBASE_PROJECT_ID');
    const privateKey = this.configService.get('FIREBASE_PRIVATE_KEY');
    const clientEmail = this.configService.get('FIREBASE_CLIENT_EMAIL');

    if (!projectId || !privateKey || !clientEmail) {
      console.warn(
        'Firebase configuration missing. Push notifications will be disabled.',
      );
      return;
    }

    if (!admin.apps.length) {
      try {
        this.firebaseApp = admin.initializeApp({
          credential: admin.credential.cert({
            projectId,
            privateKey: privateKey.replace(/\\n/g, '\n'),
            clientEmail,
          }),
        });
      } catch (error) {
        console.error('Failed to initialize Firebase:', error);
        console.warn('Push notifications will be disabled.');
      }
    } else {
      this.firebaseApp = admin.app();
    }
  }

  async sendToToken(
    token: string,
    message: {
      title: string;
      body: string;
      data?: Record<string, string>;
      imageUrl?: string;
    },
  ) {
    if (!this.firebaseApp) {
      console.warn('Firebase not initialized. Push notification skipped.');
      return null;
    }

    try {
      const result = await this.firebaseApp.messaging().send({
        token,
        notification: {
          title: message.title,
          body: message.body,
          imageUrl: message.imageUrl,
        },
        data: message.data,
        android: {
          priority: 'high',
          notification: {
            channelId: 'foodshare_channel',
            priority: 'high',
            defaultSound: true,
            defaultVibrateTimings: true,
          },
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
              badge: 1,
            },
          },
        },
      });

      return result;
    } catch (error) {
      console.error('Push notification failed:', error);
      throw error;
    }
  }

  async sendToTokens(
    tokens: string[],
    message: {
      title: string;
      body: string;
      data?: Record<string, string>;
      imageUrl?: string;
    },
  ) {
    if (!this.firebaseApp) {
      console.warn('Firebase not initialized. Push notification skipped.');
      return null;
    }

    try {
      // Send to multiple tokens using sendEachForMulticast
      const result = await this.firebaseApp.messaging().sendEachForMulticast({
        tokens,
        notification: {
          title: message.title,
          body: message.body,
          imageUrl: message.imageUrl,
        },
        data: message.data,
        android: {
          priority: 'high',
          notification: {
            channelId: 'foodshare_channel',
            priority: 'high',
            defaultSound: true,
            defaultVibrateTimings: true,
          },
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
              badge: 1,
            },
          },
        },
      });

      return result;
    } catch (error) {
      console.error('Multicast push notification failed:', error);
      throw error;
    }
  }

  async sendToTopic(
    topic: string,
    message: {
      title: string;
      body: string;
      data?: Record<string, string>;
      imageUrl?: string;
    },
  ) {
    try {
      if (!this.firebaseApp) {
        throw new Error('Firebase not initialized');
      }
      const result = await this.firebaseApp.messaging().send({
        topic,
        notification: {
          title: message.title,
          body: message.body,
          imageUrl: message.imageUrl,
        },
        data: message.data,
        android: {
          priority: 'high',
          notification: {
            channelId: 'foodshare_channel',
            priority: 'high',
            defaultSound: true,
            defaultVibrateTimings: true,
          },
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
              badge: 1,
            },
          },
        },
      });

      return result;
    } catch (error) {
      console.error('Topic push notification failed:', error);
      throw error;
    }
  }

  async subscribeToTopic(tokens: string[], topic: string) {
    try {
      if (!this.firebaseApp) {
        throw new Error('Firebase not initialized');
      }
      const result = await this.firebaseApp
        .messaging()
        .subscribeToTopic(tokens, topic);
      return result;
    } catch (error) {
      console.error('Topic subscription failed:', error);
      throw error;
    }
  }

  async unsubscribeFromTopic(tokens: string[], topic: string) {
    try {
      if (!this.firebaseApp) {
        throw new Error('Firebase not initialized');
      }
      const result = await this.firebaseApp
        .messaging()
        .unsubscribeFromTopic(tokens, topic);
      return result;
    } catch (error) {
      console.error('Topic unsubscription failed:', error);
      throw error;
    }
  }
}
