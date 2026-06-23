import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { COLORS } from '../theme';

const { width } = Dimensions.get('window');
const SWIPE_THRESHOLD = width / 3;

export default function SwipeCard({ item, onSwipeRight }) {
  const translateX = useSharedValue(0);
  const rotate = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      // 3D Tilt Effect
      translateX.value = event.translationX;
      rotate.value = event.translationX / 20;
    })
    .onEnd((event) => {
      if (event.translationX > SWIPE_THRESHOLD) {
        // Card screen se bahar nikal do
        translateX.value = withSpring(width * 1.5);
        runOnJS(onSwipeRight)(item);
      } else {
        // Wapas center mein aajaao — rotate bhi reset karo
        translateX.value = withSpring(0);
        rotate.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.card, animatedStyle]}>
        <View style={styles.imagePlaceholder}>
          <Text style={styles.emoji}>🍕</Text>
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.subtitle}>{item.description || 'Premium Mechanic Special'}</Text>
          <Text style={styles.price}>₹{item.price}</Text>
        </View>
        <View style={styles.swipeIndicator}>
          <Text style={styles.swipeText}>ADD TO CART 👉</Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    width: width - 40,
    height: 450,
    backgroundColor: COLORS.card,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255, 94, 0, 0.3)',
    alignSelf: 'center',
    marginTop: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 15,
  },
  imagePlaceholder: {
    height: 280,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  emoji: { fontSize: 100 },
  infoContainer: { padding: 20 },
  title: { color: COLORS.text, fontSize: 26, fontWeight: 'bold', marginBottom: 5 },
  subtitle: { color: COLORS.text, opacity: 0.6, fontSize: 14, marginBottom: 10 },
  price: { color: COLORS.primary, fontSize: 22, fontWeight: 'bold' },
  swipeIndicator: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: 'rgba(255, 94, 0, 0.15)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  swipeText: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
});
