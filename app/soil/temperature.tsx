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

const { width } = Dimensions.get("window");

export default function TemperatureScreen() {
  const [currentTemp] = useState(28);

  const fadeAnim = useRef(new Animated.Value(0)).current;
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
    ]).start();
  }, []);

  /** 🌡️ FARMER-FRIENDLY TEMP LOGIC */
  const getTempStatus = (temp: number) => {
    if (temp < 15) {
      return {
        label: "बहुत ठंडा",
        color: "#2196F3",
        advice: "फसल को ठंड से बचाएं",
        icon: "snow",
      };
    }
    if (temp < 25) {
      return {
        label: "ठंडा",
        color: "#03A9F4",
        advice: "सामान्य स्थिति",
        icon: "partly-sunny",
      };
    }
    if (temp < 35) {
      return {
        label: "आदर्श तापमान",
        color: "#4CAF50",
        advice: "फसलों के लिए उत्तम",
        icon: "checkmark-circle",
      };
    }
    if (temp < 45) {
      return {
        label: "गर्म",
        color: "#FF9800",
        advice: "शीतलन की आवश्यकता",
        icon: "sunny",
      };
    }
    return {
      label: "बहुत गर्म",
      color: "#F44336",
      advice: "तुरंत शीतलन करें",
      icon: "warning",
    };
  };

  const status = getTempStatus(currentTemp);

  /** 📈 MOCK TREND DATA */
  const chartData = {
    labels: ["12AM", "6AM", "12PM", "6PM"],
    datasets: [
      {
        data: [20, 22, 30, 28],
        strokeWidth: 2,
        color: (opacity = 1) => `rgba(255,87,34,${opacity})`,
      },
    ],
  };

  const chartConfig = {
    backgroundGradientFrom: "#FFF",
    backgroundGradientTo: "#FFF",
    decimalPlaces: 0,
    color: () => "#FF5722",
    labelColor: () => "#666",
    propsForDots: {
      r: "5",
      strokeWidth: "2",
      stroke: "#FF5722",
    },
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <View style={styles.header}>
        <Link href="/soil" asChild>
          <TouchableOpacity>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
        </Link>
        <Text style={styles.title}>मिट्टी तापमान</Text>
        <Ionicons name="thermometer" size={24} color="#FF5722" />
      </View>

      {/* STATUS CARD */}
      <Animated.View
        style={[
          styles.statusCard,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <View style={styles.statusTop}>
          <View
            style={[
              styles.statusIcon,
              { backgroundColor: status.color },
            ]}
          >
            <Ionicons name={status.icon as any} size={28} color="#FFF" />
          </View>

          <View>
            <Text style={styles.tempValue}>{currentTemp}°C</Text>
            <Text style={styles.tempLabel}>वर्तमान तापमान</Text>
          </View>
        </View>

        <View
          style={[styles.statusBadge, { backgroundColor: status.color }]}
        >
          <Text style={styles.statusText}>{status.label}</Text>
        </View>

        <Text style={styles.adviceText}>{status.advice}</Text>

        {/* TEMP BAR */}
        <View style={styles.tempTrack}>
          <View
            style={[
              styles.tempFill,
              {
                width: `${(currentTemp / 60) * 100}%`,
                backgroundColor: status.color,
              },
            ]}
          />
        </View>

        <View style={styles.tempLabels}>
          <Text style={styles.tempLabelSmall}>0°C</Text>
          <Text style={styles.tempLabelSmall}>60°C</Text>
        </View>
      </Animated.View>

      {/* TREND */}
      <Animated.View style={[styles.chartCard, { opacity: fadeAnim }]}>
        <Text style={styles.chartTitle}>आज का तापमान ट्रेंड</Text>
        <LineChart
          data={chartData}
          width={width - 40}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={{ borderRadius: 16 }}
          withInnerLines={false}
          withOuterLines={false}
        />
      </Animated.View>

      {/* IMPACT */}
      <View style={styles.impactCard}>
        <Ionicons name="leaf" size={28} color="#4CAF50" />
        <View style={{ marginLeft: 15 }}>
          <Text style={styles.impactTitle}>फसल पर प्रभाव</Text>
          <Text style={styles.impactText}>
            {currentTemp}°C तापमान गेहूं, चना और सरसों जैसी फसलों के लिए
            अनुकूल है। इस तापमान पर फसल की बढ़वार अच्छी होती है।
          </Text>
        </View>
      </View>

      {/* TIPS */}
      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>तापमान नियंत्रण सुझाव</Text>

        <View style={styles.tipRow}>
          <Ionicons name="water" size={20} color="#2196F3" />
          <Text style={styles.tipText}>दोपहर में हल्की सिंचाई करें</Text>
        </View>

        <View style={styles.tipRow}>
          <Ionicons name="sunny" size={20} color="#FF9800" />
          <Text style={styles.tipText}>गर्मी में पलवार (Mulching) करें</Text>
        </View>

        <View style={styles.tipRow}>
          <Ionicons name="leaf" size={20} color="#4CAF50" />
          <Text style={styles.tipText}>छायादार पेड़ लगाएं</Text>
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

  statusCard: {
    backgroundColor: "#FFF",
    margin: 20,
    borderRadius: 20,
    padding: 25,
    elevation: 8,
  },
  statusTop: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  statusIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  tempValue: { fontSize: 36, fontWeight: "bold", color: "#333" },
  tempLabel: { fontSize: 14, color: "#666" },

  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    marginBottom: 12,
  },
  statusText: { color: "#FFF", fontWeight: "bold" },

  adviceText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },

  tempTrack: {
    height: 16,
    backgroundColor: "#EEE",
    borderRadius: 8,
    overflow: "hidden",
  },
  tempFill: { height: "100%", borderRadius: 8 },
  tempLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  tempLabelSmall: { fontSize: 12, color: "#666" },

  chartCard: {
    backgroundColor: "#FFF",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    padding: 20,
    elevation: 5,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },

  impactCard: {
    backgroundColor: "#E8F5E9",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
  },
  impactTitle: { fontSize: 16, fontWeight: "bold", color: "#333" },
  impactText: { fontSize: 14, color: "#555", lineHeight: 20 },

  tipsCard: {
    backgroundColor: "#FFF",
    marginHorizontal: 20,
    marginBottom: 30,
    borderRadius: 20,
    padding: 20,
    elevation: 5,
  },
  tipsTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 15 },
  tipRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  tipText: { fontSize: 14, color: "#666", marginLeft: 15 },
});
