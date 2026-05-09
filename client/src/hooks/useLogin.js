import { useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getLoginSchema } from '../../../shared/validations/login.schema.js';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { loginService } from '../services/auth.service';
import toast from 'react-hot-toast';

export function useLogin() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const loginSchema = useMemo(() => getLoginSchema(t), [t]);

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      trigger();
    }
  }, [t, trigger]);

  const onSubmit = async (data) => {
    const loadingToast = toast.loading(t('toast.logging_in'));

    try {
      const response = await loginService(data);
      toast.success(t('toast.welcome_back'), { id: loadingToast });

      if (response.data.data?.accessToken) {
        localStorage.setItem('token', response.data.data.accessToken);
      }

      setTimeout(() => navigate('/dashboard'), 1500);

    } catch (error) {
      const serverMessage = error.response?.data?.message || t('toast.login_failed');
      toast.error(serverMessage, { id: loadingToast });
    }
  };

  return { control, handleSubmit, errors, onSubmit };
}