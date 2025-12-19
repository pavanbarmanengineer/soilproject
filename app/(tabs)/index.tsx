import { StyleSheet, View, Text, Image, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim1 = useRef(new Animated.Value(50)).current;
  const slideAnim2 = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Fade in animation
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.spring(slideAnim1, {
          toValue: 0,
          tension: 20,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim2, {
          toValue: 0,
          tension: 20,
          friction: 7,
          delay: 200,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <Image 
          source={{ uri: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png' }}
          style={styles.avatar}
        />
        <View>
          <Text style={styles.greeting}>नमस्ते, किसान भाई! 👋</Text>
          <Text style={styles.subtitle}>आपका खेत स्वागत करता है</Text>
        </View>
      </Animated.View>

      {/* Main Cards Container */}
      <View style={styles.cardsContainer}>
        {/* SOIL CARD */}
        <Link href="/soil" asChild>
          <TouchableOpacity activeOpacity={0.7}>
            <Animated.View 
              style={[
                styles.card, 
                styles.soilCard,
                { 
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim1 }]
                }
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.iconContainer, { backgroundColor: '#8D6E63' }]}>
                  <Ionicons name="earth" size={32} color="#FFF" />
                </View>
                <View>
                  <Text style={styles.cardTitle}>मिट्टी जाँच</Text>
                  <Text style={styles.cardSubtitle}>SOIL ANALYSIS</Text>
                </View>
              </View>
              
              <Image 
                source={{ 
                  uri: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800&auto=format&fit=crop' 
                }}
                style={styles.cardImage}
              />
              
              <View style={styles.cardFooter}>
                <Text style={styles.cardDescription}>
                  मिट्टी की नमी, तापमान और स्वास्थ्य जाँचें
                </Text>
                <Ionicons name="chevron-forward" size={24} color="#5D4037" />
              </View>
              
              {/* Animated soil particles */}
              <View style={styles.floatingParticles}>
                {[...Array(5)].map((_, i) => (
                  <Animated.View 
                    key={i}
                    style={[
                      styles.particle,
                      {
                        left: Math.random() * 100,
                        top: Math.random() * 100,
                        backgroundColor: ['#8D6E63', '#A1887F', '#795548'][i % 3],
                      }
                    ]}
                  />
                ))}
              </View>
            </Animated.View>
          </TouchableOpacity>
        </Link>

        {/* CROP CARD */}
        <Link href="/crop" asChild>
          <TouchableOpacity activeOpacity={0.7}>
            <Animated.View 
              style={[
                styles.card, 
                styles.cropCard,
                { 
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim2 }]
                }
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.iconContainer, { backgroundColor: '#4CAF50' }]}>
                  <Ionicons name="leaf" size={32} color="#FFF" />
                </View>
                <View>
                  <Text style={styles.cardTitle}>फसल प्रबंधन</Text>
                  <Text style={styles.cardSubtitle}>CROP MANAGEMENT</Text>
                </View>
              </View>
              
              <Image 
                source={{ 
                  uri: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w-800&auto=format&fit=crop' 
                }}
                style={styles.cardImage}
              />
              
              <View style={styles.cardFooter}>
                <Text style={styles.cardDescription}>
                  फसल स्वास्थ्य और वृद्धि मॉनिटरिंग
                </Text>
                <Ionicons name="chevron-forward" size={24} color="#2E7D32" />
              </View>
              
              {/* Animated leaves */}
              <View style={styles.floatingLeaves}>
                {[...Array(4)].map((_, i) => (
                  <Animated.View 
                    key={i}
                    style={[
                      styles.leaf,
                      {
                        left: Math.random() * 100,
                        top: Math.random() * 100,
                        transform: [{ rotate: `${Math.random() * 360}deg` }],
                      }
                    ]}
                  >
                    <Ionicons name="leaf" size={16} color="#4CAF50" />
                  </Animated.View>
                ))}
              </View>
            </Animated.View>
          </TouchableOpacity>
        </Link>
      </View>

      {/* Weather Info */}
      <Animated.View style={[styles.weatherCard, { opacity: fadeAnim }]}>
        <View style={styles.weatherHeader}>
          <Ionicons name="partly-sunny" size={28} color="#FF9800" />
          <Text style={styles.weatherTitle}>आज का मौसम</Text>
        </View>
        <View style={styles.weatherInfo}>
          <View style={styles.weatherItem}>
            <Text style={styles.weatherLabel}>तापमान</Text>
            <Text style={styles.weatherValue}>28°C</Text>
          </View>
          <View style={styles.weatherItem}>
            <Text style={styles.weatherLabel}>नमी</Text>
            <Text style={styles.weatherValue}>65%</Text>
          </View>
          <View style={styles.weatherItem}>
            <Text style={styles.weatherLabel}>हवा</Text>
            <Text style={styles.weatherValue}>12 km/h</Text>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 10,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  greeting: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  card: {
    width: width * 0.9,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
    overflow: 'hidden',
  },
  soilCard: {
    borderLeftWidth: 5,
    borderLeftColor: '#8D6E63',
  },
  cropCard: {
    borderLeftWidth: 5,
    borderLeftColor: '#4CAF50',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 1,
  },
  cardImage: {
    width: '100%',
    height: 150,
    borderRadius: 15,
    marginBottom: 15,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardDescription: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    marginRight: 10,
  },
  floatingParticles: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  particle: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    opacity: 0.3,
  },
  floatingLeaves: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  leaf: {
    position: 'absolute',
    opacity: 0.4,
  },
  weatherCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  weatherHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  weatherTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 10,
  },
  weatherInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weatherItem: {
    alignItems: 'center',
  },
  weatherLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  weatherValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
});
