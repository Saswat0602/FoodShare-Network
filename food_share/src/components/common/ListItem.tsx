import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../contexts/ThemeContext';

interface ListItemProps {
  title: string;
  subtitle?: string;
  leftIcon?: string;
  rightIcon?: string;
  onPress?: () => void;
  style?: ViewStyle;
  iconColor?: string;
  textColor?: string;
}

const ListItem: React.FC<ListItemProps> = ({ title, subtitle, leftIcon, rightIcon, onPress, style, iconColor, textColor }) => {
  const { theme } = useTheme();
  const finalIconColor = iconColor || theme.colors.primary;
  const finalTextColor = textColor || theme.colors.textPrimary;
  
  return (
    <TouchableOpacity onPress={onPress} style={[styles.container, { backgroundColor: theme.colors.surface }, style]} activeOpacity={onPress ? 0.7 : 1}>
      {leftIcon && (
        <MaterialCommunityIcons name={leftIcon} size={28} color={finalIconColor} style={styles.icon} />
      )}
      <View style={styles.textContainer}>
        <Text style={[styles.title, { color: finalTextColor }]}>{title}</Text>
        {subtitle && <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>{subtitle}</Text>}
      </View>
      {rightIcon && (
        <MaterialCommunityIcons name={rightIcon} size={24} color={theme.colors.textSecondary} style={styles.icon} />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginVertical: 4,
  },
  icon: {
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
});

export default ListItem; 