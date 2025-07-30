import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { usePickups } from '../../hooks/usePickups';
import ScheduleSection from '../../components/schedule/ScheduleSection';
import Header from '../../components/common/Header';
import Collapsible from 'react-native-collapsible';
import { FlashList } from '@shopify/flash-list';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import styles from './ScheduleOverviewScreenStyles';

const SECTION_DATA = [
  { key: 'scheduled', title: 'Scheduled', icon: 'calendar-clock' },
  { key: 'inProgress', title: 'In Progress', icon: 'truck-fast' },
  { key: 'completed', title: 'Completed', icon: 'check-circle' },
];

const ScheduleOverviewScreen: React.FC = () => {
  const { theme } = useTheme();
  const { pickups } = usePickups();
  const scheduled = pickups.filter(p => p.status === 'scheduled');
  const inProgress = pickups.filter(p => p.status === 'in_progress' || p.status === 'picked_up' || p.status === 'in_transit');
  const completed = pickups.filter(p => p.status === 'delivered');

  // Add dummy data if empty
  const scheduledData = scheduled.length ? scheduled : Array.from({ length: 5 }, (_, i) => ({
    id: `s${i+1}`,
    donation: { title: `Scheduled Pickup ${i+1}` },
    status: 'scheduled',
  }));
  const inProgressData = inProgress.length ? inProgress : Array.from({ length: 5 }, (_, i) => ({
    id: `ip${i+1}`,
    donation: { title: `In Progress Pickup ${i+1}` },
    status: 'in_progress',
  }));
  const completedData = completed.length ? completed : Array.from({ length: 5 }, (_, i) => ({
    id: `c${i+1}`,
    donation: { title: `Completed Pickup ${i+1}` },
    status: 'delivered',
  }));

  const sectionItems = [
    { ...SECTION_DATA[0], data: scheduledData },
    { ...SECTION_DATA[1], data: inProgressData },
    { ...SECTION_DATA[2], data: completedData },
  ];

  const [collapsed, setCollapsed] = useState([false, false, false]);

  const toggleSection = (idx: number) => {
    setCollapsed(prev => prev.map((c, i) => (i === idx ? !c : c)));
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, flex: 1 }]}>  
      <Header title="Schedule" />
      <FlashList
        data={sectionItems}
        keyExtractor={item => item.key}
        renderItem={({ item, index }) => (
          <View style={styles.sectionContainer}>
            <TouchableOpacity onPress={() => toggleSection(index)} style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>{item.title}</Text>
              <MaterialCommunityIcons
                name={collapsed[index] ? 'chevron-down' : 'chevron-up'}
                size={28}
                color={theme.colors.primary}
              />
            </TouchableOpacity>
            <Collapsible collapsed={collapsed[index]} enablePointerEvents={false}>
              <ScheduleSection title={item.title} data={item.data} icon={item.icon} />
            </Collapsible>
          </View>
        )}
        estimatedItemSize={200}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </View>
  );
};

export default ScheduleOverviewScreen; 