import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import Icon from 'react-native-vector-icons/FontAwesome';

interface AuthInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  error?: string;
  disabled?: boolean;
  leftIcon?: string;
  rightIcon?: string;
  onRightIconPress?: () => void;
}

const AuthInput: React.FC<AuthInputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  error,
  disabled = false,
  leftIcon,
  rightIcon,
  onRightIconPress,
}) => {
  const { theme } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const animatedValue = new Animated.Value(value ? 1 : 0);

  // Update animation when value changes
  useEffect(() => {
    if (value) {
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  }, [value]);

  const handleFocus = () => {
    setIsFocused(true);
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (!value) {
      Animated.timing(animatedValue, {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  };

  const getIconName = (iconName?: string) => {
    // Map icon names to FontAwesome icons
    const iconMap: { [key: string]: string } = {
      'email': 'envelope',
      'lock': 'lock',
      'person': 'user',
      'phone': 'phone',
      'visibility': 'eye',
      'visibility-off': 'eye-slash',
      'search': 'search',
      'calendar': 'calendar',
      'map-marker': 'map-marker',
      'home': 'home',
      'gift': 'gift',
      'clock': 'clock-o',
      'user': 'user',
    };
    
    return iconMap[iconName || ''] || iconName || '';
  };

  const labelStyle = {
    position: 'absolute' as const,
    left: leftIcon ? 48 : 16,
    top: animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [20, 8],
    }),
    fontSize: animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [16, 12],
    }),
    color: animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [theme.colors.textSecondary, theme.colors.primary],
    }),
    zIndex: 1,
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.inputContainer,
          {
            borderColor: error
              ? theme.colors.error
              : isFocused
              ? theme.colors.primary
              : theme.colors.border,
            backgroundColor: disabled ? theme.colors.disabled : theme.colors.surface,
          },
        ]}
      >
        {leftIcon && (
          <Icon
            name={getIconName(leftIcon)}
            size={16}
            color={isFocused ? theme.colors.primary : theme.colors.textSecondary}
            style={styles.leftIcon}
          />
        )}
        
        <Animated.Text style={[styles.label, labelStyle]}>
          {label}
        </Animated.Text>
        
        <TextInput
          style={[
            styles.input,
            {
              color: theme.colors.textPrimary,
              paddingLeft: leftIcon ? 48 : 16,
              paddingRight: rightIcon || secureTextEntry ? 48 : 16,
            },
          ]}
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={isFocused ? placeholder : ''}
          placeholderTextColor={theme.colors.textHint}
          secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={!disabled}
        />
        
        {secureTextEntry && (
          <TouchableOpacity
            style={styles.rightIcon}
            onPress={() => setShowPassword(!showPassword)}
          >
            <Icon
              name={showPassword ? 'eye' : 'eye-slash'}
              size={16}
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
        )}
        
        {rightIcon && !secureTextEntry && (
          <TouchableOpacity
            style={styles.rightIcon}
            onPress={onRightIconPress}
          >
            <Icon
              name={getIconName(rightIcon)}
              size={16}
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
      
      {error && (
        <Text style={[styles.errorText, { color: theme.colors.error }]}>
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  inputContainer: {
    position: 'relative',
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 56,
    justifyContent: 'center',
  },
  label: {
    fontWeight: '500',
  },
  input: {
    fontSize: 16,
    height: 56,
    paddingTop: 16,
    paddingBottom: 8,
  },
  leftIcon: {
    position: 'absolute',
    left: 16,
    zIndex: 2,
  },
  rightIcon: {
    position: 'absolute',
    right: 16,
    zIndex: 2,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 16,
  },
});

export default AuthInput; 