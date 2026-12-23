import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/useTheme';
import { useAppSelector } from '@/store/hooks';
import { useAssistantChat } from '@/hooks/queries/useContent';
import type { AssistantMessage } from '@/types/models';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { SignInPromptCard } from '@/components/ui/StateViews';

export default function ChatTabScreen() {
  const router = useRouter();
  const { colors, themeVars } = useTheme();
  const token = useAppSelector((s) => s.auth.token);
  const chatMutation = useAssistantChat();

  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      role: 'assistant',
      content: 'Hi! Ask me anything about your SafetyTXT courses, quizzes, or certificates.',
    },
  ]);
  const [input, setInput] = useState('');

  const handleSend = async () => {
    const text = input.trim();
    if (!text || chatMutation.isPending) return;

    const nextMessages: AssistantMessage[] = [
      ...messages,
      { role: 'user', content: text },
    ];
    setMessages(nextMessages);
    setInput('');

    try {
      const res = await chatMutation.mutateAsync(nextMessages);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.reply || 'Sorry, I could not generate a response.',
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            err instanceof Error
              ? err.message
              : 'Assistant is temporarily unavailable. Please try again.',
        },
      ]);
    }
  };

  if (!token) {
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="eyebrow" eyebrow="SAFETYTXT ASSISTANT" />
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 40 }}>
          <PageTitleBlock
            eyebrow="AI SUPPORT"
            title="SafetyTXT Chat"
            subtitle="Ask about courses, quizzes, or certificates."
          />
          <SignInPromptCard
            onLogin={() => router.push('/auth/login')}
            onRegister={() => router.push('/auth/register')}
          />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader variant="eyebrow" eyebrow="SAFETYTXT ASSISTANT" />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ padding: 16, gap: 10 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-row flex-wrap gap-2 mb-2">
            {[
              'Where is my certificate?',
              'How do I complete a course?',
              'Show my active courses',
            ].map((prompt) => (
              <Pressable
                key={prompt}
                onPress={() => setInput(prompt)}
                className="px-3 py-2 rounded-full bg-surface border border-border active:bg-subtle"
              >
                <Text className="font-poppins-medium text-[12px] text-ink">
                  {prompt}
                </Text>
              </Pressable>
            ))}
          </View>

          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <View
                key={idx}
                className={`max-w-[85%] rounded-card p-3.5 ${
                  isUser
                    ? 'self-end bg-secondary'
                    : 'self-start bg-surface border border-border'
                }`}
              >
                <Text
                  className={`font-poppins text-[14px] leading-[20px] ${
                    isUser ? 'text-white' : 'text-ink'
                  }`}
                >
                  {msg.content}
                </Text>
              </View>
            );
          })}
        </ScrollView>

        <View className="bg-surface border-t border-border px-4 py-3 flex-row items-center gap-2">
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Ask SafetyTXT Assistant..."
            placeholderTextColor={colors.mutedText}
            onSubmitEditing={handleSend}
            className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-background border border-border font-poppins text-[14px] text-ink"
          />
          <Pressable
            onPress={handleSend}
            disabled={chatMutation.isPending || !input.trim()}
            className="w-11 h-11 rounded-xl bg-primary items-center justify-center active:opacity-80"
          >
            <Ionicons name="send" size={18} color={colors.onPrimary} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
