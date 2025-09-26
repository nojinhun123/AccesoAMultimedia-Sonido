import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeStack from './stacks/HomeStack'
import AudioPickerScreen from './screens/audioPicker';
import AudioPlayerScreen from './screens/audioPlayer';

const RootStack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <RootStack.Navigator initialRouteName="HomeStack" screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="HomeStack" component={HomeStack} screenOptions={{ headerShown: false }} />
        <RootStack.Screen name="AudioPickerScreen" component={AudioPickerScreen} screenOptions={{ headerShown: false }} />
        <RootStack.Screen name="AudioPlayerScreen" component={AudioPlayerScreen} screenOptions={{ headerShown: false }} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
