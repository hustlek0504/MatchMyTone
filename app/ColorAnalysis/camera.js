import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  Alert,
  Platform,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
let FaceDetector;
try {
  FaceDetector = require('expo-face-detector');
} catch (e) {
  console.warn('FaceDetector not available:', e);
  FaceDetector = null;
}
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
// File saving will use the photo URI directly

const { width, height } = Dimensions.get('window');

// Camera preview dimensions (rounded rectangle)
const PREVIEW_WIDTH = width * 0.9;
const PREVIEW_HEIGHT = PREVIEW_WIDTH * 1.2;
const PREVIEW_TOP = height * 0.15;

// Oval guide dimensions (centered in preview)
const OVAL_WIDTH = PREVIEW_WIDTH * 0.7;
const OVAL_HEIGHT = OVAL_WIDTH * 1.2;
const OVAL_CENTER_X = PREVIEW_WIDTH / 2;
const OVAL_CENTER_Y = PREVIEW_HEIGHT / 2;

export default function CameraScreen() {
  const router = useRouter();
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  
  // Validation states
  const [lightingValid, setLightingValid] = useState(false);
  const [expressionValid, setExpressionValid] = useState(false);
  const [alignmentValid, setAlignmentValid] = useState(false);
  
  // Countdown state
  const [countdown, setCountdown] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const countdownIntervalRef = useRef(null);
  const countdownTimeoutRef = useRef(null);
  
  // Face tracking for stability
  const previousFaceRef = useRef(null);
  const stableFramesRef = useRef(0);
  
  // Countdown animation
  const countdownScale = useRef(new Animated.Value(1)).current;
  const countdownOpacity = useRef(new Animated.Value(1)).current;
  
  // Refs for countdown functions to avoid circular dependencies
  const startCountdownRef = useRef(() => {});
  const stopCountdownRef = useRef(() => {});
  const capturePhotoRef = useRef(() => {});

  // Face detection handler
  const handleFacesDetected = useCallback(({ faces }) => {
    if (isCapturing || countdown !== null) return;
    
    // Reset validations
    let newLightingValid = false;
    let newExpressionValid = false;
    let newAlignmentValid = false;
    
    // Must detect exactly one face
    if (!faces || faces.length !== 1) {
      setLightingValid(false);
      setExpressionValid(false);
      setAlignmentValid(false);
      stableFramesRef.current = 0;
      return;
    }
    
    const face = faces[0];
    
    // Check face stability (prevent shaking)
    if (previousFaceRef.current && face.bounds) {
      const prevFace = previousFaceRef.current;
      const movement = Math.sqrt(
        Math.pow(face.bounds.origin.x - prevFace.bounds.origin.x, 2) +
        Math.pow(face.bounds.origin.y - prevFace.bounds.origin.y, 2)
      );
      
      if (movement > 30) {
        // Face moved too much, reset stability
        stableFramesRef.current = 0;
      } else {
        stableFramesRef.current += 1;
      }
    }
    
    previousFaceRef.current = {
      bounds: face.bounds ? { ...face.bounds } : null,
      landmarks: face.landmarks ? [...face.landmarks] : [],
    };
    
    // Need stable face for at least 3 frames
    if (stableFramesRef.current < 3) {
      setLightingValid(false);
      setExpressionValid(false);
      setAlignmentValid(false);
      return;
    }
    
    if (!face.bounds || !face.landmarks || face.landmarks.length === 0) {
      setLightingValid(false);
      setExpressionValid(false);
      setAlignmentValid(false);
      return;
    }
    
    // 1. ALIGNMENT VALIDATION
    // Check if face is centered and properly sized within the oval
    const faceCenterX = face.bounds.origin.x + face.bounds.size.width / 2;
    const faceCenterY = face.bounds.origin.y + face.bounds.size.height / 2;
    
    // Convert to preview coordinates (face detection uses image coordinates)
    const previewFaceCenterX = (faceCenterX / PREVIEW_WIDTH) * PREVIEW_WIDTH;
    const previewFaceCenterY = (faceCenterY / PREVIEW_HEIGHT) * PREVIEW_HEIGHT;
    
    // Check if face center is near oval center
    const centerDistance = Math.sqrt(
      Math.pow(previewFaceCenterX - OVAL_CENTER_X, 2) +
      Math.pow(previewFaceCenterY - OVAL_CENTER_Y, 2)
    );
    
    // Check if face fits within oval bounds
    const faceWidth = face.bounds.size.width;
    const faceHeight = face.bounds.size.height;
    const faceFitsWidth = faceWidth < OVAL_WIDTH * 0.9;
    const faceFitsHeight = faceHeight < OVAL_HEIGHT * 0.9;
    const faceCentered = centerDistance < OVAL_WIDTH * 0.2;
    
    newAlignmentValid = faceFitsWidth && faceFitsHeight && faceCentered;
    
    // 2. EXPRESSION VALIDATION
    // Check for neutral expression using landmarks
    const landmarks = face.landmarks;
    
    // Find key landmarks by type
    const leftEye = landmarks.find(l => l.type === 'leftEye');
    const rightEye = landmarks.find(l => l.type === 'rightEye');
    const mouth = landmarks.find(l => l.type === 'mouth');
    const leftMouth = landmarks.find(l => l.type === 'leftMouth');
    const rightMouth = landmarks.find(l => l.type === 'rightMouth');
    const bottomMouth = landmarks.find(l => l.type === 'bottomMouth');
    
    if (leftEye && rightEye && mouth && leftMouth && rightMouth && bottomMouth) {
      // Check if eyes are open (simplified check)
      const eyesOpen = true; // Assume open if detected
      
      // Check mouth is closed (no smile, no open mouth)
      const mouthWidth = Math.abs(leftMouth.position.x - rightMouth.position.x);
      const mouthHeight = Math.abs(mouth.position.y - bottomMouth.position.y);
      const mouthRatio = mouthHeight / mouthWidth;
      
      // Neutral expression: mouth should be relatively closed
      const isNeutral = mouthRatio < 0.25 && mouthRatio > 0.05;
      
      newExpressionValid = eyesOpen && isNeutral;
    } else {
      newExpressionValid = false;
    }
    
    // 3. LIGHTING VALIDATION
    // Check face size and detection confidence as proxy for lighting
    if (face.bounds && face.bounds.size) {
      const faceArea = face.bounds.size.width * face.bounds.size.height;
      const previewArea = PREVIEW_WIDTH * PREVIEW_HEIGHT;
      const faceRatio = faceArea / previewArea;
      
      // Face should be reasonably sized (not too small = good lighting)
      // And detection should be confident
      const hasGoodLighting = faceRatio > 0.12 && faceRatio < 0.6 && 
                              (face.detectionConfidence || 0.8) > 0.6;
      newLightingValid = hasGoodLighting;
    }
    
    // Update validation states
    setLightingValid(newLightingValid);
    setExpressionValid(newExpressionValid);
    setAlignmentValid(newAlignmentValid);
    
    // Start countdown if all validations pass
    if (newLightingValid && newExpressionValid && newAlignmentValid) {
      setCountdown((prev) => {
        if (prev === null && !isCapturing) {
          // Start countdown after state update
          setTimeout(() => {
            startCountdownRef.current();
          }, 0);
        }
        return prev;
      });
    } else {
      // Stop countdown if any validation fails
      setCountdown((prev) => {
        if (prev !== null) {
          stopCountdownRef.current();
        }
        return null;
      });
    }
  }, [countdown, isCapturing]);

  const capturePhoto = useCallback(async () => {
    if (!cameraRef.current || isCapturing) return;
    
    try {
      setIsCapturing(true);
      stopCountdownRef.current();
      
      const photoData = await cameraRef.current.takePictureAsync({
        quality: 0.9,
        base64: false,
        skipProcessing: false,
      });

      if (photoData && photoData.uri) {
        // Navigate to result screen with photo URI
        router.push({
          pathname: '/ColorAnalysis/result',
          params: { photoUri: photoData.uri },
        });
      }
    } catch (error) {
      console.log('Error capturing photo:', error);
      Alert.alert('Error', 'Failed to capture photo. Please try again.');
      setIsCapturing(false);
    }
  }, [isCapturing, router]);

  const startCountdown = useCallback(() => {
    if (isCapturing) return;
    
    setCountdown(3);
    
    // Animate countdown number
    const animateCountdown = (num) => {
      Animated.sequence([
        Animated.parallel([
          Animated.timing(countdownScale, {
            toValue: 1.3,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(countdownOpacity, {
            toValue: 0.5,
            duration: 200,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(countdownScale, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(countdownOpacity, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    };
    
    animateCountdown(3);
    
    let currentCount = 3;
    countdownIntervalRef.current = setInterval(() => {
      currentCount -= 1;
      if (currentCount <= 0) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
        setCountdown(null);
        // Check validations before capturing
        setLightingValid((light) => {
          setExpressionValid((expr) => {
            setAlignmentValid((align) => {
              if (light && expr && align) {
                capturePhotoRef.current();
              }
              return align;
            });
            return expr;
          });
          return light;
        });
      } else {
        setCountdown(currentCount);
        animateCountdown(currentCount);
      }
    }, 1000);
  }, [isCapturing]);
  
  // Assign to ref
  startCountdownRef.current = startCountdown;

  const stopCountdown = useCallback(() => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (countdownTimeoutRef.current) {
      clearTimeout(countdownTimeoutRef.current);
      countdownTimeoutRef.current = null;
    }
    setCountdown(null);
    countdownScale.setValue(1);
    countdownOpacity.setValue(1);
  }, []);
  
  // Assign to ref
  stopCountdownRef.current = stopCountdown;

  const handleBack = () => {
    stopCountdown();
    router.back();
  };

  // Assign refs in useEffect to avoid render issues
  useEffect(() => {
    capturePhotoRef.current = capturePhoto;
  }, [capturePhoto]);

  useEffect(() => {
    return () => {
      stopCountdown();
    };
  }, []);

  if (!permission) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.permissionContainer}>
            <Text style={styles.permissionText}>Requesting camera permission...</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <SafeAreaView style={styles.safeArea}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.permissionContainer}>
            <Ionicons name="camera-outline" size={64} color="#FFFFFF" style={styles.permissionIcon} />
            <Text style={styles.permissionTitle}>Camera Permission Required</Text>
            <Text style={styles.permissionText}>
              We need access to your camera to take a selfie for color analysis.
            </Text>
            <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
              <Text style={styles.permissionButtonText}>Grant Permission</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea}>
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Validation Indicators - Only show if FaceDetector is available */}
        {FaceDetector && (
          <View style={styles.indicatorsContainer}>
            <View style={styles.indicator}>
              <Ionicons
                name={lightingValid ? "checkmark-circle" : "checkmark-circle-outline"}
                size={20}
                color={lightingValid ? "#4CAF50" : "#808080"}
              />
              <Text style={[styles.indicatorText, lightingValid && styles.indicatorTextValid]}>
                Make sure there is good lighting
              </Text>
            </View>
            
            <View style={styles.indicator}>
              <Ionicons
                name={expressionValid ? "checkmark-circle" : "checkmark-circle-outline"}
                size={20}
                color={expressionValid ? "#4CAF50" : "#808080"}
              />
              <Text style={[styles.indicatorText, expressionValid && styles.indicatorTextValid]}>
                Keep neutral expressions
              </Text>
            </View>
            
            <View style={styles.indicator}>
              <Ionicons
                name={alignmentValid ? "checkmark-circle" : "checkmark-circle-outline"}
                size={20}
                color={alignmentValid ? "#4CAF50" : "#808080"}
              />
              <Text style={[styles.indicatorText, alignmentValid && styles.indicatorTextValid]}>
                Align your face within the frame
              </Text>
            </View>
          </View>
        )}
        
        {/* Simple instruction if FaceDetector not available */}
        {!FaceDetector && (
          <View style={styles.indicatorsContainer}>
            <Text style={styles.simpleInstruction}>
              Position your face in the center and tap the capture button
            </Text>
          </View>
        )}

        {/* Camera Preview Container */}
        <View style={styles.previewContainer}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing="front"
            mode="picture"
            onCameraReady={() => {
              // Reset states when camera is ready
              setLightingValid(false);
              setExpressionValid(false);
              setAlignmentValid(false);
              stableFramesRef.current = 0;
            }}
            {...(FaceDetector && {
              faceDetectorSettings: {
                mode: FaceDetector.FaceDetectorMode.fast,
                detectLandmarks: FaceDetector.FaceDetectorLandmarks.all,
                runClassifications: FaceDetector.FaceDetectorClassifications.all,
                minDetectionInterval: 100,
                tracking: true,
              },
              onFacesDetected: handleFacesDetected,
            })}
          >
            {/* Oval Guide Overlay */}
            <View style={styles.overlay}>
              <View style={styles.ovalGuide} />
              
              {/* Helper Text */}
              <Text style={styles.helperText}>
                {FaceDetector ? 'Align your face inside the oval' : 'Tap to capture'}
              </Text>
              
              {/* Manual Capture Button if FaceDetector not available */}
              {!FaceDetector && (
                <TouchableOpacity
                  style={styles.captureButton}
                  onPress={() => {
                    if (!isCapturing) {
                      capturePhoto();
                    }
                  }}
                  disabled={isCapturing}
                >
                  <View style={styles.captureButtonInner} />
                </TouchableOpacity>
              )}
              
              {/* Countdown Overlay */}
              {countdown !== null && (
                <Animated.View
                  style={[
                    styles.countdownContainer,
                    {
                      transform: [{ scale: countdownScale }],
                      opacity: countdownOpacity,
                    },
                  ]}
                >
                  <Text style={styles.countdownText}>{countdown}</Text>
                </Animated.View>
              )}
            </View>
          </CameraView>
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
    top: Platform.OS === 'ios' ? 50 : 20,
    left: 20,
    zIndex: 10,
    padding: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  permissionIcon: {
    marginBottom: 20,
    opacity: 0.8,
  },
  permissionTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
  },
  permissionText: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    opacity: 0.8,
    marginBottom: 32,
    lineHeight: 24,
  },
  permissionButton: {
    backgroundColor: '#8B5CF6',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  indicatorsContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 30,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 50,
    zIndex: 5,
  },
  indicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  indicatorText: {
    fontSize: 14,
    color: '#808080',
    marginLeft: 8,
  },
  indicatorTextValid: {
    color: '#4CAF50',
  },
  simpleInstruction: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  previewContainer: {
    width: PREVIEW_WIDTH,
    height: PREVIEW_HEIGHT,
    alignSelf: 'center',
    marginTop: PREVIEW_TOP,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  ovalGuide: {
    width: OVAL_WIDTH,
    height: OVAL_HEIGHT,
    borderRadius: OVAL_HEIGHT / 2,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.6)',
    borderStyle: 'solid',
  },
  helperText: {
    position: 'absolute',
    bottom: 40,
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  countdownContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -50,
    marginTop: -50,
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countdownText: {
    fontSize: 72,
    fontWeight: 'bold',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  captureButton: {
    position: 'absolute',
    bottom: 40,
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
  },
});
