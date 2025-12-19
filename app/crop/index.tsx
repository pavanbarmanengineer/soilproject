import {
  StyleSheet,
  View,
  Text,
  Image,
  ScrollView,
  Animated,
  TouchableOpacity,
} from "react-native";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";

export default function CropScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 18,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 22000,
          useNativeDriver: true,
        })
      ),
    ]).start();
  }, []);

  const crops = [
    { name: "गेहूं", stage: "बुवाई", progress: 30, color: "#FFD54F" },
    { name: "धान", stage: "वृद्धि", progress: 60, color: "#81C784" },
    { name: "मक्का", stage: "फूल", progress: 75, color: "#FFB74D" },
    { name: "सरसों", stage: "पकना", progress: 90, color: "#FFF176" },
  ];

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <View style={styles.header}>
        <Link href="/(tabs)" asChild>
          <TouchableOpacity>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
        </Link>
        <Text style={styles.title}>फसल प्रबंधन</Text>
        <Ionicons name="leaf" size={24} color="#4CAF50" />
      </View>

      {/* SUN ANIMATION */}
      <Animated.View
        style={[
          styles.sunContainer,
          { transform: [{ rotate: rotation }] },
        ]}
      >
        <Ionicons name="sunny" size={80} color="#FFC107" />
      </Animated.View>

      {/* HERO */}
      <Animated.View
        style={[
          styles.heroCard,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <Image
          source={{
            uri: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop",
          }}
          style={styles.heroImage}
        />
        <View style={styles.heroOverlay}>
          <Text style={styles.heroTitle}>आपकी फसलें</Text>
          <Text style={styles.heroSubtitle}>
            स्वस्थ, सुरक्षित और बढ़ती हुई
          </Text>
        </View>
      </Animated.View>

      {/* CROPS */}
      <View style={styles.cropsSection}>
        <Text style={styles.sectionTitle}>मौसमी फसलें</Text>
        <Text style={styles.sectionSubtitle}>रबी सीजन 2024</Text>

        {crops.map((crop, index) => (
          <Animated.View
            key={index}
            style={[
              styles.cropCard,
              {
                opacity: fadeAnim,
                transform: [
                  {
                    translateY: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [30 * (index + 1), 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.cropInfo}>
              <View
                style={[
                  styles.cropIcon,
                  { backgroundColor: crop.color },
                ]}
              >
                <Ionicons name="leaf" size={22} color="#FFF" />
              </View>
              <View>
                <Text style={styles.cropName}>{crop.name}</Text>
                <Text style={styles.cropStage}>
                  अवस्था: {crop.stage}
                </Text>
              </View>
            </View>

            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${crop.progress}%`,
                      backgroundColor: crop.color,
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {crop.progress}% पूर्ण
              </Text>
            </View>
          </Animated.View>
        ))}
      </View>

      {/* TIPS */}
      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>आज के कृषि सुझाव</Text>

        <View style={styles.tipItem}>
          <Ionicons name="water" size={22} color="#2196F3" />
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>सिंचाई समय</Text>
            <Text style={styles.tipText}>
              सुबह 6–8 बजे या शाम 5–7 बजे
            </Text>
          </View>
        </View>

        <View style={styles.tipItem}>
          <Ionicons name="medical" size={22} color="#4CAF50" />
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>रोग नियंत्रण</Text>
            <Text style={styles.tipText}>
              नीम तेल का छिड़काव करें
            </Text>
          </View>
        </View>

        <View style={styles.tipItem}>
          <Ionicons name="nutrition" size={22} color="#FF9800" />
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>उर्वरक</Text>
            <Text style={styles.tipText}>
              जैविक खाद का उपयोग करें
            </Text>
          </View>
        </View>
      </View>

      {/* UPCOMING */}
      <View style={styles.upcomingCard}>
        <Text style={styles.upcomingTitle}>आगामी गतिविधियाँ</Text>

        <View style={styles.activityItem}>
          <Ionicons name="calendar" size={20} color="#2196F3" />
          <Text style={styles.activityText}>
            कल: खरपतवार नियंत्रण
          </Text>
        </View>

        <View style={styles.activityItem}>
          <Ionicons name="calendar" size={20} color="#4CAF50" />
          <Text style={styles.activityText}>
            3 दिन बाद: फसल कटाई
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: 50,
    backgroundColor: "#FFF",
  },
  title: { fontSize: 20, fontWeight: "bold", color: "#333" },

  sunContainer: { alignItems: "center", marginVertical: 20 },

  heroCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    overflow: "hidden",
    elevation: 10,
    marginBottom: 20,
  },
  heroImage: { width: "100%", height: 200 },
  heroOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 15,
  },
  heroTitle: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "bold",
  },
  heroSubtitle: { color: "#DDD", fontSize: 16 },

  cropsSection: { padding: 20 },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
  },
  sectionSubtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 20,
  },

  cropCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 3,
  },
  cropInfo: { flexDirection: "row", alignItems: "center" },
  cropIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  cropName: { fontSize: 16, fontWeight: "bold", color: "#333" },
  cropStage: { fontSize: 12, color: "#666" },

  progressContainer: { alignItems: "flex-end" },
  progressBar: {
    width: 110,
    height: 8,
    backgroundColor: "#EEE",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 5,
  },
  progressFill: { height: "100%", borderRadius: 4 },
  progressText: { fontSize: 12, color: "#666" },

  tipsCard: {
    backgroundColor: "#FFF",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    padding: 20,
    elevation: 5,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },
  tipItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  tipContent: { marginLeft: 15 },
  tipTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
  },
  tipText: { fontSize: 14, color: "#666" },

  upcomingCard: {
    backgroundColor: "#FFF",
    marginHorizontal: 20,
    marginBottom: 30,
    borderRadius: 20,
    padding: 20,
    elevation: 5,
  },
  upcomingTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  activityText: { fontSize: 14, color: "#666", marginLeft: 10 },
});
