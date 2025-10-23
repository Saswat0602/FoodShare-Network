import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { useMatching } from '../../hooks/useMatching';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { MatchingInsights, MatchingStats } from '../../types/matching';
import { MatchingStackNavigationProp } from '../../types/navigation';

interface MatchingDashboardProps {
  onViewMatches?: () => void;
  onViewSaved?: () => void;
  onViewHistory?: () => void;
}

const MatchingDashboard: React.FC<MatchingDashboardProps> = ({
  onViewMatches,
  onViewSaved,
  onViewHistory
}) => {
  const navigation = useNavigation<MatchingStackNavigationProp>();
  const { theme } = useTheme();
  const { 
    getMatchingInsights, 
    getMatchingStats, 
    getLiveMatches,
    loading 
  } = useMatching();

  const [insights, setInsights] = useState<MatchingInsights | null>(null);
  const [stats, setStats] = useState<MatchingStats | null>(null);
  const [liveMatchesCount, setLiveMatchesCount] = useState(0);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [insightsData, statsData, liveMatchesData] = await Promise.all([
        getMatchingInsights(),
        getMatchingStats(),
        getLiveMatches()
      ]);

      setInsights(insightsData);
      setStats(statsData);
      setLiveMatchesCount(Array.isArray(liveMatchesData) ? liveMatchesData.length : 0);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const StatCard = ({ 
    title, 
    value, 
    icon, 
    color, 
    onPress 
  }: {
    title: string;
    value: string | number;
    icon: string;
    color: string;
    onPress?: () => void;
  }) => (
    <TouchableOpacity
      style={[styles.statCard, { backgroundColor: theme.colors.surface }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <MaterialCommunityIcons name={icon} size={24} color={color} />
      </View>
      <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
        {value}
      </Text>
      <Text style={[styles.statTitle, { color: theme.colors.textSecondary }]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const QuickAction = ({ 
    title, 
    description, 
    icon, 
    color, 
    onPress 
  }: {
    title: string;
    description: string;
    icon: string;
    color: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      style={[styles.actionCard, { backgroundColor: theme.colors.surface }]}
      onPress={onPress}
    >
      <View style={[styles.actionIcon, { backgroundColor: color + '20' }]}>
        <MaterialCommunityIcons name={icon} size={28} color={color} />
      </View>
      <View style={styles.actionContent}>
        <Text style={[styles.actionTitle, { color: theme.colors.textPrimary }]}>
          {title}
        </Text>
        <Text style={[styles.actionDescription, { color: theme.colors.textSecondary }]}>
          {description}
        </Text>
      </View>
      <MaterialCommunityIcons 
        name="chevron-right" 
        size={20} 
        color={theme.colors.textSecondary} 
      />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
          Loading matching data...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          Matching Dashboard
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Find the perfect food matches for your needs
        </Text>
      </View>

      {/* Live Matches Alert */}
      {liveMatchesCount > 0 && (
        <View style={[styles.liveAlert, { backgroundColor: theme.colors.primary + '20' }]}>
          <MaterialCommunityIcons name="flash" size={20} color={theme.colors.primary} />
          <Text style={[styles.liveText, { color: theme.colors.primary }]}>
            {liveMatchesCount} new matches available now!
          </Text>
        </View>
      )}

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <StatCard
          title="Total Matches"
          value={stats?.totalMatches || 0}
          icon="food"
          color="#4CAF50"
        />
        <StatCard
          title="Success Rate"
          value={`${stats?.successfulClaims || 0}%`}
          icon="check-circle"
          color="#2196F3"
        />
        <StatCard
          title="Avg Response"
          value={stats?.averageResponseTime || '0m'}
          icon="clock"
          color="#FF9800"
        />
        <StatCard
          title="Your Rating"
          value={stats?.userRating || 0}
          icon="star"
          color="#FFC107"
        />
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Quick Actions
        </Text>
        
        <QuickAction
          title="View All Matches"
          description="Browse available food donations"
          icon="food"
          color={theme.colors.primary}
          onPress={onViewMatches || (() => navigation.navigate('MatchesTab'))}
        />
        
        <QuickAction
          title="Saved Matches"
          description="Your bookmarked donations"
          icon="bookmark"
          color="#FF9800"
          onPress={onViewSaved || (() => navigation.navigate('MatchesTab'))}
        />
        
        <QuickAction
          title="Match History"
          description="View your past interactions"
          icon="history"
          color="#9C27B0"
          onPress={onViewHistory || (() => navigation.navigate('MatchingInsights'))}
        />
        
        <QuickAction
          title="Personalized Preferences"
          description="Customize your matching experience"
          icon="cog"
          color="#607D8B"
          onPress={() => navigation.navigate('PersonalizedPreferences')}
        />
        
        <QuickAction
          title="Advanced Preferences"
          description="Detailed matching settings & filters"
          icon="tune"
          color="#4CAF50"
          onPress={() => navigation.navigate('Preferences')}
        />
      </View>

      {/* Insights */}
      {insights && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Your Insights
          </Text>
          
          <View style={[styles.insightCard, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.insightRow}>
              <MaterialCommunityIcons name="trending-up" size={20} color="#4CAF50" />
              <Text style={[styles.insightText, { color: theme.colors.textPrimary }]}>
                Average match score: {insights.averageScore}%
              </Text>
            </View>
            
            <View style={styles.insightRow}>
              <MaterialCommunityIcons name="clock" size={20} color="#2196F3" />
              <Text style={[styles.insightText, { color: theme.colors.textPrimary }]}>
                Response time: {insights.responseTime}
              </Text>
            </View>
            
            <View style={styles.insightRow}>
              <MaterialCommunityIcons name="star" size={20} color="#FFC107" />
              <Text style={[styles.insightText, { color: theme.colors.textPrimary }]}>
                Community rating: {insights.rating}/5
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Tips */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Matching Tips
        </Text>
        
        <View style={[styles.tipCard, { backgroundColor: theme.colors.surface }]}>
          <MaterialCommunityIcons name="lightbulb" size={20} color="#FFC107" />
          <Text style={[styles.tipText, { color: theme.colors.textPrimary }]}>
            Enable notifications to get instant alerts for new matches
          </Text>
        </View>
        
        <View style={[styles.tipCard, { backgroundColor: theme.colors.surface }]}>
          <MaterialCommunityIcons name="map-marker" size={20} color="#4CAF50" />
          <Text style={[styles.tipText, { color: theme.colors.textPrimary }]}>
            Set your location preferences for better distance-based matching
          </Text>
        </View>
        
        <View style={[styles.tipCard, { backgroundColor: theme.colors.surface }]}>
          <MaterialCommunityIcons name="heart" size={20} color="#F44336" />
          <Text style={[styles.tipText, { color: theme.colors.textPrimary }]}>
            Like and save matches to improve future recommendations
          </Text>
        </View>
      </View>
    </ScrollView>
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
  liveAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  liveText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 12,
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  actionCard: {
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
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  insightCard: {
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  insightText: {
    fontSize: 14,
    flex: 1,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    gap: 12,
  },
  tipText: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
});

export default MatchingDashboard;
