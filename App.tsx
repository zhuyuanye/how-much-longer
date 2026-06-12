import { useFonts, Fraunces_300Light, Fraunces_500Medium } from '@expo-google-fonts/fraunces';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { ResultScreen } from './src/screens/ResultScreen';
import { colors } from './src/theme';

export default function App() {
  const [fontsLoaded] = useFonts({
    Fraunces_300Light,
    Fraunces_500Medium,
  });

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  return (
    <>
      <StatusBar style="dark" />
      <ResultScreen />
    </>
  );
}
