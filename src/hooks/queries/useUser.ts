import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  userService,
  type ChangePasswordPayload,
  type UpdateProfilePayload,
} from '@/services/api/user.service';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setUser } from '@/store/slices/authSlice';
import { queryKeys } from './queryKeys';

export function useMe() {
  const token = useAppSelector((s) => s.auth.token);
  const dispatch = useAppDispatch();

  return useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => {
      const profile = await userService.getMe();
      dispatch(setUser(profile));
      return profile;
    },
    enabled: Boolean(token),
  });
}

export function useUpdateMe() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => userService.updateMe(payload),
    onSuccess: (updatedUser) => {
      dispatch(setUser(updatedUser));
      queryClient.setQueryData(queryKeys.me, updatedUser);
    },
  });
}

export function useUpdatePassword() {
  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) =>
      userService.updatePassword(payload),
  });
}

export function useTwoFactorStatus() {
  const token = useAppSelector((s) => s.auth.token);

  return useQuery({
    queryKey: queryKeys.twoFactor,
    queryFn: () => userService.getTwoFactorStatus(),
    enabled: Boolean(token),
  });
}

export function useStartTwoFactorSetup() {
  return useMutation({
    mutationFn: (password: string) => userService.startTwoFactorSetup(password),
  });
}

export function useConfirmTwoFactor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (code: string) => userService.confirmTwoFactor(code),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.twoFactor });
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
}

export function useRegenerateRecoveryCodes() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (password: string) =>
      userService.regenerateRecoveryCodes(password),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.twoFactor });
    },
  });
}

export function useDisableTwoFactor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (password: string) => userService.disableTwoFactor(password),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.twoFactor });
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
}
