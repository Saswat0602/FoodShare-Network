declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token: string; id_token: string }) => void;
            error_callback?: (error: { error: string; error_description?: string }) => void;
          }) => {
            requestAccessToken: (request?: { prompt?: string }) => void;
          };
        };
      };
    };
  }
}

export {};
