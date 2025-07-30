import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../../contexts/ThemeContext';

interface Stat {
  label: string;
  value: string | number;
  color: string;
  icon?: string;
}

interface ProfileStatsProps {
  stats: Stat[];
}

const ProfileStats: React.FC<ProfileStatsProps> = ({ stats }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.statsGridOuter}>
      <View style={styles.statsGrid}>
        {stats.map((stat, idx) => (
          <View key={stat.label} style={[styles.statCard, { borderColor: stat.color + '55', backgroundColor: '#fff' }]}>  
            <View style={[styles.iconCircle, { backgroundColor: stat.color + '18' }]}> 
              {stat.icon && <MaterialIcons name={stat.icon} size={22} color={stat.color} />}
            </View>
            <Text style={[styles.statValue, { color: stat.color }]} numberOfLines={1} ellipsizeMode="tail">{stat.value}</Text>
            <Text style={styles.statLabel} numberOfLines={1} ellipsizeMode="tail">{stat.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  statsGridOuter: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  statCard: {
    width: '47%',
    minWidth: 120,
    maxWidth: 160,
    aspectRatio: 1.2,
    borderRadius: 16,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    backgroundColor: '#fff',
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
    textAlign: 'center',
    maxWidth: 80,
    overflow: 'hidden',
  },
  statLabel: {
    fontSize: 13,
    color: '#555',
    textAlign: 'center',
    maxWidth: 80,
    overflow: 'hidden',
  },
});

export default ProfileStats; 