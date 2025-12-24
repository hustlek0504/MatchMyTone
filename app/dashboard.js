import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

export default function DashboardScreen() {
  const router = useRouter();
  const [resultsExpanded, setResultsExpanded] = useState(false);

  const handleResultsClick = () => {
    setResultsExpanded(!resultsExpanded);
  };

  const handleSkincareResult = () => {
    router.push('/SkincareAnalysis/result');
  };

  const handleBack = () => {
    router.push('/home');
  };

  return (
    <LinearGradient colors={['#fffaf3', '#fbeed9']} style={styles.bg}>
      {/* Soft Grid Pattern */}
      <View style={styles.gridOverlay} pointerEvents="none">
        {Array.from({ length: Math.ceil(height / 40) }).map((_, i) => (
          <View key={`h-${i}`} style={[styles.gridLine, styles.gridLineHorizontal, { top: i * 40 }]} />
        ))}
        {Array.from({ length: Math.ceil(width / 40) }).map((_, i) => (
          <View key={`v-${i}`} style={[styles.gridLine, styles.gridLineVertical, { left: i * 40 }]} />
        ))}
      </View>
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <View style={{ height: 40 }} />

          <View style={styles.headerContainer}>
            <TouchableOpacity
              onPress={handleBack}
              style={styles.backButton}
            >
              <Ionicons name="chevron-forward" size={24} color="#2C2C2C" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Dashboard</Text>
          </View>

          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.card}>
              <View style={styles.optionsContainer}>
              {/* Results Option */}
              <View style={styles.optionSection}>
                <TouchableOpacity 
                  style={styles.mainOption} 
                  onPress={handleResultsClick}
                  activeOpacity={0.6}
                >
                  <Text style={styles.optionText}>RESULTS</Text>
                  <Ionicons 
                    name={resultsExpanded ? "chevron-up" : "chevron-down"} 
                    size={22} 
                    color="#2C2C2C" 
                  />
                </TouchableOpacity>
                <View style={styles.divider} />

                {/* Sub-options that appear when Results is expanded */}
                {resultsExpanded && (
                  <View style={styles.subOptionsContainer}>
                    <TouchableOpacity 
                      style={styles.subOption}
                      onPress={() => alert('Color Analysis Result coming soon!')}
                      activeOpacity={0.6}
                    >
                      <View style={styles.subOptionContent}>
                        <View style={styles.bulletPoint} />
                        <Text style={styles.subOptionText}>Color Analysis Result</Text>
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={styles.subOption}
                      onPress={handleSkincareResult}
                      activeOpacity={0.6}
                    >
                      <View style={styles.subOptionContent}>
                        <View style={styles.bulletPoint} />
                        <Text style={styles.subOptionText}>Skincare Analysis Result</Text>
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={styles.subOption}
                      onPress={() => alert('Body Analysis Result coming soon!')}
                      activeOpacity={0.6}
                    >
                      <View style={styles.subOptionContent}>
                        <View style={styles.bulletPoint} />
                        <Text style={styles.subOptionText}>Body Analysis Result</Text>
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={styles.subOption}
                      onPress={() => router.push('/FaceAnalysis/result')}
                      activeOpacity={0.6}
                    >
                      <View style={styles.subOptionContent}>
                        <View style={styles.bulletPoint} />
                        <Text style={styles.subOptionText}>Face Analysis Result</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {/* About Us Option - appears below Results (and its sub-options if expanded) */}
              <View style={styles.optionSection}>
                <TouchableOpacity 
                  style={styles.mainOption}
                  onPress={() => router.push('/about')}
                  activeOpacity={0.6}
                >
                  <Text style={styles.optionText}>ABOUT US</Text>
                </TouchableOpacity>
                <View style={styles.divider} />
              </View>
            </View>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
  },
  safe: { 
    flex: 1, 
    backgroundColor: "#FFF8E7" 
  },
  container: { 
    flex: 1, 
    padding: 20 
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: { 
    fontSize: 23, 
    fontWeight: "700", 
    color: "#2C2C2C" 
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 18,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  optionsContainer: {
    gap: 24,
  },
  optionSection: {
    marginBottom: 0,
  },
  mainOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 4,
  },
  optionText: {
    color: '#2C2C2C',
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(184, 144, 24, 0.2)',
    marginLeft: 4,
  },
  subOptionsContainer: {
    marginTop: 8,
    marginLeft: 24,
    gap: 4,
    paddingVertical: 8,
  },
  subOption: {
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  subOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bulletPoint: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#b89018',
    marginRight: 16,
  },
  subOptionText: {
    color: '#5a4a3a',
    fontSize: 18,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  gridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: 'rgba(184, 144, 24, 0.08)',
  },
  gridLineHorizontal: {
    width: '100%',
    height: 1,
  },
  gridLineVertical: {
    height: '100%',
    width: 1,
  },
});


