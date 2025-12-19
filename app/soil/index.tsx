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
import { useEffect, useRef, useState } from "react";

export default function SoilDashboard() {
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  // ==================== DYNAMIC STATE LOGIC ====================
  const [soilStatus, setSoilStatus] = useState({
    moisture: 45,           // वर्तमान नमी
    temperature: 28,        // वर्तमान तापमान
    overallStatus: "warning", // overall status: "healthy", "warning", "danger"
  });
  
  // नमी के लिए आदर्श रेंज
  const idealMoistureRange = { min: 60, max: 80 };
  
  // तापमान के लिए आदर्श रेंज
  const idealTemperatureRange = { min: 22, max: 32 };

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

  // ==================== DYNAMIC MAIN STATUS CARD LOGIC ====================
  const getMainStatusInfo = () => {
    // अगर नमी या तापमान critical हो
    if (soilStatus.moisture < 30 || soilStatus.temperature > 35 || soilStatus.temperature < 15) {
      return {
        headline: "⚠️ मिट्टी को ध्यान देने की जरूरत है",
        subtext: "तुरंत जाँच करें और कार्रवाई करें",
        color: "#F44336",
        bgColor: "rgba(244, 67, 54, 0.1)",
        nextAction: "तुरंत Moisture सेक्शन खोलें",
        icon: "warning",
      };
    } 
    // अगर नमी थोड़ी कम हो
    else if (soilStatus.moisture < idealMoistureRange.min) {
      return {
        headline: "⚠️ मिट्टी को पानी की जरूरत है",
        subtext: "नमी स्तर कम है, हल्की सिंचाई की सलाह",
        color: "#FF9800",
        bgColor: "rgba(255, 152, 0, 0.1)",
        nextAction: "Moisture सेक्शन खोलें और पानी का समय देखें",
        icon: "water",
      };
    }
    // अगर सब ठीक हो
    else {
      return {
        headline: "✅ मिट्टी की स्थिति अच्छी है",
        subtext: "सभी पैमाने आदर्श सीमा में हैं",
        color: "#4CAF50",
        bgColor: "rgba(76, 175, 80, 0.1)",
        nextAction: "रोज़ाना की तरह मॉनिटरिंग जारी रखें",
        icon: "checkmark-circle",
      };
    }
  };

  // ==================== MOISTURE CARD DYNAMIC LOGIC ====================
  const getMoistureInfo = () => {
    if (soilStatus.moisture < 30) {
      return {
        value: `${soilStatus.moisture}%`,
        status: "बहुत कम",
        color: "#F44336",
        reason: "मिट्टी बहुत सूखी है, फसल को नुकसान हो सकता है",
        advice: "तुरंत सिंचाई करें",
        idealRange: `${idealMoistureRange.min}% - ${idealMoistureRange.max}%`,
      };
    } else if (soilStatus.moisture < idealMoistureRange.min) {
      return {
        value: `${soilStatus.moisture}%`,
        status: "थोड़ी कम",
        color: "#FF9800",
        reason: `आदर्श स्तर से ${idealMoistureRange.min - soilStatus.moisture}% कम है`,
        advice: "अगले 24 घंटे में पानी दें",
        idealRange: `${idealMoistureRange.min}% - ${idealMoistureRange.max}%`,
      };
    } else {
      return {
        value: `${soilStatus.moisture}%`,
        status: "सही",
        color: "#4CAF50",
        reason: "नमी आदर्श सीमा में है",
        advice: "पानी देने की जरूरत नहीं",
        idealRange: `${idealMoistureRange.min}% - ${idealMoistureRange.max}%`,
      };
    }
  };

  // ==================== TEMPERATURE CARD DYNAMIC LOGIC ====================
  const getTemperatureInfo = () => {
    if (soilStatus.temperature > 35) {
      return {
        value: `${soilStatus.temperature}°C`,
        status: "बहुत गर्म",
        color: "#F44336",
        reason: "ज्यादा तापमान से फसल को नुकसान हो सकता है",
        advice: "छाया या पानी का छिड़काव करें",
        idealRange: `${idealTemperatureRange.min}°C - ${idealTemperatureRange.max}°C`,
      };
    } else if (soilStatus.temperature < 20) {
      return {
        value: `${soilStatus.temperature}°C`,
        status: "बहुत ठंडा",
        color: "#2196F3",
        reason: "कम तापमान में फसल की बढ़त रुक सकती है",
        advice: "गर्मी बढ़ाने के उपाय करें",
        idealRange: `${idealTemperatureRange.min}°C - ${idealTemperatureRange.max}°C`,
      };
    } else {
      return {
        value: `${soilStatus.temperature}°C`,
        status: "सही",
        color: "#4CAF50",
        reason: "तापमान फसल के लिए सुरक्षित है",
        advice: "कोई एक्शन जरूरी नहीं",
        idealRange: `${idealTemperatureRange.min}°C - ${idealTemperatureRange.max}°C`,
      };
    }
  };

  // ==================== NEXT ACTION GUIDANCE ====================
  const getNextAction = () => {
    const moistureInfo = getMoistureInfo();
    const temperatureInfo = getTemperatureInfo();
    
    if (moistureInfo.color === "#F44336") {
      return "👉 नमी बहुत कम है – Moisture सेक्शन खोलें और तुरंत सिंचाई करें";
    } else if (moistureInfo.color === "#FF9800") {
      return "👉 नमी कम है – Moisture सेक्शन खोलें और पानी का समय प्लान करें";
    } else if (temperatureInfo.color === "#F44336") {
      return "👉 तापमान बहुत ज्यादा है – Temperature सेक्शन खोलें और उपाय देखें";
    } else if (temperatureInfo.color === "#2196F3") {
      return "👉 तापमान बहुत कम है – Temperature सेक्शन खोलें और बचाव के तरीके देखें";
    } else {
      return "👉 सब कुछ ठीक है – रोज़ाना मॉनिटरिंग जारी रखें";
    }
  };

  const mainStatus = getMainStatusInfo();
  const moistureInfo = getMoistureInfo();
  const temperatureInfo = getTemperatureInfo();
  const nextActionText = getNextAction();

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

        {/* 🎯 DYNAMIC MAIN STATUS CARD */}
        <Animated.View
          style={[
            styles.mainStatusCard,
            { 
              transform: [{ scale: scaleAnim }], 
              opacity: fadeAnim,
              borderLeftColor: mainStatus.color,
              borderLeftWidth: 6,
              backgroundColor: mainStatus.bgColor,
            },
          ]}
        >
          <View style={styles.statusHeader}>
            <Ionicons name={mainStatus.icon} size={32} color={mainStatus.color} />
            <View style={styles.statusTextContainer}>
              <Text style={[styles.soilText, { color: mainStatus.color }]}>
                {mainStatus.headline}
              </Text>
              <Text style={styles.soilSubtext}>
                {mainStatus.subtext}
              </Text>
            </View>
          </View>
          
          {/* 🎯 NEXT ACTION GUIDANCE LINE */}
          <View style={styles.nextActionContainer}>
            <Text style={styles.nextActionText}>
              {mainStatus.nextAction}
            </Text>
          </View>
        </Animated.View>

        {/* 🎯 IMPROVED NEXT ACTION SECTION */}
        <View style={styles.guidanceCard}>
          <Ionicons name="arrow-forward-circle" size={24} color="#1B5E20" />
          <Text style={styles.guidanceText}>{nextActionText}</Text>
        </View>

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

        {/* 🎯 IMPROVED MONITORING SECTION */}
        <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>लाइव मॉनिटरिंग</Text>
          </View>
          <Text style={styles.sectionSubtitle}>
            सेंसर से आने वाला अनुमानित डेटा • हर कुछ समय में अपडेट होता है
          </Text>

          {/* 🎯 DYNAMIC MOISTURE CARD */}
          <Link href="/soil/moisture" asChild>
            <TouchableOpacity style={styles.monitoringCard}>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleContainer}>
                  <View style={[styles.cardIcon, { backgroundColor: moistureInfo.color }]}>
                    <Ionicons name="water" size={24} color="#FFF" />
                  </View>
                  <View style={styles.cardTextContainer}>
                    <Text style={styles.cardTitle}>मिट्टी की नमी</Text>
                    <View style={styles.cardSubtitleRow}>
                      <Text style={styles.cardSubtitle}>वर्तमान: </Text>
                      <Text style={[styles.cardSubtitleValue, { color: moistureInfo.color }]}>
                        {moistureInfo.value}
                      </Text>
                      <Text style={styles.cardSubtitle}> • आदर्श: </Text>
                      <Text style={styles.cardSubtitleValue}>{moistureInfo.idealRange}</Text>
                    </View>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#666" />
              </View>

              <View style={styles.progressContainer}>
                <View style={styles.progressLabels}>
                  <Text style={styles.progressLabel}>कम (0%)</Text>
                  <Text style={styles.progressValue}>{moistureInfo.value}</Text>
                  <Text style={styles.progressLabel}>ज्यादा (100%)</Text>
                </View>
                <View style={styles.progressBarBackground}>
                  <View style={[
                    styles.progressBarFill, 
                    { 
                      width: `${soilStatus.moisture}%`, 
                      backgroundColor: moistureInfo.color 
                    }
                  ]} />
                </View>
                
                <View style={styles.adviceContainer}>
                  <Text style={[styles.statusBadge, { backgroundColor: moistureInfo.color }]}>
                    {moistureInfo.status}
                  </Text>
                  <Text style={[styles.adviceText, { color: moistureInfo.color }]}>
                    {moistureInfo.advice}
                  </Text>
                </View>
                
                {/* 🎯 CLEAR REASON TEXT */}
                <Text style={styles.reasonText}>
                  {moistureInfo.reason}
                </Text>
              </View>
            </TouchableOpacity>
          </Link>

          {/* 🎯 DYNAMIC TEMPERATURE CARD */}
          <Link href="/soil/temperature" asChild>
            <TouchableOpacity style={styles.monitoringCard}>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleContainer}>
                  <View style={[styles.cardIcon, { backgroundColor: temperatureInfo.color }]}>
                    <Ionicons name="thermometer" size={24} color="#FFF" />
                  </View>
                  <View style={styles.cardTextContainer}>
                    <Text style={styles.cardTitle}>मिट्टी तापमान</Text>
                    <View style={styles.cardSubtitleRow}>
                      <Text style={styles.cardSubtitle}>वर्तमान: </Text>
                      <Text style={[styles.cardSubtitleValue, { color: temperatureInfo.color }]}>
                        {temperatureInfo.value}
                      </Text>
                      <Text style={styles.cardSubtitle}> • आदर्श: </Text>
                      <Text style={styles.cardSubtitleValue}>{temperatureInfo.idealRange}</Text>
                    </View>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#666" />
              </View>

              <View style={styles.progressContainer}>
                <View style={styles.progressLabels}>
                  <Text style={styles.progressLabel}>ठंडा (10°C)</Text>
                  <Text style={styles.progressValue}>{temperatureInfo.value}</Text>
                  <Text style={styles.progressLabel}>गर्म (40°C)</Text>
                </View>
                <View style={styles.progressBarBackground}>
                  <View style={[
                    styles.progressBarFill, 
                    { 
                      // मैपिंग: 10°C-40°C को 0%-100% में
                      width: `${((soilStatus.temperature - 10) / 30) * 100}%`, 
                      backgroundColor: temperatureInfo.color 
                    }
                  ]} />
                </View>
                
                <View style={styles.adviceContainer}>
                  <Text style={[styles.statusBadge, { backgroundColor: temperatureInfo.color }]}>
                    {temperatureInfo.status}
                  </Text>
                  <Text style={[styles.adviceText, { color: temperatureInfo.color }]}>
                    {temperatureInfo.advice}
                  </Text>
                </View>
                
                {/* 🎯 CLEAR REASON TEXT */}
                <Text style={styles.reasonText}>
                  {temperatureInfo.reason}
                </Text>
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
            {mainStatus.color === "#4CAF50" 
              ? "आपकी मिट्टी स्वस्थ है। जैविक खाद (गोबर की खाद) डालते रहें और नियमित मॉनिटरिंग जारी रखें।"
              : "मिट्टी में नमी कम है, इसलिए हल्की सिंचाई करें। सुबह या शाम के समय पानी देना बेहतर रहेगा। जैविक खाद डालने से मिट्टी की गुणवत्ता बनी रहेगी।"
            }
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
    backgroundColor: "#F8FDF8",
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
  // 🎯 IMPROVED MAIN STATUS CARD
  mainStatusCard: {
    margin: 20,
    borderRadius: 16,
    padding: 20,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  statusHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 15,
  },
  statusTextContainer: {
    flex: 1,
    marginLeft: 15,
  },
  soilText: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 5,
  },
  soilSubtext: {
    fontSize: 14,
    color: "#555",
    lineHeight: 20,
  },
  nextActionContainer: {
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
  },
  nextActionText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
  },
  // 🎯 GUIDANCE CARD
  guidanceCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F5E9",
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 14,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#1B5E20",
  },
  guidanceText: {
    fontSize: 14,
    color: "#1B5E20",
    fontWeight: "600",
    marginLeft: 10,
    flex: 1,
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
    fontSize: 13,
    color: "#666",
    marginBottom: 20,
    lineHeight: 18,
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
  // 🎯 IMPROVED MONITORING CARDS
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
  cardTextContainer: {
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
    marginBottom: 4,
  },
  cardSubtitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#888",
  },
  cardSubtitleValue: {
    fontSize: 12,
    fontWeight: "600",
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
    fontSize: 11,
    color: "#777",
  },
  progressValue: {
    fontSize: 16,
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
  adviceContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  statusBadge: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#FFF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 10,
  },
  adviceText: {
    fontSize: 13,
    fontWeight: "600",
    flex: 1,
  },
  reasonText: {
    fontSize: 13,
    color: "#555",
    lineHeight: 18,
    fontStyle: "italic",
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
