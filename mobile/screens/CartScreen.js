import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, FlatList
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import API from '../api';
import { COLORS } from '../theme';

export default function CartScreen({ navigation }) {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const { data } = await API.get('/cart');
      setCartItems(data.items || []);
    } catch (error) {
      console.error('fetchCart error:', error);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + (item.menuItem?.price || 0) * item.quantity, 0
  );

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      return Alert.alert('Cart Empty', 'Add items first!');
    }

    setCheckoutLoading(true);
    try {
      const items = cartItems.map(item => ({
        id: item.menuItem.id,
        name: item.menuItem.name,
        price: item.menuItem.price,
        quantity: item.quantity,
      }));

      const { data } = await API.post('/payment/create-checkout-session', {
        items,
        totalAmount,
      });

      // Stripe checkout page browser mein kholo
      await WebBrowser.openBrowserAsync(data.url);

      // Payment ke baad tracking pe bhejo
      navigation.navigate('OrderTracking', { orderId: data.orderId });
    } catch (error) {
      console.error('checkout error:', error);
      Alert.alert('Payment Error', 'Could not initiate payment. Please try again.');
    } finally {
      setCheckoutLoading(false);
    }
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
      <Text style={styles.title}>Your Cart 🛒</Text>

      {cartItems.length === 0 ? (
        <Text style={styles.emptyText}>Cart khaali hai! Swipe karke items add karo. 🍕</Text>
      ) : (
        <FlatList
          data={cartItems}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.cartItem}>
              <View>
                <Text style={styles.itemName}>{item.menuItem?.name}</Text>
                <Text style={styles.itemQty}>Qty: {item.quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>
                ₹{(item.menuItem?.price || 0) * item.quantity}
              </Text>
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 120 }}
        />
      )}

      {cartItems.length > 0 && (
        <TouchableOpacity
          style={styles.checkoutBtn}
          onPress={handleCheckout}
          disabled={checkoutLoading}
        >
          {checkoutLoading
            ? <ActivityIndicator color="#FFF" />
            : <Text style={styles.btnText}>PROCEED TO PAYMENT (₹{totalAmount})</Text>
          }
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  title: { color: COLORS.text, fontSize: 28, fontWeight: 'bold', marginTop: 40, marginBottom: 20 },
  emptyText: { color: '#666', fontSize: 16, textAlign: 'center', marginTop: 60 },
  cartItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.card, padding: 20, borderRadius: 15, marginBottom: 10
  },
  itemName: { color: COLORS.text, fontSize: 16, fontWeight: '600' },
  itemQty: { color: '#666', fontSize: 13, marginTop: 4 },
  itemPrice: { color: COLORS.primary, fontSize: 18, fontWeight: 'bold' },
  checkoutBtn: {
    position: 'absolute', bottom: 20, left: 20, right: 20,
    backgroundColor: COLORS.primary, padding: 18,
    borderRadius: 15, alignItems: 'center'
  },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});
