import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  Animated,
  ScrollView,
} from "react-native";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";

export default function SoilDashboard() {
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 18,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // मिट्टी स्वास्थ्य डेटा - आइकन और स्पष्ट स्टेटस के साथ
  const soilHealthData = [
    { label: "pH स्तर", value: "6.8", status: "उत्तम", color: "#2E7D32", icon: "leaf", desc: "फसल के लिए बहुत अच्छा" },
    { label: "नाइट्रोजन", value: "240 kg/ha", status: "अधिक", color: "#EF6C00", icon: "trending-up", desc: "थोड़ा कम करें" },
    { label: "फॉस्फोरस", value: "45 ppm", status: "मध्यम", color: "#F9A825", icon: "swap-vertical", desc: "सामान्य स्थिति" },
    { label: "पोटाश", value: "180 ppm", status: "उत्तम", color: "#2E7D32", icon: "leaf", desc: "आदर्श मात्रा" },
  ];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        {/* हेडर सेक्शन */}
        <View style={styles.header}>
          <Link href="/(tabs)" asChild>
            <TouchableOpacity style={styles.backButton}>
              <Ionicons name="arrow-back" size={26} color="#1B5E20" />
            </TouchableOpacity>
          </Link>
          <View style={styles.headerTitleContainer}>
            <Ionicons name="analytics" size={28} color="#1B5E20" />
            <Text style={styles.title}>मेरी मिट्टी का हाल</Text>
          </View>
          <TouchableOpacity style={styles.helpButton}>
            <Ionicons name="help-circle" size={26} color="#1B5E20" />
          </TouchableOpacity>
        </View>

        {/* मुख्य स्टेटस कार्ड */}
        <Animated.View
          style={[
            styles.mainStatusCard,
            { transform: [{ scale: scaleAnim }], opacity: fadeAnim },
          ]}
        >
          <Image
            source={{
              uri: "https://images.unsplash.com/photo-1597259849173-1c3c2c7c45b5?w=800&auto=format&fit=crop",
            }}
            style={styles.soilImage}
          />
          <View style={styles.soilOverlay}>
            <Text style={styles.soilText}>आपकी मिट्टी स्वस्थ है! 🌱</Text>
            <Text style={styles.soilSubtext}>अगला कदम: हल्की सिंचाई करें</Text>
            <View style={styles.overlayRating}>
              <Ionicons name="star" size={16} color="#FFD700" />
              <Ionicons name="star" size={16} color="#FFD700" />
              <Ionicons name="star" size={16} color="#FFD700" />
              <Ionicons name="star" size={16} color="#FFD700" />
              <Ionicons name="star-half" size={16} color="#FFD700" />
              <Text style={styles.ratingText}> 4.5/5</Text>
            </View>
          </View>
        </Animated.View>

        {/* मिट्टी स्वास्थ्य संकेतक - ग्रिड व्यू में */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>मिट्टी की सेहत</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>सभी देखें</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.sectionSubtitle}>सभी पैमानों पर आपकी मिट्टी का विश्लेषण</Text>

          <View style={styles.statsGrid}>
            {soilHealthData.map((item, index) => (
              <Animated.View
                key={index}
                style={[
                  styles.statCard,
                  {
                    opacity: fadeAnim,
                    transform: [
                      {
                        translateY: fadeAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [25, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <View style={[styles.iconCircle, { backgroundColor: `${item.color}20` }]}>
                  <Ionicons name={item.icon} size={22} color={item.color} />
                </View>
                <Text style={styles.statLabel}>{item.label}</Text>
                <Text style={styles.statValue}>{item.value}</Text>
                <View style={[styles.statusRow, { backgroundColor: `${item.color}15` }]}>
                  <View style={[styles.statusDot, { backgroundColor: item.color }]} />
                  <Text style={[styles.statusText, { color: item.color }]}>{item.status}</Text>
                </View>
                <Text style={styles.statDesc}>{item.desc}</Text>
              </Animated.View>
            ))}
          </View>
        </View>

        {/* रियल-टाइम मॉनिटरिंग */}
        <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
          <Text style={styles.sectionTitle}>लाइव मॉनिटरिंग</Text>
          <Text style={styles.sectionSubtitle}>मिट्टी की वर्तमान स्थिति</Text>

          {/* नमी कार्ड */}
          <Link href="/soil/moisture" asChild>
            <TouchableOpacity style={styles.monitoringCard}>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleContainer}>
                  <View style={[styles.cardIcon, { backgroundColor: "#1E88E5" }]}>
                    <Ionicons name="water" size={24} color="#FFF" />
                  </View>
                  <View>
                    <Text style={styles.cardTitle}>मिट्टी की नमी</Text>
                    <Text style={styles.cardSubtitle}>आखिरी अपडेट: आज सुबह</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#666" />
              </View>

              <View style={styles.progressContainer}>
                <View style={styles.progressLabels}>
                  <Text style={styles.progressLabel}>कम</Text>
                  <Text style={styles.progressValue}>45%</Text>
                  <Text style={styles.progressLabel}>ज्यादा</Text>
                </View>
                <View style={styles.progressBarBackground}>
                  <View style={[styles.progressBarFill, { width: "45%", backgroundColor: "#F44336" }]} />
                </View>
                <Text style={[styles.adviceText, { color: "#F44336" }]}>⚠️ आज पानी देना जरूरी</Text>
              </View>
            </TouchableOpacity>
          </Link>

          {/* तापमान कार्ड */}
          <Link href="/soil/temperature" asChild>
            <TouchableOpacity style={styles.monitoringCard}>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleContainer}>
                  <View style={[styles.cardIcon, { backgroundColor: "#FF6D00" }]}>
                    <Ionicons name="thermometer" size={24} color="#FFF" />
                  </View>
                  <View>
                    <Text style={styles.cardTitle}>मिट्टी तापमान</Text>
                    <Text style={styles.cardSubtitle}>आखिरी अपडेट: 2 घंटे पहले</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#666" />
              </View>

              <View style={styles.progressContainer}>
                <View style={styles.progressLabels}>
                  <Text style={styles.progressLabel}>ठंडा</Text>
                  <Text style={styles.progressValue}>28°C</Text>
                  <Text style={styles.progressLabel}>गर्म</Text>
                </View>
                <View style={styles.progressBarBackground}>
                  <View style={[styles.progressBarFill, { width: "70%", backgroundColor: "#4CAF50" }]} />
                </View>
                <Text style={[styles.adviceText, { color: "#4CAF50" }]}>✅ फसल के लिए आदर्श तापमान</Text>
              </View>
            </TouchableOpacity>
          </Link>
        </Animated.View>

        {/* आज का सुझाव */}
        <View style={styles.recommendationCard}>
          <View style={styles.recommendationHeader}>
            <Ionicons name="bulb" size={30} color="#FF8F00" />
            <Text style={styles.recommendationTitle}>आज का खास सुझाव</Text>
          </View>
          <Text style={styles.recommendationText}>
            मिट्टी में नमी कम है, इसलिए हल्की सिंचाई करें। सुबह या शाम के समय पानी देना बेहतर रहेगा।
            जैविक खाद (गोबर की खाद) डालने से मिट्टी की गुणवत्ता लंबे समय तक बनी रहेगी और फसल का उत्पादन बढ़ेगा।
          </Text>
          <TouchableOpacity style={styles.suggestionButton}>
            <Text style={styles.suggestionButtonText}>पूरा सुझाव पढ़ें</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* खाली जगह */}
        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* बॉटम नेविगेशन टैब - सरल मेनू */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="home" size={24} color="#1B5E20" />
          <Text style={styles.navText}>होम</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="calendar" size={24} color="#666" />
          <Text style={styles.navTextInactive}>कैलेंडर</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="document-text" size={24} color="#666" />
          <Text style={styles.navTextInactive}>रिपोर्ट</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="person" size={24} color="#666" />
          <Text style={styles.navTextInactive}>प्रोफाइल</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FDF8", // हल्का हरा-सफेद बैकग्राउंड
  },
  scrollView: {
    flex: 1,
  },
  // हेडर स्टाइल
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 15,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E8F5E9",
  },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1B5E20",
    marginLeft: 10,
  },
  backButton: {
    padding: 5,
  },
  helpButton: {
    padding: 5,
  },
  // मुख्य स्टेटस कार्ड
  mainStatusCard: {
    margin: 20,
    borderRadius: 20,
    overflow: "hidden",
    elevation: 8,
    shadowColor: "#2E7D32",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  soilImage: {
    width: "100%",
    height: 180,
  },
  soilOverlay: {
    position: "absolute",
    inset: 0,
    justifyContent: "flex-end",
    padding: 20,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  soilText: {
    color: "#FFF",
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 5,
  },
  soilSubtext: {
    color: "#E0E0E0",
    fontSize: 16,
  },
  overlayRating: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  ratingText: {
    color: "#FFD700",
    fontSize: 14,
    fontWeight: "bold",
  },
  // सेक्शन स्टाइल
  section: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1B5E20",
  },
  seeAllText: {
    fontSize: 14,
    color: "#2E7D32",
    fontWeight: "600",
  },
  sectionSubtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 15,
  },
  // मिट्टी स्वास्थ्य ग्रिड
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  statCard: {
    width: "48%",
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  statLabel: {
    fontSize: 13,
    color: "#555",
    textAlign: "center",
    marginBottom: 5,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  statDesc: {
    fontSize: 11,
    color: "#777",
    textAlign: "center",
  },
  // मॉनिटरिंग कार्ड
  monitoringCard: {
    backgroundColor: "#FFF",
    borderRadius: 18,
    padding: 18,
    marginBottom: 15,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  cardTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  cardIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#888",
  },
  // प्रोग्रेस बार
  progressContainer: {
    marginTop: 5,
  },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 12,
    color: "#777",
  },
  progressValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  progressBarBackground: {
    height: 10,
    backgroundColor: "#E0E0E0",
    borderRadius: 5,
    overflow: "hidden",
    marginBottom: 10,
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 5,
  },
  adviceText: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 5,
  },
  // सुझाव कार्ड
  recommendationCard: {
    backgroundColor: "#FFF",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 18,
    padding: 20,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    borderLeftWidth: 6,
    borderLeftColor: "#FFB300",
  },
  recommendationHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  recommendationTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginLeft: 10,
  },
  recommendationText: {
    fontSize: 15,
    color: "#555",
    lineHeight: 22,
    marginBottom: 15,
  },
  suggestionButton: {
    backgroundColor: "#2E7D32",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
  },
  suggestionButtonText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "bold",
    marginRight: 8,
  },
  // बॉटम नेविगेशन
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 12,
    backgroundColor: "#FFF",
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  navItem: {
    alignItems: "center",
  },
  navText: {
    fontSize: 12,
    color: "#1B5E20",
    fontWeight: "600",
    marginTop: 4,
  },
  navTextInactive: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  // खाली जगह
  bottomSpace: {
    height: 30,
  },
});
