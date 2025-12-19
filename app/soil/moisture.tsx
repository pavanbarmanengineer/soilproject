import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Animated,
  Dimensions,
  TouchableOpacity,
  Easing,
} from "react-native";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LineChart } from "react-native-chart-kit";
import { useEffect, useRef, useState, useMemo } from "react";
import Svg, { Circle, Path, G, Text as SvgText } from "react-native-svg";

const { width } = Dimensions.get("window");

// ✅ ANIMATED COMPONENT
const AnimatedG = Animated.createAnimatedComponent(G);

// ================================================
// ✅ LOGIC HELPERS (UNCHANGED)
// ================================================
const getMoistureStatus = (moisture: number) => {
  const percent = Math.min(Math.max(Number(moisture.toFixed(1)), 0), 100);
  
  if (percent < 30) {
    return {
      percent,
      statusLabel: "सूखी",
      color: "#F44336", // RED
      urgency: "critical",
      description: "मिट्टी सूखी है, तुरंत पानी दें",
      motorAction: "मोटर चालू करें",
      icon: "warning" as const,
    };
  } else if (percent < 70) {
    return {
      percent,
      statusLabel: "कम",
      color: "#FFC107", // YELLOW
      urgency: "warning",
      description: "नमी कम है, जल्दी सिंचाई करें",
      motorAction: "मोटर चालू करें",
      icon: "water" as const,
    };
  } else {
    return {
      percent,
      statusLabel: "ठीक",
      color: "#4CAF50", // GREEN
      urgency: "ok",
      description: "नमी सही है, सिंचाई की जरूरत नहीं",
      motorAction: "मोटर बंद करें",
      icon: "checkmark-circle" as const,
    };
  }
};

const calculateNeedleAngle = (percent: number) => {
  const clampedPercent = Math.min(Math.max(percent, 0), 100);
  // -90deg (0%) se +90deg (100%)
  return (clampedPercent / 100) * 180 - 90;
};

export default function MoistureScreen() {
  // ================================================
  // ✅ STATE (UNCHANGED)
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

  const [selectedCrop, setSelectedCrop] = useState<string>("गेहूं");
  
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
  
  // NEEDLE ANIMATION
  const needleAngleAnim = useRef(new Animated.Value(
    calculateNeedleAngle(currentData.currentMoisture)
  )).current;

  useEffect(() => {
    const targetAngle = calculateNeedleAngle(currentData.currentMoisture);
    Animated.spring(needleAngleAnim, {
      toValue: targetAngle,
      friction: 8,
      tension: 40,
      useNativeDriver: true, 
    }).start();
  }, [currentData.currentMoisture]);

  // Interpolation for Rotation
  const needleRotation = needleAngleAnim.interpolate({
    inputRange: [-90, 90],
    outputRange: ['-90deg', '90deg'],
    extrapolate: 'clamp'
  });

  // Pulse Animation
  useEffect(() => {
    let loop: Animated.CompositeAnimation;
    if (currentData.motorOn) {
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.1, duration: 800, useNativeDriver: true }),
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

  // Real-time Moisture Update Loop
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (currentData.motorOn) {
      interval = setInterval(() => {
        setCropData((prev: any) => {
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
      }, 2000);
    } else {
      interval = setInterval(() => {
        setCropData((prev: any) => {
          const curr = prev[selectedCrop].currentMoisture;
          if (curr <= 0) return prev;
          return {
            ...prev,
            [selectedCrop]: {
              ...prev[selectedCrop],
              currentMoisture: Number(Math.max(curr - 0.3, 0).toFixed(1)),
              lastUpdatedTime: "अभी",
            }
          };
        });
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [currentData.motorOn, selectedCrop]);

  // ================================================
  // ✅ FIXED SPEEDOMETER (NEEDLE VISIBLE NOW)
  // ================================================
  const MoistureSpeedometer = ({ moisture }: { moisture: number }) => {
    const size = Math.min(width * 0.7, 280);
    const center = size / 2;
    const radius = center * 0.75;
    const strokeWidth = 14;

    const arcs = [];
    const totalArcs = 10;
    const arcAngle = 180 / totalArcs;
    
    const getArcColor = (index: number) => {
      if (index < 3) return "#F44336";
      if (index < 7) return "#FFC107";
      return "#4CAF50";
    };

    for (let i = 0; i < totalArcs; i++) {
      const startAngle = -180 + (i * arcAngle);
      const endAngle = startAngle + arcAngle - 2;
      
      const x1 = center + radius * Math.cos(startAngle * Math.PI / 180);
      const y1 = center + radius * Math.sin(startAngle * Math.PI / 180);
      const x2 = center + radius * Math.cos(endAngle * Math.PI / 180);
      const y2 = center + radius * Math.sin(endAngle * Math.PI / 180);
      
      arcs.push(
        <Path
          key={i}
          d={`M ${x1},${y1} A ${radius} ${radius} 0 0 1 ${x2},${y2}`}
          fill="none"
          stroke={getArcColor(i)}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      );
    }
    
    return (
      <View style={styles.speedometerContainer}>
        <Svg width={size} height={size * 0.65}>
          {arcs}
          
          {/* ✅ FIXED NEEDLE LOGIC:
              1. Needle "0,0" par draw ki gayi hai.
              2. Transform se usse "Center" par move kiya gaya hai.
              3. Phir Rotate kiya gaya hai.
              Isse needle hamesha center me rahegi aur dikhegi.
          */}
          <AnimatedG
            style={{
              transform: [
                { translateX: center }, 
                { translateY: center }, 
                { rotate: needleRotation }
              ]
            }}
          >
            {/* Main Needle Shape */}
            <Path
              d={`M -4,0 L 0,-${radius - 15} L 4,0 Z`} 
              fill="#2C3E50"
            />
            {/* Center Pin */}
            <Circle cx="0" cy="0" r="8" fill="#2C3E50" />
            <Circle cx="0" cy="0" r="3" fill="#FFF" />
          </AnimatedG>
          
          <SvgText
            x={center}
            y={center - 20}
            textAnchor="middle"
            fill={moistureStatus.color}
            fontSize="36"
            fontWeight="bold"
          >
            {moistureStatus.percent}%
          </SvgText>
          
          <SvgText
            x={center}
            y={center + 20}
            textAnchor="middle"
            fill={moistureStatus.color}
            fontSize="18"
            fontWeight="600"
          >
            {moistureStatus.statusLabel}
          </SvgText>
        </Svg>
        
        <Text style={[styles.cropStatusLine, { color: moistureStatus.color }]}>
          {moistureStatus.description}
        </Text>
        
        <View style={styles.zoneIndicators}>
          <View style={styles.zoneItem}>
            <View style={[styles.zoneDot, { backgroundColor: "#F44336" }]} />
            <Text style={styles.zoneText}>0-30%</Text>
          </View>
          <View style={styles.zoneItem}>
            <View style={[styles.zoneDot, { backgroundColor: "#FFC107" }]} />
            <Text style={styles.zoneText}>30-70%</Text>
          </View>
          <View style={styles.zoneItem}>
            <View style={[styles.zoneDot, { backgroundColor: "#4CAF50" }]} />
            <Text style={styles.zoneText}>70%+</Text>
          </View>
        </View>
      </View>
    );
  };

  const currentAlert = useMemo(() => {
    switch(moistureStatus.urgency) {
      case "critical":
        return { headline: "🚨 तुरंत पानी दें", explanation: "मिट्टी सूखी है (0-30%), फसल को नुकसान हो सकता है।" };
      case "warning":
        return { headline: "⚠️ जल्दी सिंचाई करें", explanation: "नमी कम हो रही है, सिंचाई की योजना बनाएं।" };
      default:
        return { headline: "✅ सब ठीक है", explanation: "नमी पर्याप्त है, अभी सिंचाई की जरूरत नहीं।" };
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
          <Text style={styles.title}>मिट्टी की नमी</Text>
        </View>
        <TouchableOpacity style={styles.helpButton}>
          <Ionicons name="information-circle" size={26} color="#1B5E20" />
        </TouchableOpacity>
      </View>

      {/* Crop Selector */}
      <View style={styles.cropSelector}>
        <Text style={styles.sectionTitle}>आपकी फसलें</Text>
        <View style={styles.cropButtonsGrid}>
          {Object.keys(cropData).map((crop) => {
            // @ts-ignore
            const data = cropData[crop];
            const isActive = selectedCrop === crop;
            const status = getMoistureStatus(data.currentMoisture);
            
            return (
              <TouchableOpacity
                key={crop}
                style={[
                  styles.cropButton,
                  isActive && { 
                    backgroundColor: `${data.brandColor}15`, 
                    borderColor: data.brandColor,
                    borderWidth: 2
                  }
                ]}
                onPress={() => setSelectedCrop(crop)}
                activeOpacity={0.7}
              >
                <View style={styles.cropButtonContent}>
                  <Text style={[
                    styles.cropName,
                    isActive && { color: data.brandColor, fontWeight: "bold" }
                  ]}>
                    {crop}
                  </Text>
                  
                  <View style={[
                    styles.moistureBadge,
                    { backgroundColor: status.color }
                  ]}>
                    <Text style={styles.moistureBadgeText}>{status.percent}%</Text>
                  </View>
                  
                  {data.motorOn && (
                    <View style={styles.motorIndicator}>
                      <Ionicons name="water" size={12} color="#2196F3" />
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Speedometer Card */}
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

      {/* Alert Card */}
      <Animated.View style={[
        styles.alertCard,
        { 
          opacity: fadeAnim,
          borderLeftColor: moistureStatus.color,
          backgroundColor: `${moistureStatus.color}10`
        }
      ]}>
        <View style={styles.alertContent}>
          <View style={styles.alertIconContainer}>
            <Ionicons name={moistureStatus.icon} size={32} color={moistureStatus.color} />
          </View>
          <View style={styles.alertTextContainer}>
            <Text style={[styles.alertHeadline, { color: moistureStatus.color }]}>
              {currentAlert.headline}
            </Text>
            <Text style={styles.alertExplanation}>
              {currentAlert.explanation}
            </Text>
          </View>
        </View>
      </Animated.View>

      {/* History Graph */}
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>नमी रिकॉर्ड (पिछले घंटे)</Text>
        </View>
        
        <LineChart
          data={{
            labels: ["1h", "45m", "30m", "15m", "Abhi"],
            datasets: [{
              data: [...currentData.moistureHistory, currentData.currentMoisture].slice(-5),
              color: (opacity = 1) => moistureStatus.color,
              strokeWidth: 2,
            }],
          }}
          width={width - 48}
          height={180}
          chartConfig={{
            backgroundColor: "#FFFFFF",
            backgroundGradientFrom: "#FFFFFF",
            backgroundGradientTo: "#FFFFFF",
            decimalPlaces: 0,
            color: (opacity = 1) => moistureStatus.color,
            labelColor: () => "#666",
            style: { borderRadius: 16 },
            propsForDots: {
              r: "5",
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
                backgroundColor: currentData.motorOn ? "#F44336" : moistureStatus.color,
                shadowColor: currentData.motorOn ? "#F44336" : moistureStatus.color
              }
            ]}
            onPress={() => {
              setCropData((prev: any) => ({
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
                name={currentData.motorOn ? "stop-circle" : "play-circle"} 
                size={32} 
                color="#FFF" 
              />
              <Text style={styles.motorButtonText}>
                {currentData.motorOn ? "मोटर बंद करें" : moistureStatus.motorAction}
              </Text>
            </View>
          </TouchableOpacity>
        </Animated.View>
        
        <Text style={styles.motorStatus}>
          {currentData.motorOn 
            ? "🚿 पानी चल रहा है... नमी बढ़ रही है"
            : "सिंचाई स्थिति: रुका हुआ"
          }
        </Text>
      </View>

      <View style={styles.bottomSpace} />
    </ScrollView>
  );
}

// ================================================
// ✅ STYLES (EXACTLY SAME AS BEFORE)
// ================================================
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
    color: "#FFF",
  },
  motorIndicator: {
    marginLeft: 6,
  },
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


