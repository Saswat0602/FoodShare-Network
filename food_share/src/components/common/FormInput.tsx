import React from 'react';
import { View, TextInput, Text, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import IconContainer from './IconContainer';

interface FormInputProps {
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  icon?: string;
  iconColor?: string;
  label?: string;
  error?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  multiline?: boolean;
  numberOfLines?: number;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  disabled?: boolean;
}

const FormInput: React.FC<FormInputProps> = ({
  placeholder,
  value,
  onChangeText,
  icon,
  iconColor,
  label,
  error,
  secureTextEntry = false,
  keyboardType = 'default',
  multiline = false,
  numberOfLines = 1,
  containerStyle,
  inputStyle,
  disabled = false,
}) => {
  const { theme } = useTheme();

  return (
    <View style={[{ marginBottom: 16 }, containerStyle]}>
      {label && (
        <Text style={[styles.label, { color: theme.colors.textPrimary }]}>
          {label}
        </Text>
      )}
      
              <View style={[
          styles.inputContainer,
          { 
            backgroundColor: theme.colors.surface,
            borderColor: error ? theme.colors.error : theme.colors.textSecondary,
          },
          disabled && { opacity: 0.6 }
        ]}>
        {icon && (
          <IconContainer
            name={icon}
            size={20}
            color={iconColor || theme.colors.primary}
            containerStyle={styles.iconContainer}
          />
        )}
        
        <TextInput
          style={[
            styles.input,
            { 
              color: theme.colors.textPrimary,
              minHeight: multiline ? numberOfLines * 20 : 48,
            },
            inputStyle,
          ]}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textSecondary}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          multiline={multiline}
          numberOfLines={numberOfLines}
          editable={!disabled}
        />
      </View>
      
      {error && (
        <Text style={[styles.errorText, { color: theme.colors.error }]}>
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = {
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  iconContainer: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
};

export default FormInput; 