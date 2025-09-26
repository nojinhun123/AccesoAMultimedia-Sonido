import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeStack({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Acceso a Multimedia - Sonido</Text>
        <Text style={styles.subtitle}>Esta es una muestra de acceso a multimedia del usuario para reproducir archivos de audio.</Text>
        <Text style={styles.subtitle}>A continuación elija una de las opciones:</Text>
        
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('AudioPickerScreen')}
        >
          <Text style={styles.buttonText}>🎵 Seleccionar Audio</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('AudioPlayerScreen')}
        >
          <Text style={styles.buttonText}>🎧 Reproductor de Audio</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#fff',
    },
    scrollContainer: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 20,
      textAlign: 'center',
      color: '#333',
    },
    subtitle: {
      fontSize: 16,
      marginBottom: 15,
      textAlign: 'center',
      color: '#666',
      lineHeight: 22,
    },
    button: {
      backgroundColor: '#8B5CF6',
      paddingVertical: 15,
      paddingHorizontal: 30,
      borderRadius: 10,
      marginVertical: 10,
      width: '80%',
      alignItems: 'center',
      shadowColor: '#8B5CF6',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    buttonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: 'bold',
    },
  });
