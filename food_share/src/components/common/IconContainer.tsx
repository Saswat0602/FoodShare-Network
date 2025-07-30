import React from 'react';
import { View, ViewStyle } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../contexts/ThemeContext';

interface IconContainerProps {
  name: string;
  size?: number;
  color?: string;
  backgroundColor?: string;
  containerStyle?: ViewStyle;
  iconStyle?: ViewStyle;
}

const IconContainer: React.FC<IconContainerProps> = ({
  name,
  size = 24,
  color,
  backgroundColor,
  containerStyle,
  iconStyle,
}) => {
  const { theme } = useTheme();
  
  const defaultColor = color || theme.colors.primary;
  const defaultBackgroundColor = backgroundColor || defaultColor + '15';

  return (
    <View
      style={[
        {
          width: size + 16,
          height: size + 16,
          borderRadius: (size + 16) / 2,
          backgroundColor: defaultBackgroundColor,
          alignItems: 'center',
          justifyContent: 'center',
        },
        containerStyle,
      ]}
    >
      <MaterialCommunityIcons
        name={name as any}
        size={size}
        color={defaultColor}
        style={iconStyle}
      />
    </View>
  );
};

export default IconContainer; 