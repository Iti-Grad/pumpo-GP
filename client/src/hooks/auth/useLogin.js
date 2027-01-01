import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getLoginSchema } from '../../../../shared/validations/login.schema.js';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { loginService, resendVerificationService } from '../../services/auth.service';
import { useAuthActions } from '../../store/auth/authSelectors';
import toast from 'react-hot-toast';

export function useLogin() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { setAuth } = useAuthActions();

  // Set when the password was right but the email is not verified yet
  const [unverifiedEmail, setUnverifiedEmail] = useState(null);
  const [isResending, setIsResending] = useState(false);

  const loginSchema = useMemo(() => getLoginSchema(t), [t]);

  const {
    control,
    handleSubmit,
    setError,
    resetField,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
    },
  });


  const resendVerification = async () => {
    setIsResending(true);
    try {
      await resendVerificationService(unverifiedEmail);
      toast.success(t('auth.verification_sent'));
    } catch (error) {
      toast.error(error.response?.status === 429 ? t('auth.verification_too_many') : t('auth.verification_failed'));
    } finally {
      setIsResending(false);
    }
  };

  const onSubmit = async (data) => {
    setUnverifiedEmail(null);
    const loadingToast = toast.loading(t('toast.logging_in'));

    try {
      const response = await loginService(data);
      toast.success(t('toast.welcome_back'), { id: loadingToast });

      const { accessToken, user } = response.data.data;

      // save token and user in zustand store (persisted to localStorage)
      setAuth(accessToken, user);

      // redirect based on role
      setTimeout(() => {
        if (user?.role === 'Admin') {
          const adminUrl = import.meta.env.VITE_ADMIN_URL || 'http://localhost:4200';
          window.location.href = `${adminUrl}?token=${accessToken}`;
        } else if (user?.role === 'Coach') {
          navigate('/coach/dashboard');
        } else {
          navigate('/dashboard');
        }
      }, 1500);

    } catch (error) {
      if (error.response?.data?.errors?.[0]?.code === 'EMAIL_NOT_VERIFIED') {
        toast.error(t('auth.email_not_verified'), { id: loadingToast });
        setUnverifiedEmail(data.email);
        return;
      }
      const serverMessage = error.response?.data?.message || t('toast.login_failed');
      toast.error(serverMessage, { id: loadingToast });

      if (serverMessage.toLowerCase().includes('password')) {
        resetField('password');
        setError('password', { type: 'manual', message: serverMessage });
      } else if (serverMessage.toLowerCase().includes('email') || serverMessage.toLowerCase().includes('user')) {
        setError('email', { type: 'manual', message: serverMessage });
      } else {
        setError('email', { type: 'manual', message: serverMessage });
        resetField('password');
      }
    }
  };

  return { control, handleSubmit, errors, onSubmit, unverifiedEmail, resendVerification, isResending };
}