import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { AppButton, EmptyState } from '../components/FormControls';
import { colors, fontFamily, radii, typography } from '../theme/tokens';

export type DemoThreadMessage = {
  id: string;
  sender: 'self' | 'other';
  text: string;
  timestamp: string;
};

export type DemoMessageThread = {
  id: string;
  participantName: string;
  participantRole: string;
  requestId?: string;
  topic: string;
  messages: DemoThreadMessage[];
};

type MessagesScreenProps = {
  roleLabel: 'Customer' | 'Technician';
  threads: DemoMessageThread[];
  onSendMessage: (threadId: string, text: string) => void;
};

export default function MessagesScreen({
  roleLabel,
  threads,
  onSendMessage,
}: MessagesScreenProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;
  const [selectedThreadId, setSelectedThreadId] = useState<string>(
    threads[0]?.id ?? '',
  );
  const [draft, setDraft] = useState('');

  const activeThread =
    threads.find((t) => t.id === selectedThreadId) ?? threads[0] ?? null;

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed || !activeThread) return;
    onSendMessage(activeThread.id, trimmed);
    setDraft('');
  };

  if (threads.length === 0) {
    return (
      <EmptyState
        icon="💬"
        title="No messages yet"
        message="Conversations with local technicians or customers about active service requests will appear here."
      />
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.eyebrow}>{roleLabel.toUpperCase()} · MESSAGES</Text>
          <Text style={styles.title}>Messages</Text>
          <Text style={styles.subtitle}>
            Coordinate repair visits and clarify problem details in-app.
          </Text>
        </View>
      </View>

      <View style={styles.demoNotice}>
        <Text style={styles.demoNoticeText}>
          Session demo only · Messages stay in local app memory and are not sent
          over live SMS or a backend server.
        </Text>
      </View>

      <View style={isWide ? styles.splitLayout : styles.stackLayout}>
        <View style={[styles.threadList, isWide && styles.threadListWide]}>
          <Text style={styles.panelTitle}>Conversations</Text>
          {threads.map((thread) => {
            const isSelected = thread.id === activeThread?.id;
            const lastMsg = thread.messages[thread.messages.length - 1];

            return (
              <Pressable
                key={thread.id}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => setSelectedThreadId(thread.id)}
                style={({ pressed }) => [
                  styles.threadCard,
                  isSelected && styles.threadCardSelected,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.threadHeader}>
                  <Text style={styles.threadName}>
                    {thread.participantName}
                  </Text>
                  {thread.requestId && (
                    <Text style={styles.threadRef}>{thread.requestId}</Text>
                  )}
                </View>
                <Text style={styles.threadTopic}>{thread.topic}</Text>
                {lastMsg && (
                  <Text numberOfLines={1} style={styles.threadPreview}>
                    {lastMsg.sender === 'self' ? 'You: ' : ''}
                    {lastMsg.text}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>

        {activeThread && (
          <View style={[styles.chatPanel, isWide && styles.chatPanelWide]}>
            <View style={styles.chatHeader}>
              <View>
                <Text style={styles.chatTitle}>
                  {activeThread.participantName}
                </Text>
                <Text style={styles.chatSubtitle}>
                  {activeThread.participantRole} · {activeThread.topic}
                </Text>
              </View>
              {activeThread.requestId && (
                <View style={styles.refPill}>
                  <Text style={styles.refPillText}>
                    {activeThread.requestId}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.messagesList}>
              {activeThread.messages.map((msg) => {
                const isSelf = msg.sender === 'self';
                return (
                  <View
                    key={msg.id}
                    style={[
                      styles.bubbleRow,
                      isSelf ? styles.bubbleRowSelf : styles.bubbleRowOther,
                    ]}
                  >
                    <View
                      style={[
                        styles.bubble,
                        isSelf ? styles.bubbleSelf : styles.bubbleOther,
                      ]}
                    >
                      <Text
                        style={[
                          styles.bubbleText,
                          isSelf
                            ? styles.bubbleTextSelf
                            : styles.bubbleTextOther,
                        ]}
                      >
                        {msg.text}
                      </Text>
                      <Text
                        style={[
                          styles.bubbleTime,
                          isSelf
                            ? styles.bubbleTimeSelf
                            : styles.bubbleTimeOther,
                        ]}
                      >
                        {msg.timestamp}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={styles.composerRow}>
              <TextInput
                accessibilityLabel="Write a message"
                onChangeText={setDraft}
                onSubmitEditing={handleSend}
                placeholder="Write a clear message..."
                placeholderTextColor={colors.secondaryText}
                style={styles.composerInput}
                value={draft}
              />
              <AppButton
                disabled={draft.trim().length === 0}
                label="Send"
                onPress={handleSend}
                variant="secondary"
              />
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
  },
  headerRow: {
    marginBottom: 14,
  },
  eyebrow: {
    color: colors.secondary,
    fontFamily,
    fontSize: typography.eyebrow,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    color: colors.primary,
    fontFamily,
    fontSize: typography.pageTitle,
    fontWeight: '800',
    marginTop: 4,
  },
  subtitle: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.bodySmall,
    marginTop: 4,
  },
  demoNotice: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    marginBottom: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  demoNoticeText: {
    color: colors.primaryContainer,
    fontFamily,
    fontSize: typography.caption,
    lineHeight: 18,
  },
  splitLayout: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 18,
  },
  stackLayout: {
    flexDirection: 'column',
    gap: 16,
  },
  threadList: {
    gap: 8,
    width: '100%',
  },
  threadListWide: {
    flex: 0.85,
  },
  panelTitle: {
    color: colors.primary,
    fontFamily,
    fontSize: typography.subtitle,
    fontWeight: '800',
    marginBottom: 4,
  },
  threadCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: 14,
  },
  threadCardSelected: {
    backgroundColor: colors.tealSoft,
    borderColor: colors.secondary,
  },
  threadHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  threadName: {
    color: colors.primary,
    fontFamily,
    fontSize: typography.body,
    fontWeight: '800',
  },
  threadRef: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.caption,
    fontWeight: '700',
  },
  threadTopic: {
    color: colors.secondary,
    fontFamily,
    fontSize: typography.caption,
    fontWeight: '700',
    marginTop: 3,
  },
  threadPreview: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.bodySmall,
    marginTop: 6,
  },
  chatPanel: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    overflow: 'hidden',
    width: '100%',
  },
  chatPanelWide: {
    flex: 1.35,
  },
  chatHeader: {
    alignItems: 'center',
    backgroundColor: colors.surfaceSubtle,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 14,
    gap: 8,
  },
  chatTitle: {
    color: colors.primary,
    fontFamily,
    fontSize: typography.subtitle,
    fontWeight: '800',
  },
  chatSubtitle: {
    color: colors.secondaryText,
    fontFamily,
    fontSize: typography.caption,
    marginTop: 2,
  },
  refPill: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  refPillText: {
    color: colors.primary,
    fontFamily,
    fontSize: typography.caption,
    fontWeight: '700',
  },
  messagesList: {
    gap: 10,
    minHeight: 220,
    padding: 16,
  },
  bubbleRow: {
    flexDirection: 'row',
    width: '100%',
  },
  bubbleRowSelf: {
    justifyContent: 'flex-end',
  },
  bubbleRowOther: {
    justifyContent: 'flex-start',
  },
  bubble: {
    borderRadius: radii.md,
    maxWidth: '82%',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleSelf: {
    backgroundColor: colors.primary,
  },
  bubbleOther: {
    backgroundColor: colors.surfaceSubtle,
    borderColor: colors.border,
    borderWidth: 1,
  },
  bubbleText: {
    fontFamily,
    fontSize: typography.bodySmall,
    lineHeight: 20,
  },
  bubbleTextSelf: {
    color: colors.white,
  },
  bubbleTextOther: {
    color: colors.mainText,
  },
  bubbleTime: {
    fontFamily,
    fontSize: 11,
    marginTop: 4,
  },
  bubbleTimeSelf: {
    color: '#CBD5E1',
  },
  bubbleTimeOther: {
    color: colors.secondaryText,
  },
  composerRow: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  composerInput: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    color: colors.mainText,
    flex: 1,
    fontFamily,
    fontSize: typography.bodySmall,
    minHeight: 48,
    paddingHorizontal: 14,
  },
  pressed: {
    opacity: 0.78,
  },
});
