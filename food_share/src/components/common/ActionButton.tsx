import React from 'react';
import { TouchableOpacity, Text, ViewStyle, TextStyle } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../contexts/ThemeContext';

interface ActionButtonProps {
  title: string;
  onPress: () => void;
  icon?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  containerStyle?: ViewStyle;
  textStyle?: TextStyle;
}

const ActionButton: React.FC<ActionButtonProps> = ({
  title,
  onPress,
  icon,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  containerStyle,
  textStyle,
}) => {
  const { theme } = useTheme();

  const getVariantStyles = () => {
    switch (variant) {
      case 'secondary':
        return {
          backgroundColor: theme.colors.secondary,
          borderColor: theme.colors.secondary,
          textColor: 'white',
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderColor: theme.colors.primary, // Primary color for outline
          textColor: theme.colors.primary, // Primary color for text
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          textColor: theme.colors.primary,
        };
      default: // primary
        return {
          backgroundColor: theme.colors.primary,
          borderColor: theme.colors.primary,
          textColor: 'white',
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          paddingVertical: 8,
          paddingHorizontal: 12,
          borderRadius: 8,
          fontSize: 12,
          iconSize: 16,
        };
      case 'large':
        return {
          paddingVertical: 16,
          paddingHorizontal: 24,
          borderRadius: 16,
          fontSize: 18,
          iconSize: 24,
        };
      default: // medium
        return {
          paddingVertical: 12,
          paddingHorizontal: 16,
          borderRadius: 12,
          fontSize: 14,
          iconSize: 20,
        };
    }
  };

  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  return (
    <TouchableOpacity
      style={[
        {
          flexDirection: 'row' as const,
          alignItems: 'center' as const,
          justifyContent: 'center',
          borderWidth: variant === 'outline' ? 1 : 0,
          elevation: variant === 'ghost' ? 0 : 2,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: variant === 'ghost' ? 0 : 0.1,
          shadowRadius: 4,
          opacity: disabled ? 0.6 : 1,
          ...sizeStyles,
          backgroundColor: variantStyles.backgroundColor,
          borderColor: variantStyles.borderColor,
        },
        containerStyle,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <MaterialCommunityIcons
          name="loading"
          size={sizeStyles.iconSize}
          color={variantStyles.textColor}
          style={{ marginRight: 8 }}
        />
      ) : icon ? (
        <MaterialCommunityIcons
          name={icon as any}
          size={sizeStyles.iconSize}
          color={variantStyles.textColor}
          style={{ marginRight: 8 }}
        />
      ) : null}
      
      <Text
        style={[
          {
            fontSize: sizeStyles.fontSize,
            fontWeight: '600' as const,
            color: variantStyles.textColor,
          },
          textStyle,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};

export default ActionButton; 