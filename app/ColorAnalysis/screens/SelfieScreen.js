import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  StatusBar,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width, height } = Dimensions.get('window');

const instructions = [
  '1. Stand in good light',
  '2. Remove glasses & makeup',
  '3. Keep your face straight',
];

export default function SelfieScreen() {
  const router = useRouter();
  const [currentInstructionIndex, setCurrentInstructionIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      // Fade out
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: -20,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Update index
        setCurrentInstructionIndex((prev) => (prev + 1) % instructions.length);
        
        // Reset position
        slideAnim.setValue(20);
        
        // Fade in
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start();
      });
    }, 2000); // Change every 2 seconds

    return () => clearInterval(interval);
  }, [fadeAnim, slideAnim]);

  const handleTakeSelfie = () => {
    // Navigate to next page (will be defined later)
    router.push('/ColorAnalysis/camera');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea}>
        {/* Back Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Main Content */}
        <View style={styles.content}>
          {/* Title */}
          <Text style={styles.title}>
            Let's analyze your skin{'\n'}with a well-lit selfie
          </Text>

          {/* Selfie Image */}
          <View style={styles.imageContainer}>
            <View style={styles.imagePlaceholder}>
              <Image
                source={require('../../../assets/color1.png')}
                style={styles.selfieImage}
                resizeMode="cover"
              />
            </View>
          </View>

          {/* Rotating Instructions */}
          <View style={styles.instructionContainer}>
            <Animated.View
              style={[
                styles.instructionWrapper,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <Text style={styles.instruction}>
                {instructions[currentInstructionIndex]}
              </Text>
            </Animated.View>
          </View>

          {/* Take a selfie Button */}
          <TouchableOpacity
            style={styles.takeSelfieButton}
            onPress={handleTakeSelfie}
            activeOpacity={0.8}
          >
            <Ionicons name="camera" size={24} color="#FFFFFF" style={styles.cameraIcon} />
            <Text style={styles.takeSelfieText}>Take a selfie</Text>
          </TouchableOpacity>

          {/* Privacy Statement */}
          <View style={styles.privacyContainer}>
            <Ionicons name="lock-closed" size={14} color="#FFFFFF" style={styles.lockIcon} />
            <Text style={styles.privacyText}>
              Your selfie is processed securely, used only for analysis, and never stored or shared.
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  safeArea: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    padding: 8,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 80,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 32,
  },
  imageContainer: {
    width: width * 0.85,
    aspectRatio: 0.75,
    marginBottom: 30,
  },
  imagePlaceholder: {
    flex: 1,
    backgroundColor: '#2A2A2A',
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  selfieImage: {
    width: '100%',
    height: '100%',
  },
  instructionContainer: {
    height: 30,
    marginBottom: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionWrapper: {
    position: 'absolute',
  },
  instruction: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  takeSelfieButton: {
    backgroundColor: '#8B5CF6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    width: width * 0.85,
    marginBottom: 20,
  },
  cameraIcon: {
    marginRight: 8,
  },
  takeSelfieText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  privacyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  lockIcon: {
    marginRight: 6,
  },
  privacyText: {
    color: '#FFFFFF',
    fontSize: 12,
    textAlign: 'center',
    opacity: 0.7,
    flex: 1,
  },
});

