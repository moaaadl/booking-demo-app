import { View, Text } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

export default function DemandeScreen() {
  const { colors } = useTheme();

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
      }}>
      <Text style={{ fontSize: 20, fontWeight: '700', color: colors.text }}>
        Demande
      </Text>
    </View>
  );
}
