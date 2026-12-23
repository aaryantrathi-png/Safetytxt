import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationsService } from '@/services/api/notifications.service';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setUnreadNotifications } from '@/store/slices/appSlice';
import { queryKeys } from './queryKeys';

export function useNotificationsList() {
  const token = useAppSelector((s) => s.auth.token);
  const dispatch = useAppDispatch();

  return useQuery({
    queryKey: queryKeys.notifications,
    queryFn: async () => {
      const res = await notificationsService.getNotifications();
      dispatch(setUnreadNotifications(res.unread ?? 0));
      return res;
    },
    enabled: Boolean(token),
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationsService.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: () => notificationsService.markAllAsRead(),
    onSuccess: () => {
      dispatch(setUnreadNotifications(0));
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
}
