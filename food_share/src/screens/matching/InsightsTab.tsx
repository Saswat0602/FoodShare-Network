import React from 'react';
import {
  View,
  Text,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { InsightsTabStyles } from './SmartMatchingScreenStyles';

interface Insight {
  id: string;
  icon: string;
  value: string;
  label: string;
  color: string;
}

const InsightsTab: React.FC = () => {
  const { theme } = useTheme();

  const insights: Insight[] = [
    {
      id: '1',
      icon: 'target',
      value: '87%',
      label: 'Average Match Score',
      color: theme.colors.primary,
    },
    {
      id: '2',
      icon: 'check-circle',
      value: '24',
      label: 'Successful Claims',
      color: '#4CAF50',
    },
    {
      id: '3',
      icon: 'clock',
      value: '2.3h',
      label: 'Avg Response Time',
      color: '#2196F3',
    },
    {
      id: '4',
      icon: 'star',
      value: '4.8',
      label: 'Your Rating',
      color: '#FF9800',
    },
  ];

  const suggestions = [
    'Add more dietary preferences to get better matches',
    'Update your location preferences for more accurate matching',
    'Set up pickup time preferences to avoid scheduling conflicts',
    'Complete your profile to improve donor trust',
  ];

  const renderInsightCard = (insight: Insight) => (
    <View 
      key={insight.id} 
      style={[
        InsightsTabStyles.insightCard, 
        { backgroundColor: insight.color + '10' }
      ]}
    >
      <Icon name={insight.icon as any} size={24} color={insight.color} />
      <Text style={[InsightsTabStyles.insightValue, { color: insight.color }]}>
        {insight.value}
      </Text>
      <Text style={[InsightsTabStyles.insightLabel, { color: theme.colors.textSecondary }]}>
        {insight.label}
      </Text>
    </View>
  );

  const renderSuggestionItem = (suggestion: string, index: number) => (
    <View key={index} style={InsightsTabStyles.suggestionItem}>
      <Icon name="lightbulb-outline" size={20} color="#FF9800" />
      <Text style={[InsightsTabStyles.suggestionText, { color: theme.colors.textPrimary }]}>
        {suggestion}
      </Text>
    </View>
  );

  return (
    <ScrollView 
      style={InsightsTabStyles.container} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: 16, paddingBottom: 20 }}
    >
      {/* Matching Insights */}
      <View style={[InsightsTabStyles.section, {}]}>
        <Text style={[InsightsTabStyles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Your Matching Insights
        </Text>
        <View style={InsightsTabStyles.insightsGrid}>
          {insights.map(renderInsightCard)}
        </View>
      </View>

      {/* Improvement Suggestions */}
      <View style={[InsightsTabStyles.section, {}]}>
        <Text style={[InsightsTabStyles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Improvement Suggestions
        </Text>
        <View style={InsightsTabStyles.suggestionsList}>
          {suggestions.map(renderSuggestionItem)}
        </View>
      </View>
    </ScrollView>
  );
};

export default InsightsTab;
