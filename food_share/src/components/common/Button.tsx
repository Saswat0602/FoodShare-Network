import React from 'react';
import {
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacity,
  TouchableOpacityProps,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  testID?: string;
}

const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  style,
  testID,
  ...rest
}) => {
  const { theme } = useTheme();
  const buttonHeight = 48;
  const buttonBorderRadius = 8;
  const buttonPaddingHorizontal = 16;
  const disabledColor = (theme.colors as any).disabled ?? '#BDBDBD';

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: theme.borderRadius?.md ?? buttonBorderRadius,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
      paddingHorizontal: buttonPaddingHorizontal,
      minHeight: buttonHeight,
    };

    switch (variant) {
      case 'primary':
        return {
          ...baseStyle,
          backgroundColor: disabled ? disabledColor : theme.colors.primary,
        };
      case 'secondary':
        return {
          ...baseStyle,
          backgroundColor: disabled ? disabledColor : theme.colors.secondary,
        };
      case 'outline':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: disabled ? disabledColor : theme.colors.primary,
        };
      case 'ghost':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
        };
      default:
        return baseStyle;
    }
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle: TextStyle = {
      fontSize: theme.typography.button.fontSize,
      fontWeight: theme.typography.button.fontWeight as any,
      textAlign: 'center',
    };

    switch (variant) {
      case 'primary':
      case 'secondary':
        return {
          ...baseStyle,
          color: theme.colors.onPrimary,
        };
      case 'outline':
      case 'ghost':
        return {
          ...baseStyle,
          color: disabled ? disabledColor : theme.colors.primary,
        };
      default:
        return baseStyle;
    }
  };

  const getSizeStyle = (): ViewStyle => {
    switch (size) {
      case 'small':
        return {
          paddingHorizontal: theme.spacing.md,
          minHeight: 36,
        };
      case 'large':
        return {
          paddingHorizontal: theme.spacing.xl,
          minHeight: 56,
        };
      default:
        return {};
    }
  };

  const buttonStyle = StyleSheet.flatten([
    getButtonStyle(),
    getSizeStyle(),
    style,
  ]);

  const textStyle = StyleSheet.flatten([
    getTextStyle(),
    size === 'small' && { fontSize: theme.typography.caption.fontSize },
    size === 'large' && { fontSize: theme.typography.h4.fontSize },
  ]);

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      testID={testID}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' || variant === 'secondary' ? theme.colors.onPrimary : theme.colors.primary}
        />
      ) : (
        <>
          {icon && icon}
          <Text style={textStyle}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

export default Button; 