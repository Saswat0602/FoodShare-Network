import { completeAdminService } from '../services/completeAdminService';
import { TimePeriod } from '../types/admin';

interface TestResult {
  endpoint: string;
  method: string;
  success: boolean;
  error?: string;
  duration?: number;
  responseSize?: number;
}

export class AdminEndpointTester {
  private results: TestResult[] = [];
  private totalTests = 0;
  private passedTests = 0;

  // Test dashboard endpoints
  async testDashboardEndpoints(): Promise<TestResult[]> {
    const tests: Array<() => Promise<TestResult>> = [
      () => this.testEndpoint(
        'Dashboard Stats',
        'GET',
        () => completeAdminService.getDashboardStats()
      ),
      () => this.testEndpoint(
        'Advanced Dashboard',
        'GET',
        () => completeAdminService.getAdvancedDashboard({
          period: TimePeriod.LAST_30_DAYS,
          includeComparison: true
        })
      ),
      () => this.testEndpoint(
        'Stats Overview',
        'GET',
        () => completeAdminService.getStatsOverview()
      ),
      () => this.testEndpoint(
        'System Stats',
        'GET',
        () => completeAdminService.getSystemStats()
      )
    ];

    const results = await this.runTests(tests);
    console.log('📊 Dashboard Endpoints Test Results:', results);
    return results;
  }

  // Test analytics endpoints
  async testAnalyticsEndpoints(): Promise<TestResult[]> {
    const tests: Array<() => Promise<TestResult>> = [
      () => this.testEndpoint(
        'User Analytics',
        'GET',
        () => completeAdminService.getUserAnalytics('30d')
      ),
      () => this.testEndpoint(
        'Donation Analytics',
        'GET',
        () => completeAdminService.getDonationAnalytics('30d')
      ),
      () => this.testEndpoint(
        'Geographic Analytics',
        'GET',
        () => completeAdminService.getGeographicAnalytics()
      )
    ];

    const results = await this.runTests(tests);
    console.log('📈 Analytics Endpoints Test Results:', results);
    return results;
  }

  // Test user management endpoints
  async testUserManagementEndpoints(): Promise<TestResult[]> {
    const tests: Array<() => Promise<TestResult>> = [
      () => this.testEndpoint(
        'Get Users',
        'GET',
        () => completeAdminService.getUsers(1, 5)
      ),
      () => this.testEndpoint(
        'Get Deleted Users',
        'GET',
        () => completeAdminService.getDeletedUsers(1, 5)
      )
    ];

    const results = await this.runTests(tests);
    console.log('👥 User Management Endpoints Test Results:', results);
    return results;
  }

  // Test content management endpoints
  async testContentManagementEndpoints(): Promise<TestResult[]> {
    const tests: Array<() => Promise<TestResult>> = [
      () => this.testEndpoint(
        'Get Donations',
        'GET',
        () => completeAdminService.getDonations({ page: 1, limit: 5 })
      ),
      () => this.testEndpoint(
        'Get Claims',
        'GET',
        () => completeAdminService.getClaims({ page: 1, limit: 5 })
      ),
      () => this.testEndpoint(
        'Get Ratings',
        'GET',
        () => completeAdminService.getRatings({ page: 1, limit: 5 })
      )
    ];

    const results = await this.runTests(tests);
    console.log('📝 Content Management Endpoints Test Results:', results);
    return results;
  }

  // Test reports endpoints
  async testReportsEndpoints(): Promise<TestResult[]> {
    const tests: Array<() => Promise<TestResult>> = [
      () => this.testEndpoint(
        'Get Reports',
        'GET',
        () => completeAdminService.getReports(1, 5)
      )
    ];

    const results = await this.runTests(tests);
    console.log('📋 Reports Endpoints Test Results:', results);
    return results;
  }

  // Test all endpoints
  async testAllEndpoints(): Promise<{
    summary: {
      total: number;
      passed: number;
      failed: number;
      successRate: number;
    };
    results: TestResult[];
  }> {
    console.log('🚀 Starting comprehensive admin endpoint tests...');
    
    this.results = [];
    this.totalTests = 0;
    this.passedTests = 0;

    try {
      // Run all test suites
      const [
        dashboardResults,
        analyticsResults,
        userResults,
        contentResults,
        reportsResults
      ] = await Promise.all([
        this.testDashboardEndpoints(),
        this.testAnalyticsEndpoints(),
        this.testUserManagementEndpoints(),
        this.testContentManagementEndpoints(),
        this.testReportsEndpoints()
      ]);

      // Combine all results
      const allResults = [
        ...dashboardResults,
        ...analyticsResults,
        ...userResults,
        ...contentResults,
        ...reportsResults
      ];

      const summary = {
        total: allResults.length,
        passed: allResults.filter(r => r.success).length,
        failed: allResults.filter(r => !r.success).length,
        successRate: (allResults.filter(r => r.success).length / allResults.length) * 100
      };

      console.log('✅ Admin Endpoint Tests Completed!');
      console.log(`📊 Summary: ${summary.passed}/${summary.total} tests passed (${summary.successRate.toFixed(1)}%)`);

      if (summary.failed > 0) {
        console.log('❌ Failed tests:');
        allResults.filter(r => !r.success).forEach(result => {
          console.log(`  - ${result.endpoint} (${result.method}): ${result.error}`);
        });
      }

      return { summary, results: allResults };
    } catch (error) {
      console.error('💥 Test suite failed:', error);
      throw error;
    }
  }

  // Helper method to test individual endpoint
  private async testEndpoint(
    name: string,
    method: string,
    testFn: () => Promise<any>
  ): Promise<TestResult> {
    const startTime = Date.now();
    
    try {
      const response = await testFn();
      const duration = Date.now() - startTime;
      const responseSize = JSON.stringify(response).length;

      const result: TestResult = {
        endpoint: name,
        method,
        success: true,
        duration,
        responseSize
      };

      this.passedTests++;
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      
      const result: TestResult = {
        endpoint: name,
        method,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        duration
      };

      return result;
    } finally {
      this.totalTests++;
    }
  }

  // Helper to run multiple tests
  private async runTests(tests: Array<() => Promise<TestResult>>): Promise<TestResult[]> {
    const results = await Promise.allSettled(tests.map(test => test()));
    
    return results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        return {
          endpoint: `Test ${index + 1}`,
          method: 'UNKNOWN',
          success: false,
          error: result.reason?.message || 'Test execution failed'
        };
      }
    });
  }

  // Method to test specific endpoints with custom queries
  async testWithCustomData(testData: {
    userId?: string;
    donationId?: string;
    claimId?: string;
    ratingId?: string;
  }): Promise<TestResult[]> {
    const tests: Array<() => Promise<TestResult>> = [];

    // Add user-specific tests if userId provided
    if (testData.userId) {
      tests.push(
        () => this.testEndpoint(
          'Get User Details',
          'GET',
          () => completeAdminService.getUserDetails(testData.userId!)
        )
      );
    }

    return this.runTests(tests);
  }

  // Export test results
  exportResults(): string {
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        total: this.totalTests,
        passed: this.passedTests,
        failed: this.totalTests - this.passedTests,
        successRate: this.totalTests > 0 ? (this.passedTests / this.totalTests) * 100 : 0
      },
      results: this.results
    };

    return JSON.stringify(report, null, 2);
  }
}

// Singleton instance
export const adminEndpointTester = new AdminEndpointTester();

// Utility function to run quick test
export async function quickAdminTest(): Promise<void> {
  try {
    const tester = new AdminEndpointTester();
    const { summary } = await tester.testAllEndpoints();
    
    if (summary.successRate === 100) {
      console.log('🎉 All admin endpoints are working correctly!');
    } else {
      console.log(`⚠️ ${summary.failed} endpoint(s) failed. Check the console for details.`);
    }
  } catch (error) {
    console.error('❌ Admin endpoint test failed:', error);
  }
}

export default AdminEndpointTester;
