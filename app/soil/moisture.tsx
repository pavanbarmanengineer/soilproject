import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Animated,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LineChart } from "react-native-chart-kit";
import { useEffect, useRef, useState, useMemo } from "react";

const { width } = Dimensions.get("window");

// ================================================
// ✅ LOGIC HELPERS
// ================================================
const getMoistureStatus = (moisture) => {
  const percent = Math.min(Math.max(Number(moisture.toFixed(1)), 0), 100);
  
  if (percent < 30) {
    return {
      percent,
      statusLabel: "सूखी मिट्टी",
      color: "#D32F2F", // Dark Red
      bgColor: "#FFEBEE",
      urgency: "critical",
      description: "खेत प्यासा है, तुरंत पानी दें",
      motorAction: "मोटर चालू करें",
      icon: "alert-circle" ,
      waterColor: "#EF5350"
    };
  } else if (percent < 70) {
    return {
      percent,
      statusLabel: "सामान्य नमी",
      color: "#FBC02D", // Dark Yellow
      bgColor: "#FFFDE7",
      urgency: "warning",
      description: "नमी कम हो रही है",
      motorAction: "मोटर चालू करें",
      icon: "water",
      waterColor: "#FFCA28"
    };
  } else {
    return {
      percent,
      statusLabel: "पर्याप्त नमी",
      color: "#388E3C", // Green
      bgColor: "#E8F5E9",
      urgency: "ok",
      description: "मिट्टी गीली है, पानी न दें",
      motorAction: "मोटर बंद करें",
      icon: "checkmark-circle",
      waterColor: "#42A5F5" // Blue for plenty of water
    };
  }
};

export default function MoistureScreen() {
  // ================================================
  // ✅ STATE
  // ================================================
  const [cropData, setCropData] = useState({
    "गेहूं": {
      currentMoisture: 45,
      moistureHistory: [72, 65, 58, 45],
      motorOn: false,
      lastUpdatedTime: "2 घंटे पहले",
      idealRange: { min: 60, max: 80 },
      brandColor: "#8BC34A",
    },
    "धान": {
      currentMoisture: 85,
      moistureHistory: [95, 90, 88, 85],
      motorOn: true,
      lastUpdatedTime: "अभी",
      idealRange: { min: 80, max: 95 },
      brandColor: "#009688",
    },
    "मक्का": {
      currentMoisture: 55,
      moistureHistory: [65, 60, 57, 55],
      motorOn: false,
      lastUpdatedTime: "30 मिनट पहले",
      idealRange: { min: 50, max: 70 },
      brandColor: "#FF9800",
    },
    "कपास": {
      currentMoisture: 25,
      moistureHistory: [50, 45, 40, 35, 25],
      motorOn: false,
      lastUpdatedTime: "1 घंटे पहले",
      idealRange: { min: 40, max: 60 },
      brandColor: "#9C27B0",
    }
  });

  const [selectedCrop, setSelectedCrop] = useState("गेहूं");
  
  // @ts-ignore
  const currentData = cropData[selectedCrop];
  
  const moistureStatus = useMemo(() => 
    getMoistureStatus(currentData.currentMoisture),
    [currentData.currentMoisture]
  );
  
  // ================================================
  // ✅ ANIMATION REFS
  // ================================================
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const barHeightAnim = useRef(new Animated.Value(0)).current;

  // Bar Height Animation (0 to 100%)
  useEffect(() => {
    Animated.spring(barHeightAnim, {
      toValue: currentData.currentMoisture,
      friction: 7,
      tension: 20,
      useNativeDriver: false, // height property needs false
    }).start();
  }, [currentData.currentMoisture]);

  // Pulse Animation for Motor Button
  useEffect(() => {
    let loop;
    if (currentData.motorOn) {
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.05, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      );
      loop.start();
    } else {
      pulseAnim.setValue(1);
    }
    return () => loop?.stop();
  }, [currentData.motorOn]);

  // Page Load Animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 20, useNativeDriver: true }),
    ]).start();
  }, []);

  // Real-time Moisture Update Loop Simulation
  useEffect(() => {
    let interval;
    if (currentData.motorOn) {
      interval = setInterval(() => {
        setCropData((prev) => {
          const curr = prev[selectedCrop].currentMoisture;
          if (curr >= 100) return prev;
          return {
            ...prev,
            [selectedCrop]: {
              ...prev[selectedCrop],
              currentMoisture: Number(Math.min(curr + 1, 100).toFixed(1)),
              lastUpdatedTime: "अभी",
            }
          };
        });
      }, 1500);
    } else {
      interval = setInterval(() => {
        setCropData((prev) => {
          const curr = prev[selectedCrop].currentMoisture;
          if (curr <= 0) return prev;
          return {
            ...prev,
            [selectedCrop]: {
              ...prev[selectedCrop],
              currentMoisture: Number(Math.max(curr - 0.5, 0).toFixed(1)),
              lastUpdatedTime: "अभी",
            }
          };
        });
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [currentData.motorOn, selectedCrop]);

  // ================================================
  // ✅ NEW COMPONENT: VERTICAL TANK INDICATOR
  // ================================================
  const MoistureTank = ({ moisture }) => {
    // Interpolate height percentage for animation
    const animatedHeight = barHeightAnim.interpolate({
      inputRange: [0, 100],
      outputRange: ["0%", "100%"]
    });

    return (
      <View style={styles.tankContainer}>
        {/* Left Side: The Tank/Bar */}
        <View style={styles.gaugeWrapper}>
          <View style={styles.gaugeTrack}>
            {/* Markers */}
            <View style={[styles.markerLine, { bottom: '25%' }]} />
            <View style={[styles.markerLine, { bottom: '50%' }]} />
            <View style={[styles.markerLine, { bottom: '75%' }]} />
            
            {/* Animated Water Fill */}
            <Animated.View 
              style={[
                styles.gaugeFill, 
                { 
                  height: animatedHeight,
                  backgroundColor: moistureStatus.waterColor 
                }
              ]} 
            />
          </View>
          
          {/* Labels next to the bar */}
          <View style={styles.gaugeLabels}>
            <Text style={styles.gaugeLabelText}>100%</Text>
            <Text style={styles.gaugeLabelText}>75%</Text>
            <Text style={styles.gaugeLabelText}>50%</Text>
            <Text style={styles.gaugeLabelText}>25%</Text>
            <Text style={styles.gaugeLabelText}>0%</Text>
          </View>
        </View>

        {/* Right Side: Big Number & Status */}
        <View style={styles.statusDisplay}>
            <Text style={[styles.bigPercent, { color: moistureStatus.color }]}>
              {moistureStatus.percent}%
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: moistureStatus.color }]}>
              <Text style={styles.statusBadgeText}>{moistureStatus.statusLabel}</Text>
            </View>
            <Text style={styles.descriptionText}>
              {moistureStatus.description}
            </Text>
            
            {/* Ideal Range Hint */}
            <View style={styles.idealRangeBox}>
              <Text style={styles.idealLabel}>फसल के लिए सही:</Text>
              <Text style={styles.idealValue}>
                 {currentData.idealRange.min}% - {currentData.idealRange.max}%
              </Text>
            </View>
        </View>
      </View>
    );
  };

  const currentAlert = useMemo(() => {
    switch(moistureStatus.urgency) {
      case "critical":
        return { headline: "सावधान!", explanation: "मिट्टी बहुत सूखी है, फसल खराब हो सकती है।" };
      case "warning":
        return { headline: "ध्यान दें", explanation: "नमी कम है, सिंचाई की व्यवस्था करें।" };
      default:
        return { headline: "सब ठीक है", explanation: "खेत में नमी एकदम सही है।" };
    }
  }, [moistureStatus.urgency]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Link href="/soil" asChild>
          <TouchableOpacity>
            <Ionicons name="arrow-back" size={26} color="#1B5E20" />
          </TouchableOpacity>
        </Link>
        <View style={styles.headerTitleContainer}>
          <Ionicons name="water" size={28} color="#2196F3" />
          <Text style={styles.title}>सिंचाई मीटर</Text>
        </View>
        <TouchableOpacity style={styles.helpButton}>
          <Ionicons name="settings-outline" size={24} color="#1B5E20" />
        </TouchableOpacity>
      </View>

      {/* Crop Selector */}
      <View style={styles.cropSelector}>
        <Text style={styles.sectionTitle}>फसल चुनें:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cropScroll}>
          {Object.keys(cropData).map((crop) => {
            // @ts-ignore
            const data = cropData[crop];
            const isActive = selectedCrop === crop;
            
            return (
              <TouchableOpacity
                key={crop}
                style={[
                  styles.cropButton,
                  isActive && { 
                    backgroundColor: data.brandColor, 
                    borderColor: data.brandColor,
                    elevation: 4
                  }
                ]}
                onPress={() => setSelectedCrop(crop)}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.cropName,
                  isActive ? { color: "#FFF" } : { color: "#444" }
                ]}>
                  {crop}
                </Text>
                {data.motorOn && isActive && (
                   <View style={styles.activeDot} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* MAIN INDICATOR CARD */}
      <Animated.View style={[
        styles.mainCard,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
      ]}>
        <View style={styles.cardHeaderRow}>
          <Ionicons name="stats-chart" size={20} color="#666" />
          <Text style={styles.cardTitle}>अभी की स्थिति</Text>
        </View>
        
        <MoistureTank moisture={currentData.currentMoisture} />

      </Animated.View>

      {/* Alert Banner */}
      <Animated.View style={[
        styles.alertBanner,
        { backgroundColor: moistureStatus.bgColor, borderColor: moistureStatus.color }
      ]}>
        <Ionicons name={moistureStatus.icon} size={28} color={moistureStatus.color} />
        <View style={styles.alertTextContext}>
            <Text style={[styles.alertHeadline, { color: moistureStatus.color }]}>{currentAlert.headline}</Text>
            <Text style={styles.alertSub}>{currentAlert.explanation}</Text>
        </View>
      </Animated.View>

      {/* Motor Action Button */}
      <View style={styles.actionSection}>
        <Animated.View style={[
          styles.motorButtonContainer,
          { transform: [{ scale: pulseAnim }] }
        ]}>
          <TouchableOpacity
            style={[
              styles.motorButton,
              { 
                backgroundColor: currentData.motorOn ? "#D32F2F" : "#1976D2",
              }
            ]}
            onPress={() => {
              setCropData((prev) => ({
                ...prev,
                [selectedCrop]: {
                  ...prev[selectedCrop],
                  motorOn: !prev[selectedCrop].motorOn,
                }
              }));
            }}
            activeOpacity={0.8}
          >
            <View style={styles.motorButtonContent}>
              <Ionicons 
                name={currentData.motorOn ? "power" : "water"} 
                size={32} 
                color="#FFF" 
              />
              <View>
                <Text style={styles.motorButtonText}>
                    {currentData.motorOn ? "मोटर बंद करें" : "सिंचाई शुरू करें"}
                </Text>
                <Text style={styles.motorSubText}>
                    {currentData.motorOn ? "पानी चल रहा है..." : "टैप करके चालू करें"}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* History Graph */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>पिछले कुछ घंटे</Text>
        <LineChart
          data={{
            labels: ["1h", "45m", "30m", "15m", "Abhi"],
            datasets: [{
              data: [...currentData.moistureHistory, currentData.currentMoisture].slice(-5),
              strokeWidth: 2,
            }],
          }}
          width={width - 40}
          height={160}
          chartConfig={{
            backgroundColor: "#FFF",
            backgroundGradientFrom: "#FFF",
            backgroundGradientTo: "#FFF",
            decimalPlaces: 0,
            color: (opacity = 1) => moistureStatus.color,
            labelColor: () => "#999",
            style: { borderRadius: 16 },
            propsForDots: {
              r: "4",
              strokeWidth: "2",
              stroke: "#FFF",
            },
          }}
          bezier
          style={styles.chart}
          withInnerLines={true}
          withOuterLines={false}
          withVerticalLines={false} 
        />
      </View>

      <View style={styles.bottomSpace} />
    </ScrollView>
  );
}

// ================================================
// ✅ STYLES
// ================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: "#FFF",
    elevation: 2,
  },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
  },
  helpButton: {
    padding: 8,
  },
  // Crop Selector Styles
  cropSelector: {
    paddingVertical: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
    marginLeft: 20,
    marginBottom: 10,
  },
  cropScroll: {
    paddingHorizontal: 20,
    gap: 10,
  },
  cropButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#DDD",
    backgroundColor: "#FFF",
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5
  },
  cropName: {
    fontSize: 15,
    fontWeight: "600",
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FFF",
  },
  
  // TANK / GAUGE STYLES
  mainCard: {
    backgroundColor: "#FFF",
    margin: 20,
    marginTop: 5,
    borderRadius: 20,
    padding: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    paddingBottom: 10
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
  },
  tankContainer: {
    flexDirection: 'row',
    height: 200, // Fixed height for the gauge area
  },
  gaugeWrapper: {
    flexDirection: 'row',
    width: "40%",
    height: "100%",
  },
  gaugeTrack: {
    width: 60,
    height: "100%",
    backgroundColor: "#ECEFF1", // Light grey background
    borderRadius: 30, // Makes it a pill/capsule shape
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: "#CFD8DC"
  },
  gaugeFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    // Height is animated inline
  },
  markerLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(0,0,0,0.1)",
    zIndex: 10
  },
  gaugeLabels: {
    justifyContent: 'space-between',
    paddingVertical: 5,
    marginLeft: 8,
    height: "100%",
  },
  gaugeLabelText: {
    fontSize: 12,
    color: "#90A4AE",
    fontWeight: "600"
  },
  
  // STATUS DISPLAY (Right side of tank)
  statusDisplay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 10,
  },
  bigPercent: {
    fontSize: 48,
    fontWeight: "bold",
    marginBottom: 5,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
  },
  statusBadgeText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 14,
  },
  descriptionText: {
    textAlign: 'center',
    color: "#555",
    fontSize: 14,
    marginBottom: 15,
  },
  idealRangeBox: {
    backgroundColor: "#F5F5F5",
    padding: 10,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  idealLabel: {
    fontSize: 12,
    color: "#777",
  },
  idealValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#333",
  },

  // ALERTS
  alertBanner: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 5,
  },
  alertTextContext: {
    marginLeft: 15,
    flex: 1,
  },
  alertHeadline: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 2
  },
  alertSub: {
    color: '#444',
    fontSize: 13
  },

  // CHART
  chartCard: {
    backgroundColor: "#FFF",
    padding: 15,
    marginHorizontal: 20,
    borderRadius: 16,
    elevation: 2,
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#666",
    marginBottom: 10,
    marginLeft: 10
  },
  chart: {
    borderRadius: 16,
    paddingRight: 40 // fixes clipping on right
  },

  // MOTOR ACTION
  actionSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  motorButtonContainer: {
    width: "100%",
  },
  motorButton: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 16,
    elevation: 4,
  },
  motorButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 15,
  },
  motorButtonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "700",
  },
  motorSubText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
  },
  bottomSpace: {
    height: 40,
  },
});


