import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import RNModal from 'react-native-modal';
import { useTheme } from '../../contexts/ThemeContext';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ visible, onClose, title, children }) => {
  const { theme } = useTheme();
  return (
    <RNModal
      isVisible={visible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      style={styles.modal}
      backdropOpacity={0.4}
      animationIn="zoomIn"
      animationOut="zoomOut"
    >
      <View style={[styles.content, { backgroundColor: theme.colors.surface }]}>  
        <View style={styles.header}>
          {title && <Text style={[styles.title, { color: theme.colors.primary }]}>{title}</Text>}
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <MaterialCommunityIcons name="close" size={24} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>
        <View style={styles.body}>{children}</View>
      </View>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: 'center',
    alignItems: 'center',
    margin: 0,
  },
  content: {
    width: '90%',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  closeBtn: {
    marginLeft: 8,
    padding: 4,
  },
  body: {
    marginTop: 8,
  },
});

export default Modal; 