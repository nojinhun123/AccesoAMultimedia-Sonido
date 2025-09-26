import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import { Audio } from 'expo-av';
import { useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AudioPlayerScreen({ navigation }) {
    const route = useRoute();
    const { audioFile } = route.params || {};
    
    const [sound, setSound] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [duration, setDuration] = useState(0);
    const [position, setPosition] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (audioFile) {
            loadAudio();
        }
        return () => {
            if (sound) {
                sound.unloadAsync();
            }
        };
    }, [audioFile]);

    const loadAudio = async () => {
        try {
            setIsLoading(true);
            console.log('Loading audio from URI:', audioFile.uri);
            
            // Configurar el modo de audio
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: false,
                staysActiveInBackground: false,
                playsInSilentModeIOS: true,
                shouldDuckAndroid: true,
                playThroughEarpieceAndroid: false,
            });
            
            const { sound: newSound } = await Audio.Sound.createAsync(
                { uri: audioFile.uri },
                { 
                    shouldPlay: false,
                    isLooping: false,
                    volume: 1.0,
                    rate: 1.0,
                    shouldCorrectPitch: true,
                },
                onPlaybackStatusUpdate
            );
            
            setSound(newSound);
            console.log('Audio loaded successfully');
        } catch (error) {
            console.error('Error loading audio:', error);
            Alert.alert('Error', `No se pudo cargar el archivo de audio: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const onPlaybackStatusUpdate = (status) => {
        if (status.isLoaded) {
            setDuration(status.durationMillis || 0);
            setPosition(status.positionMillis || 0);
            setIsPlaying(status.isPlaying);
            
            if (status.didJustFinish) {
                setIsPlaying(false);
                setPosition(0);
            }
        }
    };

    const playPause = async () => {
        if (!sound) {
            Alert.alert('Error', 'Audio no cargado');
            return;
        }

        try {
            if (isPlaying) {
                console.log('Pausing audio...');
                await sound.pauseAsync();
            } else {
                console.log('Playing audio...');
                await sound.playAsync();
            }
        } catch (error) {
            console.error('Error playing/pausing audio:', error);
            Alert.alert('Error', `Error al reproducir/pausar el audio: ${error.message}`);
        }
    };

    const stop = async () => {
        if (!sound) return;

        try {
            await sound.stopAsync();
            await sound.setPositionAsync(0);
        } catch (error) {
            console.error('Error stopping audio:', error);
            Alert.alert('Error', 'Error al detener el audio');
        }
    };


    const formatTime = (millis) => {
        const minutes = Math.floor(millis / 60000);
        const seconds = Math.floor((millis % 60000) / 1000);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    if (!audioFile) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar style="auto" />
                <ScrollView contentContainerStyle={styles.scrollContainer}>
                    <Text style={styles.title}>Reproductor de Audio</Text>
                    <Text style={styles.errorText}>No se ha seleccionado ningún archivo de audio</Text>
                    <TouchableOpacity 
                        style={styles.button} 
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.buttonText}>Volver a seleccionar</Text>
                    </TouchableOpacity>
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="auto" />
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <Text style={styles.title}>Reproductor de Audio</Text>
            
            <View style={styles.audioInfo}>
                <Text style={styles.audioName}>{audioFile.name}</Text>
                <Text style={styles.audioDetails}>
                    Tamaño: {Math.round(audioFile.size / 1024)} KB
                </Text>
            </View>

            <View style={styles.playerContainer}>
                <View style={styles.timeContainer}>
                    <Text style={styles.timeText}>{formatTime(position)}</Text>
                    <Text style={styles.timeText}>{formatTime(duration)}</Text>
                </View>

                <View style={styles.progressContainer}>
                    <View style={styles.progressBar}>
                        <View 
                            style={[
                                styles.progressFill, 
                                { width: duration > 0 ? `${(position / duration) * 100}%` : '0%' }
                            ]} 
                        />
                    </View>
                </View>

                <View style={styles.controlsContainer}>
                    <TouchableOpacity style={styles.controlButton} onPress={stop}>
                        <Text style={styles.controlButtonText}>⏹️</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.playButton, isLoading && styles.disabledButton]} 
                        onPress={playPause}
                        disabled={isLoading}
                    >
                        <Text style={styles.playButtonText}>
                            {isLoading ? '⏳' : isPlaying ? '⏸️' : '▶️'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.controlButton} onPress={stop}>
                        <Text style={styles.controlButtonText}>⏹️</Text>
                    </TouchableOpacity>
                </View>

                {isLoading && (
                    <Text style={styles.loadingText}>Cargando audio...</Text>
                )}

                <View style={styles.debugContainer}>
                    <Text style={styles.debugText}>Estado: {isPlaying ? 'Reproduciendo' : 'Pausado'}</Text>
                    <Text style={styles.debugText}>Duración: {formatTime(duration)}</Text>
                    <Text style={styles.debugText}>Posición: {formatTime(position)}</Text>
                    <Text style={styles.debugText}>Audio cargado: {sound ? 'Sí' : 'No'}</Text>
                </View>
            </View>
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
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 30,
        textAlign: 'center',
        color: '#333',
    },
    errorText: {
        fontSize: 16,
        color: '#f44336',
        textAlign: 'center',
        marginBottom: 20,
    },
    audioInfo: {
        backgroundColor: '#f8f9fa',
        padding: 20,
        borderRadius: 10,
        marginBottom: 30,
        width: '100%',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    audioName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
        textAlign: 'center',
    },
    audioDetails: {
        fontSize: 14,
        color: '#666',
    },
    playerContainer: {
        width: '100%',
        alignItems: 'center',
    },
    timeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 10,
    },
    timeText: {
        fontSize: 16,
        color: '#333',
        fontWeight: 'bold',
    },
    progressContainer: {
        width: '100%',
        marginBottom: 30,
        alignItems: 'center',
    },
    progressBar: {
        width: '100%',
        height: 6,
        backgroundColor: '#ddd',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#8B5CF6',
        borderRadius: 3,
    },
    controlsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    controlButton: {
        backgroundColor: '#6c757d',
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 10,
    },
    playButton: {
        backgroundColor: '#8B5CF6',
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 20,
        shadowColor: '#8B5CF6',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8,
    },
    disabledButton: {
        backgroundColor: '#ccc',
    },
    controlButtonText: {
        fontSize: 24,
        color: '#fff',
    },
    playButtonText: {
        fontSize: 32,
        color: '#fff',
    },
    loadingText: {
        fontSize: 16,
        color: '#666',
        fontStyle: 'italic',
    },
    debugContainer: {
        backgroundColor: '#f0f0f0',
        padding: 15,
        borderRadius: 10,
        marginTop: 20,
        width: '100%',
    },
    debugText: {
        fontSize: 14,
        color: '#333',
        marginBottom: 5,
    },
    button: {
        backgroundColor: '#8B5CF6',
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 10,
        marginTop: 20,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
