import React, { useMemo } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

// Import skin type images (use project-relative paths so Metro can resolve them)
import oilyImg from "../../../assets/oily.png";
import dryImg from "../../../assets/dry.png";
import combinationImg from "../../../assets/combination.png";
import normalImg from "../../../assets/normal.png";
import sensitiveImg from "../../../assets/sensitive.png";

// Skin type mapping: A=Oily, B=Dry, C=Combination, D=Normal, E=Sensitive
const SKIN_TYPES = {
  A: { label: "Oily", name: "Oily Skin", image: oilyImg },
  B: { label: "Dry", name: "Dry Skin", image: dryImg },
  C: { label: "Combination", name: "Combination Skin", image: combinationImg },
  D: { label: "Normal", name: "Normal Skin", image: normalImg },
  E: { label: "Sensitive", name: "Sensitive Skin", image: sensitiveImg },
};

// Skin type descriptions
const SKIN_TYPE_DESCRIPTIONS = {
  A: "Oily skin produces excess oil, making the face appear shiny. It often has enlarged pores and is more prone to acne and breakouts. This skin type needs oil-controlling and balancing care.",
  B: "Dry skin lacks natural oils and moisture, causing it to feel tight and rough. It may appear dull, flaky, or irritated at times. This skin type needs deep hydration and nourishment.",
  C: "Combination skin has both oily and dry areas on the face. The T-zone is usually oily, while the cheeks remain dry or normal. This skin type requires balanced care for different areas.",
  D: "Normal skin is well balanced with the right amount of oil and moisture. It feels smooth and comfortable with an even texture. This skin type has minimal imperfections and is easy to maintain.",
  E: "Sensitive skin reacts easily to products and environmental factors. It may experience redness, itching, or irritation. This skin type requires gentle and soothing care.",
};

/**
 * Determines skin type based on answer counts with tie-breaking rules
 * 
 * Mapping: A=Oily, B=Dry, C=Combination, D=Normal, E=Sensitive
 * 
 * Tie-breaking rules (when counts are equal):
 * 1. If all equal → Combination (C)
 * 2. Combination (C) beats: Oily (A), Dry (B), Normal (D), Sensitive (E)
 * 3. Oily (A) beats: Sensitive (E), Normal (D)
 *    Special: Oily + Dry tie → Combination (C)
 * 4. Sensitive (E) beats: Normal (D), Dry (B) - but loses to Combination and Oily
 * 5. Dry (B) beats: Normal (D) - but loses to Combination, Sensitive, Oily
 * 6. Normal (D) loses to everyone
 */
function determineSkinType(counts) {
  const { A, B, C, D, E } = counts;
  
  // If all counts are equal, prefer Combination
  if (A === B && B === C && C === D && D === E) {
    return 'C';
  }

  // Find the maximum count
  const maxCount = Math.max(A, B, C, D, E);
  
  // Find all types that have the maximum count
  const topTypes = [];
  if (A === maxCount) topTypes.push('A');
  if (B === maxCount) topTypes.push('B');
  if (C === maxCount) topTypes.push('C');
  if (D === maxCount) topTypes.push('D');
  if (E === maxCount) topTypes.push('E');

  // If only one type has the max count, return it
  if (topTypes.length === 1) {
    return topTypes[0];
  }

  // Apply tie-breaking rules when multiple types are tied for the highest count
  
  // Special case 1: Oily + Dry tie (2-way or more) → Combination
  if (topTypes.includes('A') && topTypes.includes('B')) {
    return 'C';
  }

  // Rule 1 & 2: Combination beats everyone (highest priority)
  if (topTypes.includes('C')) {
    return 'C';
  }

  // Rule 3: Oily beats Sensitive and Normal
  if (topTypes.includes('A')) {
    return 'A';
  }

  // Rule 4: Sensitive beats Normal and Dry (but we've already handled Combination and Oily)
  if (topTypes.includes('E')) {
    return 'E';
  }

  // Rule 5: Dry beats Normal
  if (topTypes.includes('B')) {
    return 'B';
  }

  // Rule 6: Normal loses to everyone (shouldn't reach here if others are tied)
  return 'D';
}

export default function ResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const answersParam = params.answers;

  const skinType = useMemo(() => {
    if (!answersParam) return null;

    try {
      const answers = typeof answersParam === 'string' ? JSON.parse(answersParam) : answersParam;

      // Count answers for each skin type
    const counts = { A: 0, B: 0, C: 0, D: 0, E: 0 };
    
      Object.values(answers).forEach((answer) => {
        // Answer is an object with a 'label' property (like { label: 'A', text: '...' })
        if (answer && typeof answer === 'object' && answer.label) {
          const key = answer.label;
          if (key && counts.hasOwnProperty(key)) {
            counts[key]++;
          }
      }
    });

      return determineSkinType(counts);
    } catch (error) {
      console.error('Error processing answers:', error);
      return null;
    }
  }, [answersParam]);

  if (!skinType) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const skinTypeInfo = SKIN_TYPES[skinType];
  const description = SKIN_TYPE_DESCRIPTIONS[skinType];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>𝑯𝒆𝒓𝒆 𝒂𝒓𝒆 𝒚𝒐𝒖𝒓 𝒓𝒆𝒔𝒖𝒍𝒕𝒔! 🎉</Text>
        <Text style={styles.subtitle}>
          As per the answers you provided, your skin type analysis result is:
        </Text>
      </View>

      {/* ⭐ SKIN TYPE CARD */}
      <View style={[styles.highlightBox, { backgroundColor: "#FCEEC0" }]}>
        {/* Left side - Image */}
        <View style={styles.imageContainer}>
          <View style={styles.imagePlaceholder}>
            <Image source={skinTypeInfo.image} style={styles.skinImage} resizeMode="contain" />
          </View>
        </View>

        {/* Right side - Content */}
        <View style={styles.contentContainer}>
          <Text style={styles.shapeLabel}>𝐒𝐊𝐈𝐍 𝐓𝐘𝐏𝐄</Text>

          <View style={{ height: 10 }} />

          <Text style={styles.shapeName}>
            {skinTypeInfo.name}
          </Text>

          <View style={{ height: 10 }} />

          {/* ⭐ Description */}
          <Text style={styles.shapeDesc}>{description}</Text>
              </View>
            </View>

      <TouchableOpacity 
        style={styles.button} 
        onPress={() => router.push('/SkincareAnalysis')}
      >
          <Text style={styles.buttonText}>Retake Quiz</Text>
        </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8E7',
  },
  content: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2C2C2C',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B6B6B',
    marginBottom: 10,
  },
  highlightBox: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  imageContainer: {
    marginRight: 20,
  },
  imagePlaceholder: {
    width: 120,
    height: 150,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(164, 107, 57, 0.2)",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  skinImage: {
    width: "100%",
    height: "100%",
  },
  contentContainer: {
    flex: 1,
  },
  shapeLabel: {
    color: "#A46B39",
    fontSize: 13,
    fontWeight: "600"
  },
  shapeName: {
    fontSize: 24,
    fontWeight: "800",
    color: "#C24C4A"
  },
  shapeDesc: {
    color: "#4F4F4F",
    fontSize: 15,
    lineHeight: 22,
    width: "100%"
  },
  button: {
    backgroundColor: '#D67C73',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B6B6B',
    textAlign: 'center',
    marginTop: 50,
  },
});
