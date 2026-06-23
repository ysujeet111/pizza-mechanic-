import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API from '../api';
import { COLORS } from '../theme';
import SwipeCard from '../components/SwipeCard';
import AIAssistant from '../components/AIAssistant';

export default function HomeScreen({ navigation, setIsLoggedIn }) {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const { data } = await API.get('/menu');
      setMenu(data);
    } catch (error) {
      console.error('fetchMenu error:', error);
      // Fallback mock data so the screen still works without a backend connection
      setMenu([
        { id: '1', name: 'Mechanic Spicy Chicken', price: 450 },
        { id: '2', name: 'Truffle Mushroom Pizza', price: 550 },
        { id: '3', name: 'Loaded Cheese Burger', price: 250 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSwipeRight = async (item) => {
    try {
      await API.post('/cart', { menuItemId: item.id });
      Alert.alert('🛒 Added to Cart!', `${item.name} added successfully.`);
    } catch (error) {
      console.error('addToCart error:', error);
      Alert.alert('Error', 'Failed to add to cart');
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('userId');
    setIsLoggedIn(false);
  };

  if (loading) {
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1, backgroundColor: COLORS.background }}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>MECHANIC MENU</Text>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={menu}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SwipeCard item={item} onSwipeRight={handleSwipeRight} />
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      />

      <AIAssistant />

      <TouchableOpacity
        style={styles.cartButton}
        onPress={() => navigation.navigate('Cart')}
      >
        <Text style={styles.cartButtonText}>View Cart 🛒</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 50 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 20, marginBottom: 10
  },
  title: { color: COLORS.primary, fontSize: 28, fontWeight: 'bold', letterSpacing: 1 },
  logout: { color: COLORS.text, opacity: 0.6 },
  cartButton: {
    position: 'absolute', bottom: 20, left: 20, right: 20,
    backgroundColor: COLORS.primary, padding: 18,
    borderRadius: 15, alignItems: 'center',
    shadowColor: COLORS.primary, shadowOpacity: 0.5, shadowRadius: 15, elevation: 10,
  },
  cartButtonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' }
});
