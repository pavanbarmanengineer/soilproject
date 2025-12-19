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
import { useEffect, useRef, useState } from "react";
import Svg, { Circle, Path, G, Text as SvgText } from "react-native-svg";

const { width, height } = Dimensions.get("window");

export default function MoistureScreen() {
  // ==================== EXISTING LOGIC (UNCHANGED) ====================
  const [cropData, setCropData] = useState({
    "गेहूं": {
      currentMoisture: 45,
      moistureHistory: [72, 65, 58, 45],
      motorOn: false,
      lastUpdatedTime: "2 घंटे पहले",
      idealRange: { min: 60, max: 80 },
      color: "#8BC34A"
    },
    "धान": {
      currentMoisture: 85,
      moistureHistory: [95, 90, 88, 85],
      motorOn: true,
      lastUpdatedTime: "अभी",
      idealRange: { min: 80, max: 95 },
      color: "#009688"
    },
    "मक्का": {
      currentMoisture: 55,
      moistureHistory: [65, 60, 57, 55],
      motorOn: false,
      lastUpdatedTime: "30 मिनट पहले",
      idealRange: { min: 50, max: 70 },
      color: "#FF9800"
    },
    "कपास": {
      currentMoisture: 35,
      moistureHistory: [50, 45, 40, 35],
      motorOn: false,
      lastUpdatedTime: "1 घंटे पहले",
      idealRange: { min: 40, max: 60 },
      color: "#9C27B0"
    }
  });

  const [selectedCrop, setSelectedCrop] = useState("गेहूं");
  const currentData = cropData[selectedCrop];
  
  // एनिमेशन refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  
  // 🎯 IMPROVEMENT 1: स्मूद नीडल एनिमेशन के लिए
  const needleAngleAnim = useRef(new Animated.Value(0)).current;
  
  // 🎯 IMPROVEMENT 5: मोटर पल्सिंग एनिमेशन के लिए
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // ==================== SPEEDOMETER IMPROVEMENTS ====================
  // नीडल एनिमेशन को स्मूद बनाने के लिए
  useEffect(() => {
    // नमी मान से नीडल का कोण कैलकुलेट करें (0-100% = -90° से +90°)
    const targetAngle = (currentData.currentMoisture / 100) * 180 - 90;
    
    Animated.spring(needleAngleAnim, {
      toValue: targetAngle,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, [currentData.currentMoisture]);

  // मोटर ON होने पर पल्सिंग एनिमेशन
  useEffect(() => {
    if (currentData.motorOn) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [currentData.motorOn]);

  // ==================== EXISTING LOGIC (UNCHANGED) ====================
  const getMoistureAlert = (moisture, idealMin) => {
    if (moisture < idealMin - 20) {
      return {
        headline: "🚨 तुरंत पानी दें",
        explanation: "मिट्टी सूखी है, फसल को नुकसान हो सकता है",
        color: "#F44336",
        icon: "warning",
        button: "मोटर चालू करें",
        priority: 3
      };
    } else if (moisture < idealMin) {
      return {
        headline: "⚠️ आज पानी दें",
        explanation: "नमी कम है, सिंचाई कर लें",
        color: "#FF9800",
        icon: "water",
        button: "मोटर चालू करें",
        priority: 2
      };
    } else {
      return {
        headline: "✅ सब ठीक है",
        explanation: "नमी सही है, पानी की जरूरत नहीं",
        color: "#4CAF50",
        icon: "checkmark-circle",
        button: "मोटर बंद करें",
        priority: 1
      };
    }
  };

  const currentAlert = getMoistureAlert(
    currentData.currentMoisture, 
    currentData.idealRange.min
  );

  // ==================== IMPROVED SPEEDOMETER ====================
  const MoistureSpeedometer = ({ moisture, size = Math.min(width * 0.7, 280) }) => {
    const center = size / 2;
    const radius = center * 0.7; // 🎯 RESPONSIVE: स्क्रीन साइज के हिसाब से
    
    // 🎯 NO MAGIC NUMBERS: आर्क कैलकुलेशन
    const startAngle = -180; // डिग्री में
    const endAngle = 0;
    const angleRange = endAngle - startAngle;
    
    // रंग ज़ोन कैलकुलेशन
    const getZoneForMoisture = (moist) => {
      if (moist < 30) return { color: "#F44336", label: "बहुत कम" };
      if (moist < 70) return { color: "#FFC107", label: "सामान्य" };
      return { color: "#4CAF50", label: "पर्याप्त" };
    };
    
    const currentZone = getZoneForMoisture(moisture);
    
    // 🎯 फसल-विशिष्ट स्टेटस लाइन
    const getCropStatusLine = () => {
      if (moisture < currentData.idealRange.min - 20) {
        return `${selectedCrop} के लिए नमी कम है`;
      } else if (moisture < currentData.idealRange.min) {
        return `${selectedCrop} को आज पानी चाहिए`;
      } else {
        return `${selectedCrop} की नमी सही स्तर पर है`;
      }
    };




// 🔥 REQUIRED: Screen entry animation start
useEffect(() => {
  Animated.parallel([
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true,
    }),
    Animated.spring(slideAnim, {
      toValue: 0,
      tension: 18,
      friction: 8,
      useNativeDriver: true,
    }),
  ]).start();
}, []);













// 🌊 LIVE MOISTURE CHANGE BASED ON MOTO


useEffect(() => {
  let interval: any;

  if (currentData.motorOn) {
    interval = setInterval(() => {
      setCropData(prev => {
        const current = prev[selectedCrop].currentMoisture;

        if (current >= 100) return prev;

        // ✅ YAHAN calculation
        const updated = Math.min(current + 1, 100);
        const rounded = Number(updated.toFixed(1));

        return {
          ...prev,
          [selectedCrop]: {
            ...prev[selectedCrop],
            currentMoisture: rounded,
            lastUpdatedTime: "अभी",
          }
        };
      });
    }, 2000);
  }



else {
    interval = setInterval(() => {
      setCropData(prev => {
        const current = prev[selectedCrop].currentMoisture;

        if (current <= 0) return prev;

        // ✅ YAHAN calculation
        const updated = Math.max(current - 0.3, 0);
        const rounded = Number(updated.toFixed(1));

        return {
          ...prev,
          [selectedCrop]: {
            ...prev[selectedCrop],
            currentMoisture: rounded,
            lastUpdatedTime: "अभी",
          }
        };
      });
    }, 4000);
  }

  return () => clearInterval(interval);
}, [currentData.motorOn, selectedCrop]);










    
    return (
      <View style={styles.speedometerContainer}>
        <Svg width={size} height={size * 0.6}>
          {/* पृष्ठभूमि चाप */}
          <Path
            d={`M ${center - radius},${center} A ${radius} ${radius} 0 0 1 ${center + radius},${center}`}
            fill="none"
            stroke="#F0F0F0"
            strokeWidth="14"
            strokeLinecap="round"
          />
          
          {/* रंगीन ज़ोन */}
          <Path
            d={`M ${center - radius},${center} A ${radius} ${radius} 0 0 1 ${center - radius * 0.4},${center}`}
            fill="none"
            stroke="#F44336"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <Path
            d={`M ${center - radius * 0.4},${center} A ${radius} ${radius} 0 0 1 ${center + radius * 0.4},${center}`}
            fill="none"
            stroke="#FFC107"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <Path
            d={`M ${center + radius * 0.4},${center} A ${radius} ${radius} 0 0 1 ${center + radius},${center}`}
            fill="none"
            stroke="#4CAF50"
            strokeWidth="14"
            strokeLinecap="round"
          />
          
          {/* 🎯 ANIMATED NEEDLE */}
          <G
            origin={`${center}, ${center}`}
            rotation={needleAngleAnim}
          >
            <Path
              d={`M ${center - 2},${center} L ${center},${center - radius + 10} L ${center + 2},${center} Z`}
              fill="#2C3E50"
            />
            <Circle cx={center} cy={center} r="6" fill="#2C3E50" />
          </G>
          
          {/* मान प्रदर्शन */}
          <SvgText
            x={center}
            y={center - 10}
            textAnchor="middle"
            fill="#1B5E20"
            fontSize="32"
            fontWeight="bold"
          >
            {moisture}%
          </SvgText>
        </Svg>
        
        {/* 🎯 फसल स्टेटस लाइन */}
        <Text style={styles.cropStatusLine}>
          {getCropStatusLine()}
        </Text>
        
        {/* ज़ोन इंडिकेटर्स */}
        <View style={styles.zoneIndicators}>
          <View style={styles.zoneItem}>
            <View style={[styles.zoneDot, { backgroundColor: "#F44336" }]} />
            <Text style={styles.zoneText}>कम</Text>
          </View>
          <View style={styles.zoneItem}>
            <View style={[styles.zoneDot, { backgroundColor: "#FFC107" }]} />
            <Text style={styles.zoneText}>ठीक</Text>
          </View>
          <View style={styles.zoneItem}>
            <View style={[styles.zoneDot, { backgroundColor: "#4CAF50" }]} />
            <Text style={styles.zoneText}>अच्छा</Text>
          </View>
        </View>
      </View>
    );
  };

  // ==================== IMPROVED HISTORY TEXT ====================
  const getHistoryDescription = () => {
    const history = currentData.moistureHistory;
    if (history.length < 2) return "हाल के रिकॉर्ड्स उपलब्ध नहीं";
    
    const oldest = history[0];
    const newest = history[history.length - 1];
    const change = newest - oldest;
    
    // 🎯 REALISTIC WORDING: फर्जी समय नहीं
    if (change > 5) {
      return "हाल के रिकॉर्ड्स में नमी बढ़ रही है";
    } else if (change < -5) {
      return "पिछले मापों के अनुसार नमी घट रही है";
    } else {
      return "नमी स्तर स्थिर बना हुआ है";
    }
  };

  // ==================== IMPROVED CROP SELECTOR ====================
  const CropSelectorButton = ({ cropName, onPress, isSelected }) => {
    const data = cropData[cropName];
    
    return (
      <TouchableOpacity
        style={[
          styles.cropButton,
          isSelected && [
            styles.cropButtonSelected,
            { 
              backgroundColor: `${data.color}20`,
              borderColor: data.color 
            }
          ]
        ]}
        onPress={onPress}
      >
        <View style={styles.cropButtonContent}>
          <Text style={[
            styles.cropName,
            isSelected && { color: data.color, fontWeight: "bold" }
          ]}>
            {cropName}
          </Text>
          
          {/* 🎯 MOISTURE BADGE */}
          <View style={[
            styles.moistureBadge,
            { backgroundColor: isSelected ? data.color : "#F0F0F0" }
          ]}>
            <Text style={[
              styles.moistureBadgeText,
              { color: isSelected ? "#FFF" : "#666" }
            ]}>
              {data.currentMoisture}%
            </Text>
          </View>
          
          {data.motorOn && (
            <View style={styles.motorIndicator}>
              <Ionicons name="water" size={12} color="#2196F3" />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };







  // ==================== RENDER ====================
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* हेडर */}
      <View style={styles.header}>
        <Link href="/soil" asChild>
          <TouchableOpacity>
            <Ionicons name="arrow-back" size={26} color="#1B5E20" />
          </TouchableOpacity>
        </Link>
        <View style={styles.headerTitleContainer}>
          <Ionicons name="water" size={28} color="#2196F3" />
          <Text style={styles.title}>मिट्टी की नमी</Text>
        </View>
        <TouchableOpacity style={styles.helpButton}>
          <Ionicons name="information-circle" size={26} color="#1B5E20" />
        </TouchableOpacity>
      </View>

      {/* 🎯 IMPROVED CROP SELECTOR */}
      <View style={styles.cropSelector}>
        <Text style={styles.sectionTitle}>आपकी फसलें</Text>
        <View style={styles.cropButtonsGrid}>
          {Object.keys(cropData).map((crop) => (
            <CropSelectorButton
              key={crop}
              cropName={crop}
              isSelected={selectedCrop === crop}
              onPress={() => setSelectedCrop(crop)}
            />
          ))}
        </View>
      </View>

      {/* 🎯 POLISHED SPEEDOMETER */}
      <Animated.View style={[
        styles.speedometerCard,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
      ]}>
        <MoistureSpeedometer moisture={currentData.currentMoisture} />
        
        <View style={styles.moistureDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="leaf" size={20} color="#1B5E20" />
            <Text style={styles.detailLabel}>आदर्श:</Text>
            <Text style={styles.detailValue}>
              {currentData.idealRange.min}% - {currentData.idealRange.max}%
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Ionicons name="time" size={20} color="#666" />
            <Text style={styles.detailLabel}>अपडेट:</Text>
            <Text style={styles.detailValue}>{currentData.lastUpdatedTime}</Text>
          </View>
        </View>
      </Animated.View>

      {/* 🎯 IMPROVED ALERT BOX */}
      <Animated.View style={[
        styles.alertCard,
        { 
          opacity: fadeAnim,
          borderLeftColor: currentAlert.color,
          backgroundColor: `${currentAlert.color}10`
        }
      ]}>
        <View style={styles.alertContent}>
          <View style={styles.alertIconContainer}>
            <Ionicons 
              name={currentAlert.icon} 
              size={32} // 🎯 BIGGER ICON
              color={currentAlert.color} 
            />
          </View>
          
          <View style={styles.alertTextContainer}>
            {/* 🎯 CLEAR HEADLINE */}
            <Text style={[styles.alertHeadline, { color: currentAlert.color }]}>
              {currentAlert.headline}
            </Text>
            
            {/* 🎯 SHORT EXPLANATION */}
            <Text style={styles.alertExplanation}>
              {currentAlert.explanation}
            </Text>
          </View>
        </View>
      </Animated.View>

      {/* 🎯 IMPROVED HISTORY SECTION */}
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>नमी रिकॉर्ड</Text>
          <Text style={styles.chartSubtitle}>
            {getHistoryDescription()}
          </Text>
        </View>
        
        <LineChart
          data={{
            labels: currentData.moistureHistory.map((_, i) => {
              const points = currentData.moistureHistory.length;
              return `${Math.round((i / (points - 1)) * 100)}%`;
            }),
            datasets: [{
              data: currentData.moistureHistory,
              color: (opacity = 1) => `rgba(33,150,243,${opacity})`,
              strokeWidth: 2,
            }],
          }}
          width={width - 48}
          height={200}
          chartConfig={{
            backgroundColor: "#FFFFFF",
            backgroundGradientFrom: "#FFFFFF",
            backgroundGradientTo: "#FFFFFF",
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(33,150,243,${opacity})`,
            labelColor: () => "#666",
            propsForDots: {
              r: "4",
              strokeWidth: "1",
              stroke: "#2196F3",
            },
          }}
          bezier
          style={styles.chart}
          withInnerLines={true}
          withOuterLines={false}
        />
      </View>

      {/* 🎯 IMPROVED MOTOR ACTION WITH FEEDBACK */}
      <View style={styles.actionSection}>
        <Animated.View style={[
          styles.motorButtonContainer,
          currentData.motorOn && { transform: [{ scale: pulseAnim }] }
        ]}>
          <TouchableOpacity
            style={[
              styles.motorButton,
              { 
                backgroundColor: currentData.motorOn ? "#F44336" : currentAlert.color,
                shadowColor: currentData.motorOn ? currentAlert.color : "transparent"
              }
            ]}
            onPress={() => {
              setCropData(prev => ({
                ...prev,
                [selectedCrop]: {
                  ...prev[selectedCrop],
                  motorOn: !prev[selectedCrop].motorOn,
                  lastUpdatedTime: "अभी"
                }
              }));
            }}
          >
            <View style={styles.motorButtonContent}>
              {/* 🎯 WATER DROP ANIMATION WHEN MOTOR ON */}
              {currentData.motorOn && (
                <Animated.View style={styles.waterDropAnimation}>
                  <Ionicons name="water" size={24} color="#FFF" />
                </Animated.View>
              )}
              
              <Ionicons 
                name={currentData.motorOn ? "stop-circle" : "play-circle"} 
                size={28} 
                color="#FFF" 
              />
              
              <Text style={styles.motorButtonText}>
                {currentData.motorOn ? "मोटर बंद करें" : currentAlert.button}
              </Text>
            </View>
          </TouchableOpacity>
        </Animated.View>
        
        <Text style={styles.motorStatus}>
          {currentData.motorOn 
            ? "मोटर चालू है - नमी बढ़ रही है"
            : "मोटर बंद है - नमी घट रही है"
          }
        </Text>
      </View>

      {/* निचला स्पेस */}
      <View style={styles.bottomSpace} />
    </ScrollView>
  );
}

// ==================== IMPROVED STYLES ====================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FDF8",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E8F5E9",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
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
  helpButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: "#F0F7F0",
  },
  // 🎯 IMPROVED CROP SELECTOR
  cropSelector: {
    backgroundColor: "#FFF",
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 20,
    padding: 20,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2C3E50",
    marginBottom: 16,
  },
  cropButtonsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  cropButton: {
    flex: 1,
    minWidth: width * 0.4,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#E0E0E0",
    backgroundColor: "#FFF",
  },
  cropButtonSelected: {
    borderWidth: 2,
    elevation: 2,
  },
  cropButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cropName: {
    fontSize: 16,
    color: "#444",
    flex: 1,
  },
  moistureBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  moistureBadgeText: {
    fontSize: 13,
    fontWeight: "700",
  },
  motorIndicator: {
    marginLeft: 6,
  },
  // 🎯 POLISHED SPEEDOMETER
  speedometerCard: {
    backgroundColor: "#FFF",
    margin: 20,
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  speedometerContainer: {
    alignItems: "center",
    width: "100%",
  },
  cropStatusLine: {
    fontSize: 16,
    color: "#2C3E50",
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 20,
    textAlign: "center",
  },
  zoneIndicators: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "80%",
    marginTop: 10,
  },
  zoneItem: {
    alignItems: "center",
  },
  zoneDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 4,
  },
  zoneText: {
    fontSize: 12,
    color: "#666",
  },
  moistureDetails: {
    width: "100%",
    marginTop: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 15,
    color: "#666",
    marginLeft: 10,
    marginRight: 8,
    width: 60,
  },
  detailValue: {
    fontSize: 15,
    color: "#1B5E20",
    fontWeight: "600",
  },
  // 🎯 IMPROVED ALERT BOX
  alertCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    elevation: 4,
    borderLeftWidth: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  alertContent: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  alertIconContainer: {
    marginRight: 16,
  },
  alertTextContainer: {
    flex: 1,
  },
  alertHeadline: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 6,
  },
  alertExplanation: {
    fontSize: 15,
    color: "#555",
    lineHeight: 22,
  },
  // 🎯 IMPROVED HISTORY CHART
  chartCard: {
    backgroundColor: "#FFF",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    padding: 20,
    elevation: 4,
  },
  chartHeader: {
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2C3E50",
    marginBottom: 4,
  },
  chartSubtitle: {
    fontSize: 14,
    color: "#666",
    fontStyle: "italic",
  },
  chart: {
    borderRadius: 12,
  },
  // 🎯 IMPROVED MOTOR ACTION
  actionSection: {
    marginHorizontal: 20,
    marginBottom: 30,
    alignItems: "center",
  },
  motorButtonContainer: {
    width: "100%",
    marginBottom: 12,
  },
  motorButton: {
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    elevation: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  motorButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  waterDropAnimation: {
    position: "absolute",
    left: 30,
  },
  motorButtonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "800",
  },
  motorStatus: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
  },
  bottomSpace: {
    height: 40,
  },
});
