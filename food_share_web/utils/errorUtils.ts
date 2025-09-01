// Utility function to safely extract error messages from unknown error types
export const getErrorMessage = (err: unknown, defaultMessage: string): string => {
  // Check if it's an axios error response
  if (err && typeof err === 'object' && 'response' in err) {
    const response = (err as { response?: unknown }).response;
    if (response && typeof response === 'object' && 'data' in response) {
      const data = (response as { data?: unknown }).data;
      if (data && typeof data === 'object' && 'message' in data) {
        return (data as { message: string }).message;
      }
    }
  }
  
  // Check if it's a standard Error object
  if (err instanceof Error) {
    return err.message;
  }
  
  // Check if it's a string
  if (typeof err === 'string') {
    return err;
  }
  
  // Fallback to default message
  return defaultMessage;
};

// Type guard to check if error has response property
export const hasErrorResponse = (err: unknown): err is { response: { data?: { message?: string } } } => {
  return err !== null && 
         typeof err === 'object' && 
         'response' in err && 
         err.response !== null &&
         typeof err.response === 'object';
};
