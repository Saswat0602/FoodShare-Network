import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../../contexts/ThemeContext';

interface ProfileInfoSectionProps {
  title: string;
  lines: string[];
  icon?: string;
  delay?: number;
}

const ProfileInfoSection: React.FC<ProfileInfoSectionProps> = ({ title, lines, icon, delay = 0 }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.headerRow}>
        {icon && <MaterialIcons name={icon} size={20} color={theme.colors.primary} style={{ marginRight: 8 }} />}
        <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>{title}</Text>
      </View>
      {lines.map((line, idx) => (
        <Text key={idx} style={styles.info}>{line}</Text>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    marginBottom: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  sectionTitle: { fontSize: 16, fontWeight: 'bold' },
  info: { fontSize: 14, color: '#333', marginBottom: 2 },
});

export default ProfileInfoSection; 