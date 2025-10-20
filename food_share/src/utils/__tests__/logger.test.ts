/**
 * Basic tests for logger utility
 */

import { logger } from '../logger';

// Mock console methods
const mockConsoleLog = jest.spyOn(console, 'log').mockImplementation();
const mockConsoleInfo = jest.spyOn(console, 'info').mockImplementation();
const mockConsoleWarn = jest.spyOn(console, 'warn').mockImplementation();
const mockConsoleError = jest.spyOn(console, 'error').mockImplementation();

describe('Logger', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    mockConsoleLog.mockRestore();
    mockConsoleInfo.mockRestore();
    mockConsoleWarn.mockRestore();
    mockConsoleError.mockRestore();
  });

  describe('debug', () => {
    it('should log debug messages in development', () => {
      logger.debug('Test debug message', { data: 'test' }, 'TestContext');
      
      expect(mockConsoleLog).toHaveBeenCalledWith(
        '🔍 [TestContext]',
        'Test debug message',
        { data: 'test' }
      );
    });
  });

  describe('info', () => {
    it('should log info messages', () => {
      logger.info('Test info message', { data: 'test' }, 'TestContext');
      
      expect(mockConsoleInfo).toHaveBeenCalledWith(
        'ℹ️ [TestContext]',
        'Test info message',
        { data: 'test' }
      );
    });
  });

  describe('warn', () => {
    it('should log warning messages', () => {
      logger.warn('Test warning message', { data: 'test' }, 'TestContext');
      
      expect(mockConsoleWarn).toHaveBeenCalledWith(
        '⚠️ [TestContext]',
        'Test warning message',
        { data: 'test' }
      );
    });
  });

  describe('error', () => {
    it('should log error messages', () => {
      const error = new Error('Test error');
      logger.error('Test error message', error, 'TestContext');
      
      expect(mockConsoleError).toHaveBeenCalledWith(
        '❌ [TestContext]',
        'Test error message',
        error
      );
    });
  });
});
