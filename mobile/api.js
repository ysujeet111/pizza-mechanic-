import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// FIX: localhost mobile device/emulator pe kaam nahi karta — apne computer ka
// LAN IP daalo (e.g. 'http://192.168.1.5:5000/api'), ya production backend URL.
export const API_BASE_URL = 'http://YOUR_COMPUTER_IP:5000/api';

const API = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

API.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
