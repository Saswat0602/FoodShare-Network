import React from 'react';
import ListItem from '../common/ListItem';

interface ScheduleInfoItemProps {
  title: string;
  leftIcon: string;
  statusColor: string;
  iconColor?: string;
  textColor?: string;
}

const ScheduleInfoItem: React.FC<ScheduleInfoItemProps> = ({
  title,
  leftIcon,
  statusColor,
  iconColor,
  textColor,
}) => {
  return (
    <ListItem 
      title={title}
      leftIcon={leftIcon}
      iconColor={iconColor || statusColor}
      textColor={textColor || statusColor}
      style={{ 
        backgroundColor: statusColor + '15', 
        padding: 12, 
        borderRadius: 8,
        borderWidth: 1,
        borderColor: statusColor + '20',
        marginBottom: 4
      }}
    />
  );
};

export default ScheduleInfoItem; 