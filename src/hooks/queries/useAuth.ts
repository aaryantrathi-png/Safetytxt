import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  authService,
  type ForgotPasswordPayload,
  type LoginPayload,
  type RegisterPayload,
  type ResetPasswordPayload,
  type TwoFactorLoginPayload,
  type VerifyPasswordOtpPayload,
} from '@/services/api/auth.service';
import { useAppDispatch } from '@/store/hooks';
import {
  clearAuthSession,
  persistSession,
  setTwoFactorChallenge,
} from '@/store/slices/authSlice';
import { unregisterPushTokenFromServer } from '@/utils/pushNotifications';

export function useLogin() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const res = await authService.login(payload);
      if ('two_factor_required' in res && res.two_factor_required) {
        dispatch(setTwoFactorChallenge(res.challenge));
        return { twoFactorRequired: true as const, challenge: res.challenge };
      }
      await dispatch(persistSession({ token: res.token, user: res.user })).unwrap();
      return { twoFactorRequired: false as const, user: res.user };
    },
    onSuccess: (result) => {
      if (!result.twoFactorRequired) {
        queryClient.invalidateQueries();
      }
    },
  });
}

export function useLoginTwoFactor() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: TwoFactorLoginPayload) => {
      const res = await authService.loginTwoFactor(payload);
      await dispatch(persistSession({ token: res.token, user: res.user })).unwrap();
      return res.user;
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });
}

export function useRegister() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const res = await authService.register(payload);
      await dispatch(persistSession({ token: res.token, user: res.user })).unwrap();
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });
}

export function useLogout() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await unregisterPushTokenFromServer();
      try {
        await authService.logout();
      } catch {
        // Always clear local session even if server token was already revoked
      }
      await dispatch(clearAuthSession()).unwrap();
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useRequestPasswordOtp() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) =>
      authService.requestPasswordOtp(payload),
  });
}

export function useVerifyPasswordOtp() {
  return useMutation({
    mutationFn: (payload: VerifyPasswordOtpPayload) =>
      authService.verifyPasswordOtp(payload),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) =>
      authService.resetPassword(payload),
  });
}
