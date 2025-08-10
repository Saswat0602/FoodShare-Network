declare module 'redux-logger' {
  import { Middleware, Action, AnyAction } from 'redux';
  
  interface LoggerOptions {
    level?: string;
    duration?: boolean;
    timestamp?: boolean;
    colors?: Record<string, string>;
    titleFormatter?: (action: Action) => string;
    collapsed?: boolean | ((action: Action, prevState: Record<string, unknown>, nextState: Record<string, unknown>) => boolean);
    predicate?: (action: Action, state: Record<string, unknown>) => boolean;
    diff?: boolean;
    diffPredicate?: (action: Action, state: Record<string, unknown>) => boolean;
    transformer?: (state: Record<string, unknown>) => Record<string, unknown>;
    actionTransformer?: (action: Action) => Action;
    errorTransformer?: (error: Error) => Error;
    colors?: {
      title?: (action: Action) => string;
      prevState?: (prevState: Record<string, unknown>) => string;
      action?: (action: Action) => string;
      nextState?: (nextState: Record<string, unknown>) => string;
      error?: (error: Error, prevState: Record<string, unknown>) => string;
    };
  }
  
  function createLogger(options?: LoggerOptions): Middleware;
  
  export { createLogger };
  export default createLogger;
}
