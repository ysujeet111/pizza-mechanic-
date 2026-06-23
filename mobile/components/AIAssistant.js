import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Modal, FlatList, KeyboardAvoidingView, Platform
} from 'react-native';
import API from '../api';
import { COLORS } from '../theme';

export default function AIAssistant() {
  const [isVisible, setIsVisible] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: '1',
      text: "Mechanic AI here! Tell me your mood & budget, I'll craft the perfect meal for you. 🔧🍕",
      sender: 'ai',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef(null);

  const sendQuery = async () => {
    if (!input.trim()) return;
    const userMsg = { id: Date.now().toString(), text: input, sender: 'user' };
    setMessages((prev) => [...prev, userMsg]);
    const currentInput = input;
    setInput('');
    setLoading(true);

    try {
      const { data } = await API.post('/ai/recommend', { mood: currentInput, budget: 500 });
      const aiResponse = {
        id: Date.now().toString() + 'ai',
        text: data.recommendation || 'I have a suggestion for you!',
        sender: 'ai',
      };
      setMessages((prev) => [...prev, aiResponse]);
    } catch (error) {
      // Fallback mock response
      const aiResponse = {
        id: Date.now().toString() + 'ai',
        text: `Based on your mood, I recommend the "Mechanic Spicy Chicken Pizza" for ₹450. It has extra jalapeños and our signature spicy mechanic sauce. Want me to add it to your cart?`,
        sender: 'ai',
      };
      setMessages((prev) => [...prev, aiResponse]);
    } finally {
      setLoading(false);
      // Auto scroll to bottom
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <TouchableOpacity style={styles.fab} onPress={() => setIsVisible(true)}>
        <Text style={styles.fabIcon}>🤖</Text>
      </TouchableOpacity>

      {/* AI Chat Modal */}
      <Modal visible={isVisible} animationType="slide" transparent={true}>
        <KeyboardAvoidingView
          style={styles.modalContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.chatBox}>
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Mechanic AI 🤖</Text>
              <TouchableOpacity onPress={() => setIsVisible(false)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={[
                  styles.messageBubble,
                  item.sender === 'user' ? styles.userBubble : styles.aiBubble
                ]}>
                  <Text style={styles.messageText}>{item.text}</Text>
                </View>
              )}
              contentContainerStyle={{ padding: 15 }}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            />
            {loading && <Text style={styles.typingIndicator}>Mechanic is typing...</Text>}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Ask AI to suggest food..."
                placeholderTextColor="#666"
                value={input}
                onChangeText={setInput}
                onSubmitEditing={sendQuery}
                returnKeyType="send"
              />
              <TouchableOpacity style={styles.sendBtn} onPress={sendQuery}>
                <Text style={styles.sendBtnText}>➤</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute', bottom: 100, right: 20,
    backgroundColor: COLORS.primary, width: 60, height: 60,
    borderRadius: 30, justifyContent: 'center', alignItems: 'center',
    shadowColor: COLORS.primary, shadowOpacity: 0.5, shadowRadius: 15, elevation: 10
  },
  fabIcon: { fontSize: 28 },
  modalContainer: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' },
  chatBox: {
    height: '80%', backgroundColor: COLORS.background,
    borderTopLeftRadius: 30, borderTopRightRadius: 30,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)'
  },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', padding: 20,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)'
  },
  headerTitle: { color: COLORS.text, fontSize: 18, fontWeight: 'bold' },
  closeBtn: { color: COLORS.text, fontSize: 20 },
  messageBubble: { maxWidth: '80%', padding: 15, borderRadius: 20, marginBottom: 10 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: COLORS.primary },
  aiBubble: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.07)' },
  messageText: { color: COLORS.text, fontSize: 14, lineHeight: 20 },
  typingIndicator: { color: '#666', fontSize: 12, paddingHorizontal: 20, paddingBottom: 5 },
  inputContainer: {
    flexDirection: 'row', padding: 15, gap: 10,
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)'
  },
  input: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 25, paddingHorizontal: 20, paddingVertical: 12,
    color: COLORS.text, fontSize: 14
  },
  sendBtn: {
    backgroundColor: COLORS.primary, width: 48, height: 48,
    borderRadius: 24, justifyContent: 'center', alignItems: 'center'
  },
  sendBtnText: { color: '#FFF', fontSize: 18 }
});
