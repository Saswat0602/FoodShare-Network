import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface HeaderProps {
  title: string;
  leftIcon?: string;
  onLeftPress?: () => void;
  rightIcon?: string;
  onRightPress?: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, leftIcon, onLeftPress, rightIcon, onRightPress }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>  
      {leftIcon ? (
        <TouchableOpacity onPress={onLeftPress} style={styles.iconBtn}>
          <MaterialCommunityIcons name={leftIcon} size={28} color={theme.colors.primary} />
        </TouchableOpacity>
      ) : <View style={styles.iconBtn} />}
      <Text style={[styles.title, { color: theme.colors.primary }]}>{title}</Text>
      {rightIcon ? (
        <TouchableOpacity onPress={onRightPress} style={styles.iconBtn}>
          <MaterialCommunityIcons name={rightIcon} size={28} color={theme.colors.primary} />
        </TouchableOpacity>
      ) : <View style={styles.iconBtn} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    elevation: 2,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  iconBtn: {
    width: 40,
    alignItems: 'center',
  },
});

export default Header; 