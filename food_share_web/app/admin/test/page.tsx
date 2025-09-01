'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, CheckCircle, XCircle, RefreshCw, Download, Clock, BarChart3 } from 'lucide-react';
import { AdminEndpointTester, quickAdminTest } from '../../../utils/adminEndpointTester';

interface TestResult {
  endpoint: string;
  method: string;
  success: boolean;
  error?: string;
  duration?: number;
  responseSize?: number;
}

const AdminTestPage: React.FC = () => {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<TestResult[]>([]);
  const [summary, setSummary] = useState<{
    total: number;
    passed: number;
    failed: number;
    successRate: number;
  } | null>(null);

  const runAllTests = async () => {
    setTesting(true);
    setResults([]);
    setSummary(null);

    try {
      const tester = new AdminEndpointTester();
      const { summary: testSummary, results: testResults } = await tester.testAllEndpoints();
      
      setResults(testResults);
      setSummary(testSummary);
    } catch (error) {
      console.error('Test execution failed:', error);
    } finally {
      setTesting(false);
    }
  };

  const runQuickTest = async () => {
    setTesting(true);
    try {
      await quickAdminTest();
    } finally {
      setTesting(false);
    }
  };

  const exportResults = () => {
    if (!results.length) return;
    
    const tester = new AdminEndpointTester();
    const reportData = tester.exportResults();
    const blob = new Blob([reportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `admin-test-results-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStatusIcon = (success: boolean) => {
    return success ? (
      <CheckCircle className="w-5 h-5 text-green-600" />
    ) : (
      <XCircle className="w-5 h-5 text-red-600" />
    );
  };

  const getStatusColor = (success: boolean) => {
    return success ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Endpoint Testing</h1>
          <p className="text-gray-600 mt-1">
            Test all admin endpoints to ensure proper server integration
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={runQuickTest}
            disabled={testing}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {testing ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            Quick Test
          </button>
          
          <button
            onClick={runAllTests}
            disabled={testing}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {testing ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            Run All Tests
          </button>
          
          {results.length > 0 && (
            <button
              onClick={exportResults}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export Results
            </button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Play className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{summary.total}</div>
                <div className="text-sm text-gray-600">Total Tests</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">{summary.passed}</div>
                <div className="text-sm text-gray-600">Passed</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">{summary.failed}</div>
                <div className="text-sm text-gray-600">Failed</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${
                summary.successRate === 100 ? 'bg-green-100' : 
                summary.successRate >= 80 ? 'bg-yellow-100' : 'bg-red-100'
              }`}>
                <BarChart3 className={`w-6 h-6 ${
                  summary.successRate === 100 ? 'text-green-600' : 
                  summary.successRate >= 80 ? 'text-yellow-600' : 'text-red-600'
                }`} />
              </div>
              <div>
                <div className={`text-2xl font-bold ${
                  summary.successRate === 100 ? 'text-green-600' : 
                  summary.successRate >= 80 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {summary.successRate.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-600">Success Rate</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Test Results */}
      {results.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Test Results</h2>
          </div>
          
          <div className="divide-y divide-gray-200">
            {results.map((result, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    {getStatusIcon(result.success)}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-medium text-gray-900">{result.endpoint}</h3>
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded">
                          {result.method}
                        </span>
                      </div>
                      
                      {result.error && (
                        <p className="text-sm text-red-600 mb-2">{result.error}</p>
                      )}
                      
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        {result.duration && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {result.duration}ms
                          </div>
                        )}
                        {result.responseSize && (
                          <div>
                            Response: {(result.responseSize / 1024).toFixed(1)}KB
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className={`text-sm font-medium ${getStatusColor(result.success)}`}>
                    {result.success ? 'PASS' : 'FAIL'}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Testing State */}
      {testing && results.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Running Tests...</h3>
          <p className="text-gray-600">Testing all admin endpoints for server integration</p>
        </div>
      )}

      {/* Empty State */}
      {!testing && results.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <Play className="w-8 h-8 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to Test</h3>
          <p className="text-gray-600 mb-4">
            Run tests to verify all admin endpoints are working correctly
          </p>
          <button
            onClick={runAllTests}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors mx-auto"
          >
            <Play className="w-4 h-4" />
            Start Testing
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminTestPage;
