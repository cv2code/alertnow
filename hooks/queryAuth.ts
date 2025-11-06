import { loginUser, saveSignupData, updateUserDeviceToken } from '@/function/firebaseService';
import { SignupFormData } from '@/helpers/schema/signUpSchema';
import { useMutation } from '@tanstack/react-query';

export function useSignup() {
  return useMutation({
    mutationFn: (data: Omit<SignupFormData, 'confirmPassword'>) => saveSignupData(data),
    onSuccess: (result:any) => {
      if (result.success) {
        console.log('✅ Signup successful! User ID:', result.id);
      }
    },
    onError: (error) => {
      console.error('❌ Signup mutation failed:', error);
    }
  });
}

export function useLogin() {
  return useMutation({
    mutationFn: ({ identifier, password }: { identifier: string; password: string }) => 
      loginUser(identifier, password),
  });
}

export function useUpdateDeviceToken() {
  return useMutation({
    mutationFn: ({ userId, deviceToken }: { userId: string; deviceToken: string }) => 
      updateUserDeviceToken(userId, deviceToken),
  });
}