import React from 'react';
import { View, Text } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface ScheduleMetaInfoProps {
  status: string;
  category?: string;
  statusColor: string;
}

const ScheduleMetaInfo: React.FC<ScheduleMetaInfoProps> = ({
  status,
  category,
  statusColor,
}) => {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <View style={{ 
        flexDirection: 'row', 
        alignItems: 'center', 
        paddingHorizontal: 8, 
        paddingVertical: 4, 
        borderRadius: 12, 
        backgroundColor: statusColor + '08',
        flex: 1
      }}>
        <MaterialCommunityIcons name="calendar" size={14} color={statusColor} />
        <Text style={{ fontSize: 12, fontWeight: '500', color: statusColor, marginLeft: 4 }}>
          {status}
        </Text>
      </View>
      {category && (
        <View style={{ 
          flexDirection: 'row', 
          alignItems: 'center', 
          paddingHorizontal: 8, 
          paddingVertical: 4, 
          borderRadius: 12, 
          backgroundColor: statusColor + '08',
          flex: 1
        }}>
          <MaterialCommunityIcons name="package-variant" size={14} color={statusColor} />
          <Text style={{ fontSize: 12, fontWeight: '500', color: statusColor, marginLeft: 4 }}>
            {category}
          </Text>
        </View>
      )}
    </View>
  );
};

export default ScheduleMetaInfo; 