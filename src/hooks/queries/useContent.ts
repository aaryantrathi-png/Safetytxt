import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import {
  contentService,
  type ContactFormPayload,
} from '@/services/api/content.service';
import { assistantService } from '@/services/api/assistant.service';
import type { AssistantMessage } from '@/types/models';
import { queryKeys } from './queryKeys';

export function usePublicPosts() {
  return useInfiniteQuery({
    queryKey: queryKeys.publicPosts,
    initialPageParam: 1,
    queryFn: ({ pageParam }) => contentService.getPosts(pageParam),
    getNextPageParam: (lastPage) => {
      const current = lastPage.meta?.current_page ?? lastPage.current_page ?? 1;
      const last = lastPage.meta?.last_page ?? lastPage.last_page ?? 1;
      return current < last ? current + 1 : undefined;
    },
  });
}

export function usePublicPostDetail(slug: string) {
  return useQuery({
    queryKey: queryKeys.publicPost(slug),
    queryFn: () => contentService.getPageOrPost(slug, 'post'),
    enabled: Boolean(slug),
  });
}

export function useSubmitContact() {
  return useMutation({
    mutationFn: (payload: ContactFormPayload) =>
      contentService.submitContact(payload),
  });
}

export function useAssistantChat() {
  return useMutation({
    mutationFn: (messages: AssistantMessage[]) => assistantService.chat(messages),
  });
}
