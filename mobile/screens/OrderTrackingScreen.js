import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { io } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../theme';
import { API_BASE_URL } from '../api';

// Socket URL derived from API_BASE_URL (strip the trailing /api)
const SOCKET_URL = API_BASE_URL.replace(/\/api\/?$/, '');

const STATUS_STEP_MAP = {
  PENDING: 0,
  PREPARING: 1,
  OUT_FOR_DELIVERY: 2,
  DELIVERED: 3,
};

const steps = [
  { emoji: '✅', title: 'Order Placed', subtitle: 'Mechanic received your order' },
  { emoji: '👨‍🍳', title: 'In the Oven', subtitle: 'Crafting your pizza with precision' },
  { emoji: '🚴', title: 'Out for Delivery', subtitle: 'On the way to your location' },
  { emoji: '🏠', title: 'Delivered', subtitle: 'Enjoy your meal!' },
];

export default function OrderTrackingScreen({ route }) {
  const { orderId } = route.params;
  const [currentStep, setCurrentStep] = useState(0);
  const socketRef = useRef(null); // ref use karo taaki re-render pe duplicate connect na ho

  useEffect(() => {
    const connectSocket = async () => {
      const userId = await AsyncStorage.getItem('userId'); // real userId use karo

      socketRef.current = io(SOCKET_URL, {
        transports: ['websocket'], // React Native mein websocket better hai
        reconnectionAttempts: 5,
      });

      socketRef.current.on('connect', () => {
        console.log('Socket connected');
        socketRef.current.emit('join_user_room', userId);
      });

      socketRef.current.on('order_status_changed', (data) => {
        if (data.orderId === orderId) {
          const step = STATUS_STEP_MAP[data.status];
          if (step !== undefined) setCurrentStep(step);
        }
      });

      socketRef.current.on('connect_error', (err) => {
        console.error('Socket connection error:', err.message);
      });
    };

    connectSocket();

    return () => {
      socketRef.current?.disconnect();
    };
  }, [orderId]);

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>LIVE TRACKING 🛰️</Text>
      <Text style={styles.eta}>Arriving in 25 Mins ⏱️</Text>

      <View style={styles.trackingContainer}>
        {steps.map((step, index) => (
          <View key={index} style={styles.stepRow}>
            {index > 0 && (
              <View style={[
                styles.line,
                { backgroundColor: currentStep >= index ? COLORS.primary : '#333' }
              ]} />
            )}
            <View style={[
              styles.iconCircle,
              {
                borderColor: currentStep >= index ? COLORS.primary : '#333',
                backgroundColor: currentStep >= index ? 'rgba(255,94,0,0.1)' : 'transparent'
              }
            ]}>
              <Text style={styles.stepEmoji}>{step.emoji}</Text>
            </View>
            <View style={styles.textContainer}>
              <Text style={[
                styles.stepTitle,
                { color: currentStep >= index ? COLORS.text : '#666' }
              ]}>
                {step.title}
              </Text>
              <Text style={styles.stepSubtitle}>{step.subtitle}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  headerTitle: { color: COLORS.primary, fontSize: 24, fontWeight: 'bold', marginTop: 40 },
  eta: { color: COLORS.text, fontSize: 16, opacity: 0.8, marginBottom: 40 },
  trackingContainer: { paddingLeft: 10 },
  stepRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 30, position: 'relative' },
  line: { position: 'absolute', left: 19, top: -30, width: 2, height: 30 },
  iconCircle: {
    width: 40, height: 40, borderRadius: 20,
    borderWidth: 2, justifyContent: 'center', alignItems: 'center', zIndex: 2
  },
  stepEmoji: { fontSize: 18 },
  textContainer: { marginLeft: 15 },
  stepTitle: { fontSize: 18, fontWeight: 'bold' },
  stepSubtitle: { color: '#666', fontSize: 14, marginTop: 2 }
});
