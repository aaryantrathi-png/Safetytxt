import { requestWithSessionGuard } from './client';
import type { AssistantMessage } from '@/types/models';

export interface AssistantChatResponse {
  reply: string;
  mode: string;
}

export const assistantService = {
  async chat(messages: AssistantMessage[]): Promise<AssistantChatResponse> {
    return requestWithSessionGuard<AssistantChatResponse>({
      method: 'POST',
      url: '/assistant/chat',
      data: { messages: messages.slice(-20) },
    });
  },
};
