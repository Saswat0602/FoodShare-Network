import React from 'react';
import { View, StyleSheet } from 'react-native';
import Card from '../common/Card';
import ListItem from '../common/ListItem';

export type Stat = {
  label: string;
  value: string | number;
  icon: string;
};

interface DashboardStatsProps {
  stats: Stat[];
}

const DashboardStats: React.FC<DashboardStatsProps> = ({ stats }) => (
  <Card style={styles.card}>
    {stats.map((stat, idx) => (
      <ListItem
        key={stat.label}
        title={stat.value.toString()}
        subtitle={stat.label}
        leftIcon={stat.icon}
        style={idx < stats.length - 1 ? styles.item : undefined}
      />
    ))}
  </Card>
);

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    paddingVertical: 0,
  },
  item: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
});

export default DashboardStats; 