import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { membershipService } from '@/services/api/membership.service';
import { useAppSelector } from '@/store/hooks';
import { queryKeys } from './queryKeys';

export function useMembershipOptions() {
  const token = useAppSelector((s) => s.auth.token);

  return useQuery({
    queryKey: queryKeys.membershipOptions,
    queryFn: () => membershipService.getOptions(),
    enabled: Boolean(token),
  });
}

export function useCheckoutMembership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (levelId: number) => membershipService.checkout(levelId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
      queryClient.invalidateQueries({ queryKey: queryKeys.myOrders });
    },
  });
}

export function useMyOrders() {
  const token = useAppSelector((s) => s.auth.token);

  return useInfiniteQuery({
    queryKey: queryKeys.myOrders,
    initialPageParam: 1,
    queryFn: ({ pageParam }) => membershipService.getMyOrders(pageParam),
    getNextPageParam: (lastPage) => {
      const current = lastPage.meta?.current_page ?? lastPage.current_page ?? 1;
      const last = lastPage.meta?.last_page ?? lastPage.last_page ?? 1;
      return current < last ? current + 1 : undefined;
    },
    enabled: Boolean(token),
  });
}

export function useCancelMembership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => membershipService.cancelMembership(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
}
