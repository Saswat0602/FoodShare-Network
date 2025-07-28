import React, { useRef, useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Keyboard,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface OTPInputProps {
  length: number;
  value: string;
  onChangeText: (text: string) => void;
  onComplete?: (code: string) => void;
}

const OTPInput: React.FC<OTPInputProps> = ({
  length,
  value,
  onChangeText,
  onComplete,
}) => {
  const { theme } = useTheme();
  const inputRefs = useRef<TextInput[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);

  const handleChangeText = (text: string, index: number) => {
    const newValue = value.split('');
    newValue[index] = text;
    const newValueString = newValue.join('');
    
    onChangeText(newValueString);
    
    if (text && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
    
    if (newValueString.length === length && onComplete) {
      onComplete(newValueString);
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !value[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleFocus = (index: number) => {
    setFocusedIndex(index);
  };

  const handleBlur = () => {
    setFocusedIndex(-1);
  };

  return (
    <View style={styles.container}>
      {Array.from({ length }, (_, index) => (
        <TextInput
          key={index}
          ref={(ref) => {
            if (ref) inputRefs.current[index] = ref;
          }}
          style={[
            styles.input,
            {
              borderColor: focusedIndex === index 
                ? theme.colors.primary 
                : value[index] 
                  ? theme.colors.success 
                  : theme.colors.border,
              backgroundColor: theme.colors.surface,
              color: theme.colors.textPrimary,
            },
          ]}
          value={value[index] || ''}
          onChangeText={(text) => handleChangeText(text, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
          onFocus={() => handleFocus(index)}
          onBlur={handleBlur}
          keyboardType="numeric"
          maxLength={1}
          textAlign="center"
          selectTextOnFocus
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  input: {
    width: 50,
    height: 50,
    borderRadius: 12,
    borderWidth: 2,
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default OTPInput; 