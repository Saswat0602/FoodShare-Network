declare module 'redux-logger' {
  import { Middleware } from 'redux';
  
  interface LoggerOptions {
    level?: string;
    duration?: boolean;
    timestamp?: boolean;
    colors?: any;
    titleFormatter?: (action: any) => string;
    collapsed?: boolean | ((action: any, prevState: any, nextState: any) => boolean);
    predicate?: (action: any, state: any) => boolean;
    diff?: boolean;
    diffPredicate?: (action: any, state: any) => boolean;
    transformer?: (state: any) => any;
    actionTransformer?: (action: any) => any;
    errorTransformer?: (error: any) => any;
    colors?: {
      title?: (action: any) => string;
      prevState?: (prevState: any) => string;
      action?: (action: any) => string;
      nextState?: (nextState: any) => string;
      error?: (error: any, prevState: any) => string;
    };
  }
  
  function createLogger(options?: LoggerOptions): Middleware;
  
  export { createLogger };
  export default createLogger;
}
