import { useThemedStyles } from '../theme/ThemeContext';
import { useEffect, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getAIAssistantDemoResponse } from '../utils/aiAssistantDemo';

type MessageRole = 'assistant' | 'user';

type ChatMessage = {
  id: string;
  role: MessageRole;
  text: string;
};

type AIAssistantScreenProps = {
  onBack: () => void;
};

const suggestedPrompts = [
  'My computer is running slowly',
  'There is a water leak',
  'My appliance is not working',
];

export default function AIAssistantScreen({
  onBack,
}: AIAssistantScreenProps) {
  const styles = useThemedStyles(baseStyles);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi, I’m the FixMate demo assistant. Tell me what you have noticed, and I can share general, safety-first information. My replies are predefined demo responses—not actual AI advice or a diagnosis.',
    },
  ]);
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState('');
  const [isResponding, setIsResponding] = useState(false);
  const nextMessageId = useRef(0);
  const conversationRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const pendingResponse = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (pendingResponse.current !== null) {
        clearTimeout(pendingResponse.current);
      }
    },
    [],
  );

  const createMessageId = () => {
    const id = `message-${nextMessageId.current}`;
    nextMessageId.current += 1;
    return id;
  };

  const sendMessage = (messageText: string) => {
    const trimmedMessage = messageText.trim();
    if (!trimmedMessage) {
      setInputError('Enter a repair question or choose a suggested prompt.');
      return;
    }

    if (isResponding) return;

    setInputError('');
    setInput('');
    const userMessageId = createMessageId();
    setMessages((currentMessages) => [
      ...currentMessages,
      { id: userMessageId, role: 'user', text: trimmedMessage },
    ]);
    setIsResponding(true);

    pendingResponse.current = setTimeout(() => {
      const assistantMessageId = createMessageId();
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: assistantMessageId,
          role: 'assistant',
          text: getAIAssistantDemoResponse(trimmedMessage),
        },
      ]);
      pendingResponse.current = null;
      setIsResponding(false);
    }, 450);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : Platform.OS === 'android'
              ? 'height'
              : undefined
        }
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              onPress={onBack}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.backText}>← Home</Text>
            </Pressable>
            <View style={styles.headerTitleGroup}>
              <View style={styles.assistantMark}>
                <Text style={styles.assistantMarkText}>✦</Text>
              </View>
              <View>
                <Text style={styles.headerTitle}>FixMate Assistant</Text>
                <Text style={styles.headerSubtitle}>Safety-first demo</Text>
              </View>
            </View>
            <View style={styles.headerSpacer} />
          </View>

          <View style={styles.disclaimer}>
            <Text style={styles.disclaimerTitle}>Demo assistant</Text>
            <Text style={styles.disclaimerText}>
              Replies use simple keyword matching. They are not AI-generated,
              professional advice, or a diagnosis.
            </Text>
          </View>

          <ScrollView
            ref={conversationRef}
            style={styles.conversation}
            contentContainerStyle={styles.conversationContent}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() =>
              conversationRef.current?.scrollToEnd({ animated: true })
            }
          >
            {messages.map((message) => {
              const isUser = message.role === 'user';

              return (
                <View
                  key={message.id}
                  style={[
                    styles.messageRow,
                    isUser && styles.userMessageRow,
                  ]}
                >
                  {!isUser && (
                    <View style={styles.messageAvatar}>
                      <Text style={styles.messageAvatarText}>✦</Text>
                    </View>
                  )}
                  <View
                    accessibilityLiveRegion={
                      !isUser ? 'polite' : undefined
                    }
                    style={[
                      styles.messageBubble,
                      isUser
                        ? styles.userMessageBubble
                        : styles.assistantMessageBubble,
                    ]}
                  >
                    <Text
                      style={[
                        styles.messageLabel,
                        isUser
                          ? styles.userMessageLabel
                          : styles.assistantMessageLabel,
                      ]}
                    >
                      {isUser ? 'You' : 'FixMate demo'}
                    </Text>
                    <Text
                      style={[
                        styles.messageText,
                        isUser
                          ? styles.userMessageText
                          : styles.assistantMessageText,
                      ]}
                    >
                      {message.text}
                    </Text>
                  </View>
                </View>
              );
            })}

            {isResponding && (
              <View style={styles.typingNotice}>
                <Text style={styles.typingText}>Preparing a demo response…</Text>
              </View>
            )}

            {messages.length === 1 && (
              <View style={styles.suggestions}>
                <Text style={styles.suggestionsTitle}>Try a demo prompt</Text>
                {suggestedPrompts.map((prompt) => (
                  <Pressable
                    accessibilityRole="button"
                    key={prompt}
                    onPress={() => sendMessage(prompt)}
                    style={({ pressed }) => [
                      styles.suggestionButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.suggestionText}>{prompt}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </ScrollView>

          <View style={styles.composer}>
            {inputError !== '' && (
              <Text accessibilityLiveRegion="polite" style={styles.inputError}>
                {inputError}
              </Text>
            )}
            <View style={styles.inputRow}>
              <TextInput
                accessibilityLabel="Type a repair question"
                value={input}
                onChangeText={(value) => {
                  setInput(value);
                  if (inputError) setInputError('');
                }}
                onSubmitEditing={() => sendMessage(input)}
                placeholder="Describe what you noticed…"
                placeholderTextColor={colors.slate400}
                returnKeyType="send"
                maxLength={500}
                style={styles.messageInput}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Send message"
                disabled={isResponding}
                onPress={() => sendMessage(input)}
                style={({ pressed }) => [
                  styles.sendButton,
                  isResponding && styles.sendButtonDisabled,
                  pressed && !isResponding && styles.pressed,
                ]}
              >
                <Text style={styles.sendButtonText}>Send</Text>
              </Pressable>
            </View>
            <Text style={styles.composerNote}>
              Do not share sensitive information. For hazards, contact a
              qualified technician.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const colors = {
  background: '#FAF8FF',
  navy: '#173B57',
  teal: '#007B67',
  white: '#FFFFFF',
  paleLavender: '#E8EAFE',
  paleTeal: '#E8F6F2',
  border: '#E2E8F0',
  slate100: '#F1F5F9',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  warningBackground: '#FFF7ED',
  warningText: '#9A3412',
} as const;

const baseStyles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  container: {
    alignSelf: 'center',
    flex: 1,
    maxWidth: 820,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  backButton: {
    borderRadius: 8,
    minWidth: 76,
    paddingVertical: 8,
  },
  backText: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '700',
  },
  headerTitleGroup: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  assistantMark: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 12,
    height: 38,
    justifyContent: 'center',
    marginRight: 10,
    width: 38,
  },
  assistantMarkText: {
    color: colors.white,
    fontSize: 22,
  },
  headerTitle: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: colors.teal,
    fontSize: 11,
    marginTop: 2,
  },
  headerSpacer: {
    minWidth: 76,
  },
  disclaimer: {
    backgroundColor: colors.paleLavender,
    borderRadius: 12,
    marginHorizontal: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  disclaimerTitle: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '800',
  },
  disclaimerText: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  conversation: {
    flex: 1,
    marginTop: 8,
  },
  conversationContent: {
    alignSelf: 'center',
    flexGrow: 1,
    maxWidth: 780,
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 12,
    width: '100%',
  },
  messageRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    marginBottom: 14,
  },
  userMessageRow: {
    justifyContent: 'flex-end',
  },
  messageAvatar: {
    alignItems: 'center',
    backgroundColor: colors.paleTeal,
    borderRadius: 15,
    height: 30,
    justifyContent: 'center',
    marginBottom: 3,
    marginRight: 8,
    width: 30,
  },
  messageAvatarText: {
    color: colors.teal,
    fontSize: 17,
  },
  messageBubble: {
    borderRadius: 16,
    maxWidth: '86%',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  assistantMessageBubble: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderBottomLeftRadius: 5,
  },
  userMessageBubble: {
    backgroundColor: colors.navy,
    borderBottomRightRadius: 5,
  },
  messageLabel: {
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 4,
  },
  assistantMessageLabel: {
    color: colors.teal,
  },
  userMessageLabel: {
    color: '#BFEADF',
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  assistantMessageText: {
    color: colors.slate600,
  },
  userMessageText: {
    color: colors.white,
  },
  typingNotice: {
    alignSelf: 'flex-start',
    backgroundColor: colors.slate100,
    borderRadius: 10,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  typingText: {
    color: colors.slate500,
    fontSize: 12,
  },
  suggestions: {
    alignItems: 'flex-start',
    marginBottom: 12,
    marginLeft: 38,
  },
  suggestionsTitle: {
    color: colors.slate500,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  suggestionButton: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 7,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  suggestionText: {
    color: colors.navy,
    fontSize: 12,
  },
  composer: {
    backgroundColor: colors.white,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingBottom: 8,
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  inputError: {
    color: colors.warningText,
    fontSize: 12,
    marginBottom: 6,
  },
  inputRow: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    maxWidth: 780,
    width: '100%',
  },
  messageInput: {
    backgroundColor: colors.slate100,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    color: colors.navy,
    flex: 1,
    fontSize: 14,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  sendButton: {
    alignItems: 'center',
    backgroundColor: colors.teal,
    borderRadius: 12,
    justifyContent: 'center',
    marginLeft: 8,
    minHeight: 46,
    minWidth: 62,
    paddingHorizontal: 14,
  },
  sendButtonDisabled: {
    opacity: 0.55,
  },
  sendButtonText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  composerNote: {
    alignSelf: 'center',
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 7,
    maxWidth: 780,
    width: '100%',
  },
  pressed: {
    opacity: 0.78,
  },
});
