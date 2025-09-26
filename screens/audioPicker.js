import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';

export default function AudioPickerScreen({ navigation }) {
    const [selectedAudio, setSelectedAudio] = useState(null);
    const [permissionGranted, setPermissionGranted] = useState(false);
    const [audioFiles, setAudioFiles] = useState([]);

    useEffect(() => {
        requestPermissions();
    }, []);

    const requestPermissions = async () => {
        try {
            const { status } = await MediaLibrary.requestPermissionsAsync();
            if (status === 'granted') {
                setPermissionGranted(true);
                loadAudioFiles();
            } else {
                Alert.alert('Permisos', 'Se necesitan permisos para acceder a la galería de audio');
            }
        } catch (error) {
            console.error('Error requesting permissions:', error);
            Alert.alert('Error', 'Error al solicitar permisos');
        }
    };

    const loadAudioFiles = async () => {
        try {
            const media = await MediaLibrary.getAssetsAsync({
                mediaType: 'audio',
                first: 50,
            });
            setAudioFiles(media.assets);
        } catch (error) {
            console.error('Error loading audio files:', error);
        }
    };

    const pickAudioFromFiles = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: 'audio/*',
                copyToCacheDirectory: true,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                const audioFile = result.assets[0];
                setSelectedAudio({
                    uri: audioFile.uri,
                    name: audioFile.name,
                    size: audioFile.size,
                    type: 'document'
                });
                Alert.alert(`Audio seleccionado: ${audioFile.name}`);
            }
        } catch (error) {
            console.error('Error picking audio:', error);
            Alert.alert('Error al seleccionar archivo de audio');
        }
    };

    const selectAudioFromGallery = (audio) => {
        setSelectedAudio({
            uri: audio.uri,
            name: audio.filename || 'Audio de galería',
            size: audio.width,
            type: 'gallery'
        });
        Alert.alert(`Audio seleccionado: ${audio.filename || 'Audio de galería'}`);
    };

    const goToPlayer = () => {
        if (selectedAudio) {
            navigation.navigate('AudioPlayerScreen', { audioFile: selectedAudio });
        } else {
            Alert.alert('Por favor seleccione un archivo de audio primero');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="auto" />
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <Text style={styles.title}>Seleccionar Audio</Text>
            
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Seleccionar desde archivos</Text>
                <TouchableOpacity style={styles.button} onPress={pickAudioFromFiles}>
                    <Text style={styles.buttonText}>📁 Seleccionar archivo de audio</Text>
                </TouchableOpacity>
            </View>

            {permissionGranted}

            {selectedAudio && (
                <View style={styles.selectedContainer}>
                    <Text style={styles.selectedTitle}>Audio seleccionado:</Text>
                    <Text style={styles.selectedName}>{selectedAudio.name}</Text>
                    <Text style={styles.selectedInfo}>
                        Tamaño: {Math.round(selectedAudio.size / 1024)} KB
                    </Text>
                </View>
            )}

            <TouchableOpacity 
                style={[styles.playButton, !selectedAudio && styles.disabledButton]} 
                onPress={goToPlayer}
                disabled={!selectedAudio}
            >
                <Text style={styles.playButtonText}>🎧 Reproducir Audio</Text>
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
        padding: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 30,
        textAlign: 'center',
        color: '#333',
    },
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        color: '#333',
    },
    button: {
        backgroundColor: '#8B5CF6',
        paddingVertical: 15,
        paddingHorizontal: 20,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 10,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    galleryContainer: {
        maxHeight: 200,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 10,
        padding: 10,
    },
    audioItem: {
        backgroundColor: '#f8f9fa',
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    audioName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 5,
    },
    audioInfo: {
        fontSize: 14,
        color: '#666',
    },
    selectedContainer: {
        backgroundColor: '#e8f5e8',
        padding: 15,
        borderRadius: 10,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#4caf50',
    },
    selectedTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2e7d32',
        marginBottom: 5,
    },
    selectedName: {
        fontSize: 16,
        color: '#333',
        marginBottom: 5,
    },
    selectedInfo: {
        fontSize: 14,
        color: '#666',
    },
    playButton: {
        backgroundColor: '#4caf50',
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 20,
    },
    disabledButton: {
        backgroundColor: '#ccc',
    },
    playButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
