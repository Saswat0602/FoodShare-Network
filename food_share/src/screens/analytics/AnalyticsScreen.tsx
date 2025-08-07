import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  RefreshControl
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useRealTimeData } from '../../hooks/useRealTimeData';
import AnalyticsDashboard from '../../components/analytics/AnalyticsDashboard';
import Icon from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';

const AnalyticsScreen: React.FC<any> = ({ navigation }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { 
    analytics, 
    impactStats,
    loading, 
    error, 
    refreshData 
  } = useRealTimeData();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString()}`;
  };

  const formatWeight = (kg: number) => {
    if (kg >= 1000) {
      return `${(kg / 1000).toFixed(1)} tons`;
    }
    return `${kg.toFixed(1)} kg`;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={24} color={theme.colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
            Analytics & Impact
          </Text>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={refreshData}
            disabled={loading}
          >
            <Icon name="refresh" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Error Display */}
      {error && (
        <View style={[styles.errorContainer, { backgroundColor: theme.colors.error + '10' }]}>
          <Icon name="exclamation-triangle" size={16} color={theme.colors.error} />
          <Text style={[styles.errorText, { color: theme.colors.error }]}>
            {error}
          </Text>
        </View>
      )}

      {/* Main Content */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refreshData}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Analytics Dashboard */}
        <AnalyticsDashboard analytics={analytics} />

        {/* Impact Stats Timeline */}
        {impactStats.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="calendar" size={20} color={theme.colors.primary} />
              <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
                Recent Impact (Last 30 Days)
              </Text>
            </View>
            
            <View style={styles.timelineContainer}>
              {impactStats.slice(0, 7).map((stat, index) => (
                <View key={stat.id} style={[styles.timelineItem, { backgroundColor: theme.colors.surface }]}>
                  <View style={styles.timelineHeader}>
                    <Text style={[styles.timelineDate, { color: theme.colors.textPrimary }]}>
                      {formatDate(stat.date)}
                    </Text>
                    <View style={[styles.timelineDot, { backgroundColor: theme.colors.primary }]} />
                  </View>
                  
                  <View style={styles.timelineStats}>
                    <View style={styles.timelineStat}>
                      <Icon name="gift" size={16} color="#4CAF50" />
                      <Text style={[styles.timelineValue, { color: theme.colors.textPrimary }]}>
                        {stat.donationsMade}
                      </Text>
                      <Text style={[styles.timelineLabel, { color: theme.colors.textSecondary }]}>
                        Donations
                      </Text>
                    </View>
                    <View style={styles.timelineStat}>
                      <Icon name="check-circle" size={16} color="#2196F3" />
                      <Text style={[styles.timelineValue, { color: theme.colors.textPrimary }]}>
                        {stat.claimsMade}
                      </Text>
                      <Text style={[styles.timelineLabel, { color: theme.colors.textSecondary }]}>
                        Claims
                      </Text>
                    </View>
                    <View style={styles.timelineStat}>
                      <Icon name="leaf" size={16} color="#8BC34A" />
                      <Text style={[styles.timelineValue, { color: theme.colors.textPrimary }]}>
                        {formatWeight(stat.carbonSaved)}
                      </Text>
                      <Text style={[styles.timelineLabel, { color: theme.colors.textSecondary }]}>
                        Carbon Saved
                      </Text>
                    </View>
                    <View style={styles.timelineStat}>
                      <Icon name="users" size={16} color="#FF9800" />
                      <Text style={[styles.timelineValue, { color: theme.colors.textPrimary }]}>
                        {stat.peopleHelped}
                      </Text>
                      <Text style={[styles.timelineLabel, { color: theme.colors.textSecondary }]}>
                        People Helped
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Insights Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="lightbulb-o" size={20} color={theme.colors.primary} />
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Insights & Recommendations
            </Text>
          </View>
          
          <View style={[styles.insightsCard, { backgroundColor: theme.colors.surface }]}>
            {analytics ? (
              <>
                <View style={styles.insightItem}>
                  <Icon name="trending-up" size={20} color="#4CAF50" />
                  <View style={styles.insightContent}>
                    <Text style={[styles.insightTitle, { color: theme.colors.textPrimary }]}>
                      Great Progress!
                    </Text>
                    <Text style={[styles.insightDescription, { color: theme.colors.textSecondary }]}>
                      You've helped {analytics.totalPeopleHelped} people and saved {formatWeight(analytics.totalCarbonSaved)} of CO2.
                    </Text>
                  </View>
                </View>
                
                <View style={styles.insightItem}>
                  <Icon name="star" size={20} color="#FFD700" />
                  <View style={styles.insightContent}>
                    <Text style={[styles.insightTitle, { color: theme.colors.textPrimary }]}>
                      High Impact Score
                    </Text>
                    <Text style={[styles.insightDescription, { color: theme.colors.textSecondary }]}>
                      Your impact score of {analytics.impactScore.toFixed(1)} shows excellent community contribution.
                    </Text>
                  </View>
                </View>
                
                <View style={styles.insightItem}>
                  <Icon name="fire" size={20} color="#FF5722" />
                  <View style={styles.insightContent}>
                    <Text style={[styles.insightTitle, { color: theme.colors.textPrimary }]}>
                      Streak Achievement
                    </Text>
                    <Text style={[styles.insightDescription, { color: theme.colors.textSecondary }]}>
                      You're on a {analytics.currentDonationStreak}-day donation streak! Keep it up!
                    </Text>
                  </View>
                </View>
              </>
            ) : (
              <View style={styles.insightItem}>
                <Icon name="info-circle" size={20} color={theme.colors.primary} />
                <View style={styles.insightContent}>
                  <Text style={[styles.insightTitle, { color: theme.colors.textPrimary }]}>
                    Start Your Journey
                  </Text>
                  <Text style={[styles.insightDescription, { color: theme.colors.textSecondary }]}>
                    Begin donating and claiming to see your impact analytics and insights.
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Action Items */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="rocket" size={20} color={theme.colors.primary} />
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Next Steps
            </Text>
          </View>
          
          <View style={styles.actionsContainer}>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
              onPress={() => navigation.navigate('CreateDonation')}
            >
              <Icon name="gift" size={20} color="#fff" />
              <Text style={[styles.actionButtonText, { color: '#fff' }]}>
                Create Donation
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: theme.colors.surface }]}
              onPress={() => navigation.navigate('DonationsList')}
            >
              <Icon name="search" size={20} color={theme.colors.primary} />
              <Text style={[styles.actionButtonText, { color: theme.colors.primary }]}>
                Browse Donations
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: theme.colors.surface }]}
              onPress={() => navigation.navigate('Achievements')}
            >
              <Icon name="trophy" size={20} color={theme.colors.primary} />
              <Text style={[styles.actionButtonText, { color: theme.colors.primary }]}>
                View Achievements
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  refreshButton: {
    padding: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 8,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  timelineContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  timelineItem: {
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  timelineDate: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  timelineStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timelineStat: {
    alignItems: 'center',
    flex: 1,
  },
  timelineValue: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
    marginBottom: 2,
  },
  timelineLabel: {
    fontSize: 10,
    textAlign: 'center',
  },
  insightsCard: {
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  insightContent: {
    flex: 1,
    marginLeft: 12,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  insightDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  actionsContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    gap: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AnalyticsScreen; 