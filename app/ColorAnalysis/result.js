import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

// Color season definitions
const COLOR_SEASONS = {
  spring: {
    name: 'Spring',
    description: 'Warm and bright colors that complement your golden undertones',
    colors: ['#FF6B6B', '#FFD93D', '#6BCF7F', '#4ECDC4', '#95E1D3', '#F38181', '#AA96DA', '#FCBAD3'],
    undertone: 'Warm',
    bestColors: ['Coral', 'Peach', 'Salmon', 'Golden Yellow', 'Mint Green', 'Turquoise', 'Warm Pink'],
    avoidColors: ['Deep Navy', 'Black', 'Cool Gray', 'Burgundy'],
  },
  summer: {
    name: 'Summer',
    description: 'Cool and soft colors that enhance your cool undertones',
    colors: ['#A8E6CF', '#FFD3A5', '#FD9853', '#A8A8A8', '#C7CEEA', '#B5EAD7', '#FFB6C1', '#DDA0DD'],
    undertone: 'Cool',
    bestColors: ['Powder Blue', 'Lavender', 'Rose', 'Soft Pink', 'Mint', 'Dusty Blue', 'Mauve'],
    avoidColors: ['Orange', 'Golden Yellow', 'Warm Brown', 'Olive Green'],
  },
  autumn: {
    name: 'Autumn',
    description: 'Warm and rich colors that bring out your earthy tones',
    colors: ['#8B4513', '#CD853F', '#D2691E', '#B22222', '#228B22', '#8B7355', '#A0522D', '#DAA520'],
    undertone: 'Warm',
    bestColors: ['Burnt Orange', 'Olive Green', 'Mustard', 'Rust', 'Terracotta', 'Camel', 'Burgundy'],
    avoidColors: ['Bright Pink', 'Cool Blue', 'Pure White', 'Pastels'],
  },
  winter: {
    name: 'Winter',
    description: 'Cool and bold colors that create striking contrast',
    colors: ['#000080', '#8B0000', '#191970', '#4B0082', '#006400', '#000000', '#FFFFFF', '#FF1493'],
    undertone: 'Cool',
    bestColors: ['Navy', 'Royal Blue', 'Pure White', 'Black', 'Hot Pink', 'Emerald Green', 'Magenta'],
    avoidColors: ['Beige', 'Warm Brown', 'Orange', 'Golden Yellow'],
  },
};

// Simple color analysis function (simulates analysis)
function analyzeColorSeason(photoUri) {
  // In a real implementation, you would analyze the image pixels
  // For now, we'll use a simple algorithm based on the image
  // This is a placeholder - you can enhance it with actual image processing
  
  // Simulate analysis with some randomness based on photo URI
  const hash = photoUri.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const seasonIndex = hash % 4;
  
  const seasons = ['spring', 'summer', 'autumn', 'winter'];
  return seasons[seasonIndex];
}

export default function ResultScreen() {
  const router = useRouter();
  const { photoUri } = useLocalSearchParams();
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [colorSeason, setColorSeason] = useState(null);
  const [analysisComplete, setAnalysisComplete] = useState(false);

  useEffect(() => {
    if (photoUri) {
      // Simulate analysis process
      setTimeout(() => {
        const season = analyzeColorSeason(photoUri);
        setColorSeason(season);
        setIsAnalyzing(false);
        setAnalysisComplete(true);
      }, 2000); // 2 second delay to show loading
    }
  }, [photoUri]);

  const handleRetake = () => {
    router.replace('/ColorAnalysis/camera');
  };

  const handleDone = () => {
    router.replace('/home');
  };

  if (!photoUri) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No photo found</Text>
          <TouchableOpacity style={styles.button} onPress={() => router.back()}>
            <Text style={styles.buttonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <LinearGradient colors={['#fffaf3', '#fbeed9']} style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Color Analysis</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Photo Display */}
          <View style={styles.photoContainer}>
            <Image source={{ uri: photoUri }} style={styles.photo} resizeMode="cover" />
          </View>

          {isAnalyzing ? (
            <View style={styles.analyzingContainer}>
              <ActivityIndicator size="large" color="#b89018" />
              <Text style={styles.analyzingText}>Analyzing your skin tones...</Text>
              <Text style={styles.analyzingSubtext}>This may take a few seconds</Text>
            </View>
          ) : analysisComplete && colorSeason ? (
            <>
              {/* Result Card */}
              <View style={styles.resultCard}>
                <View style={styles.resultHeader}>
                  <Text style={styles.resultTitle}>Your Color Season</Text>
                  <View style={[styles.seasonBadge, styles[`${colorSeason}Badge`]]}>
                    <Text style={styles.seasonName}>{COLOR_SEASONS[colorSeason].name}</Text>
                  </View>
                </View>
                
                <Text style={styles.undertoneText}>
                  Undertone: <Text style={styles.undertoneValue}>{COLOR_SEASONS[colorSeason].undertone}</Text>
                </Text>
                
                <Text style={styles.description}>{COLOR_SEASONS[colorSeason].description}</Text>
              </View>

              {/* Color Palette */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Your Best Colors</Text>
                <View style={styles.colorPalette}>
                  {COLOR_SEASONS[colorSeason].colors.map((color, index) => (
                    <View
                      key={index}
                      style={[styles.colorSwatch, { backgroundColor: color }]}
                    />
                  ))}
                </View>
              </View>

              {/* Best Colors List */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Recommended Colors</Text>
                <View style={styles.colorList}>
                  {COLOR_SEASONS[colorSeason].bestColors.map((color, index) => (
                    <View key={index} style={styles.colorItem}>
                      <View style={styles.colorDot} />
                      <Text style={styles.colorItemText}>{color}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Colors to Avoid */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Colors to Avoid</Text>
                <View style={styles.colorList}>
                  {COLOR_SEASONS[colorSeason].avoidColors.map((color, index) => (
                    <View key={index} style={styles.colorItem}>
                      <Ionicons name="close-circle" size={20} color="#ff6b6b" />
                      <Text style={[styles.colorItemText, styles.avoidText]}>{color}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Tips */}
              <View style={styles.tipsCard}>
                <Ionicons name="bulb-outline" size={24} color="#b89018" />
                <Text style={styles.tipsTitle}>Pro Tips</Text>
                <Text style={styles.tipsText}>
                  • Wear these colors near your face for maximum impact{'\n'}
                  • Mix and match within your color palette{'\n'}
                  • Accessories in your colors can elevate any outfit
                </Text>
              </View>
            </>
          ) : null}
        </ScrollView>

        {/* Action Buttons */}
        {analysisComplete && (
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.secondaryButton} onPress={handleRetake}>
              <Ionicons name="camera-outline" size={20} color="#b89018" />
              <Text style={styles.secondaryButtonText}>Retake</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primaryButton} onPress={handleDone}>
              <Text style={styles.primaryButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  photoContainer: {
    width: width * 0.9,
    height: width * 1.1,
    alignSelf: 'center',
    marginTop: 20,
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  analyzingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  analyzingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 20,
  },
  analyzingSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  resultCard: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#333',
  },
  seasonBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  springBadge: {
    backgroundColor: '#FFE5B4',
  },
  summerBadge: {
    backgroundColor: '#E0E7FF',
  },
  autumnBadge: {
    backgroundColor: '#FED7AA',
  },
  winterBadge: {
    backgroundColor: '#DBEAFE',
  },
  seasonName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  undertoneText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  undertoneValue: {
    fontWeight: '700',
    color: '#b89018',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
  },
  colorPalette: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorSwatch: {
    width: (width - 80) / 4,
    height: (width - 80) / 4,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  colorList: {
    gap: 12,
  },
  colorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.6)',
    padding: 12,
    borderRadius: 12,
  },
  colorDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#b89018',
    marginRight: 12,
  },
  colorItemText: {
    fontSize: 16,
    color: '#333',
  },
  avoidText: {
    color: '#666',
    textDecorationLine: 'line-through',
  },
  tipsCard: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginTop: 12,
    marginBottom: 12,
  },
  tipsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(184,144,24,0.1)',
    borderWidth: 2,
    borderColor: '#b89018',
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#b89018',
  },
  primaryButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#b89018',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#b89018',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
