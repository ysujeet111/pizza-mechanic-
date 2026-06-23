import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API from '../api';
import { COLORS } from '../theme';

export default function LoginScreen({ navigation, setIsLoggedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      return Alert.alert('Missing info', 'Please enter email and password.');
    }
    setLoading(true);
    try {
      const { data } = await API.post('/auth/login', { email, password });
      await AsyncStorage.setItem('token', data.token);
      await AsyncStorage.setItem('userId', data.user.id);
      setIsLoggedIn(true);
    } catch (error) {
      Alert.alert('Login Failed', error.response?.data?.error || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MECHANIC 🔧🍕</Text>
      <Text style={styles.subtitle}>Welcome back. Let's craft your meal.</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#666"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#666"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
        {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>LOGIN</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>New here? Create an account</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 24, justifyContent: 'center' },
  title: { color: COLORS.primary, fontSize: 32, fontWeight: 'bold', textAlign: 'center', marginBottom: 8 },
  subtitle: { color: COLORS.text, opacity: 0.6, textAlign: 'center', marginBottom: 40 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 15, padding: 16,
    color: COLORS.text, fontSize: 15, marginBottom: 15,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)'
  },
  button: {
    backgroundColor: COLORS.primary, padding: 18, borderRadius: 15,
    alignItems: 'center', marginTop: 10,
    shadowColor: COLORS.primary, shadowOpacity: 0.5, shadowRadius: 15, elevation: 10
  },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  link: { color: COLORS.primary, textAlign: 'center', marginTop: 20 }
});
