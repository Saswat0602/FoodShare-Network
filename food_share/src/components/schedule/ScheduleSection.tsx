import React from 'react';
import { Text, StyleSheet, FlatList, View } from 'react-native';
import Card from '../common/Card';
import ListItem from '../common/ListItem';
import { FlashList } from '@shopify/flash-list';

interface ScheduleSectionProps {
  title: string;
  data: any[];
  icon: string;
  delay?: number;
}

const ScheduleSection: React.FC<ScheduleSectionProps> = ({ title, data, icon, delay = 0 }) => (
  <View style={{ flex: 1 }}>
    <Card style={{ flex: 1 }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <FlashList
        data={data}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          item.donation ? (
            <ListItem
              title={item.donation.title}
              subtitle={item.status}
              leftIcon={icon}
            />
          ) : null
        )}
        ListEmptyComponent={<Text style={styles.empty}>No {title.toLowerCase()} pickups.</Text>}
        estimatedItemSize={80}
      />
    </Card>
  </View>
);

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  empty: { color: '#aaa', fontStyle: 'italic', marginLeft: 8 },
});

export default ScheduleSection; 