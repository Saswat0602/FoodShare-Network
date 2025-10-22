import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Dimensions } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useMatching } from '../../hooks/useMatching';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { MatchingInsights, MatchingStats } from '../../types/matching';

const { width } = Dimensions.get('window');

const MatchingInsightsScreen: React.FC = () => {
  const { theme } = useTheme();
  const { 
    getMatchingInsights, 
    getMatchingStats,
    getMatchingHistory,
    loading 
  } = useMatching();

  const [insights, setInsights] = useState<MatchingInsights | null>(null);
  const [stats, setStats] = useState<MatchingStats | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'trends' | 'history'>('overview');

  useEffect(() => {
    loadInsightsData();
  }, []);

  const loadInsightsData = async () => {
    try {
      const [insightsData, statsData, historyData] = await Promise.all([
        getMatchingInsights(),
        getMatchingStats(),
        getMatchingHistory()
      ]);

      setInsights(insightsData);
      setStats(statsData);
      setHistory(historyData);
    } catch (error) {
      console.error('Error loading insights data:', error);
    }
  };

  const StatCard = ({ 
    title, 
    value, 
    subtitle, 
    icon, 
    color, 
    trend 
  }: {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: string;
    color: string;
    trend?: 'up' | 'down' | 'neutral';
  }) => (
    <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.statHeader}>
        <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
          <MaterialCommunityIcons name={icon} size={24} color={color} />
        </View>
        {trend && (
          <MaterialCommunityIcons 
            name={trend === 'up' ? 'trending-up' : trend === 'down' ? 'trending-down' : 'minus'} 
            size={16} 
            color={trend === 'up' ? '#4CAF50' : trend === 'down' ? '#F44336' : theme.colors.textSecondary} 
          />
        )}
      </View>
      <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
        {value}
      </Text>
      <Text style={[styles.statTitle, { color: theme.colors.textPrimary }]}>
        {title}
      </Text>
      {subtitle && (
        <Text style={[styles.statSubtitle, { color: theme.colors.textSecondary }]}>
          {subtitle}
        </Text>
      )}
    </View>
  );

  const ProgressBar = ({ 
    label, 
    value, 
    max, 
    color 
  }: {
    label: string;
    value: number;
    max: number;
    color: string;
  }) => {
    const percentage = (value / max) * 100;
    
    return (
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={[styles.progressLabel, { color: theme.colors.textPrimary }]}>
            {label}
          </Text>
          <Text style={[styles.progressValue, { color: theme.colors.textSecondary }]}>
            {value}/{max}
          </Text>
        </View>
        <View style={[styles.progressBar, { backgroundColor: theme.colors.input }]}>
          <View 
            style={[
              styles.progressFill, 
              { 
                width: `${Math.min(percentage, 100)}%`,
                backgroundColor: color
              }
            ]} 
          />
        </View>
      </View>
    );
  };

  const HistoryItem = ({ item, index }: { item: any; index: number }) => (
    <View style={[styles.historyItem, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.historyIcon}>
        <MaterialCommunityIcons 
          name={item.status === 'claimed' ? 'check-circle' : 'clock'} 
          size={20} 
          color={item.status === 'claimed' ? '#4CAF50' : '#FF9800'} 
        />
      </View>
      <View style={styles.historyContent}>
        <Text style={[styles.historyTitle, { color: theme.colors.textPrimary }]}>
          {item.match?.donation?.title || 'Unknown Item'}
        </Text>
        <Text style={[styles.historySubtitle, { color: theme.colors.textSecondary }]}>
          {item.status === 'claimed' ? 'Successfully claimed' : 'Expired or cancelled'}
        </Text>
        <Text style={[styles.historyTime, { color: theme.colors.textSecondary }]}>
          {new Date(item.timestamp).toLocaleDateString()}
        </Text>
      </View>
      <View style={styles.historyScore}>
        <Text style={[styles.scoreText, { color: theme.colors.primary }]}>
          {item.match?.relevanceScore?.score || 0}%
        </Text>
      </View>
    </View>
  );

  const renderOverview = () => (
    <View>
      {/* Key Metrics */}
      <View style={styles.metricsGrid}>
        <StatCard
          title="Total Matches"
          value={stats?.totalMatches || 0}
          icon="food"
          color="#4CAF50"
          trend="up"
        />
        <StatCard
          title="Success Rate"
          value={`${stats?.successRate || 0}%`}
          subtitle="Claimed matches"
          icon="check-circle"
          color="#2196F3"
          trend="up"
        />
        <StatCard
          title="Avg Response"
          value={stats?.averageResponseTime || '0m'}
          subtitle="Time to claim"
          icon="clock"
          color="#FF9800"
          trend="down"
        />
        <StatCard
          title="Your Rating"
          value={stats?.userRating || 0}
          subtitle="Community rating"
          icon="star"
          color="#FFC107"
          trend="up"
        />
      </View>

      {/* Performance Metrics */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Performance Metrics
        </Text>
        
        <View style={[styles.metricsCard, { backgroundColor: theme.colors.surface }]}>
          <ProgressBar
            label="Match Accuracy"
            value={insights?.averageScore || 0}
            max={100}
            color="#4CAF50"
          />
          
          <ProgressBar
            label="Response Rate"
            value={75}
            max={100}
            color="#2196F3"
          />
          
          <ProgressBar
            label="Community Rating"
            value={insights?.rating || 0}
            max={5}
            color="#FFC107"
          />
        </View>
      </View>

      {/* Insights */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Key Insights
        </Text>
        
        <View style={[styles.insightsCard, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.insightItem}>
            <MaterialCommunityIcons name="trending-up" size={20} color="#4CAF50" />
            <Text style={[styles.insightText, { color: theme.colors.textPrimary }]}>
              Your match success rate is above average
            </Text>
          </View>
          
          <View style={styles.insightItem}>
            <MaterialCommunityIcons name="clock" size={20} color="#FF9800" />
            <Text style={[styles.insightText, { color: theme.colors.textPrimary }]}>
              Quick response times improve your chances
            </Text>
          </View>
          
          <View style={styles.insightItem}>
            <MaterialCommunityIcons name="star" size={20} color="#FFC107" />
            <Text style={[styles.insightText, { color: theme.colors.textPrimary }]}>
              High community rating increases match priority
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderTrends = () => (
    <View>
      <Text style={[styles.comingSoon, { color: theme.colors.textSecondary }]}>
        Trends and analytics coming soon...
      </Text>
    </View>
  );

  const renderHistory = () => (
    <View>
      <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
        Match History
      </Text>
      
      {history.length > 0 ? (
        history.map((item, index) => (
          <HistoryItem key={item.id || index} item={item} index={index} />
        ))
      ) : (
        <View style={[styles.emptyState, { backgroundColor: theme.colors.surface }]}>
          <MaterialCommunityIcons name="history" size={48} color={theme.colors.textSecondary} />
          <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
            No match history yet
          </Text>
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
          Loading insights...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          Matching Insights
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Track your matching performance
        </Text>
      </View>

      {/* Tabs */}
      <View style={[styles.tabs, { borderBottomColor: theme.colors.border }]}>
        {[
          { key: 'overview', label: 'Overview', icon: 'chart-line' },
          { key: 'trends', label: 'Trends', icon: 'trending-up' },
          { key: 'history', label: 'History', icon: 'history' }
        ].map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              {
                borderBottomColor: activeTab === tab.key ? theme.colors.primary : 'transparent',
                backgroundColor: activeTab === tab.key ? theme.colors.primary + '10' : 'transparent'
              }
            ]}
            onPress={() => setActiveTab(tab.key as any)}
          >
            <MaterialCommunityIcons 
              name={tab.icon} 
              size={20} 
              color={activeTab === tab.key ? theme.colors.primary : theme.colors.textSecondary} 
            />
            <Text style={[
              styles.tabText,
              { 
                color: activeTab === tab.key ? theme.colors.primary : theme.colors.textSecondary 
              }
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'trends' && renderTrends()}
        {activeTab === 'history' && renderHistory()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    padding: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 2,
    gap: 8,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  statSubtitle: {
    fontSize: 12,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  metricsCard: {
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  progressValue: {
    fontSize: 12,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  insightsCard: {
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  insightText: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
  comingSoon: {
    textAlign: 'center',
    fontSize: 16,
    marginTop: 40,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  historyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  historyContent: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  historySubtitle: {
    fontSize: 14,
    marginBottom: 2,
  },
  historyTime: {
    fontSize: 12,
  },
  historyScore: {
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
  },
});

export default MatchingInsightsScreen;
