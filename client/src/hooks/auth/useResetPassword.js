import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getResetPasswordSchema } from '../../../../shared/validations/resetPassword.schema.js';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { resetPasswordService } from '../../services/auth.service';
import toast from 'react-hot-toast';

export function useResetPassword() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const resetPasswordSchema = useMemo(() => getResetPasswordSchema(t), [t]);

  const {
    control,
    handleSubmit,
    setError,
    resetField,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    mode: 'onChange',
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data) => {
    const loadingToast = toast.loading(t('toast.resetting_password'));

    try {
      await resetPasswordService({ token, password: data.password });
      toast.success(t('toast.password_reset_success'), { id: loadingToast });
      setTimeout(() => navigate('/login'), 1500);
    } catch (error) {
      const serverMessage = error.response?.data?.message || t('toast.password_reset_failed');
      toast.error(serverMessage, { id: loadingToast });
      resetField('password');
      resetField('confirmPassword');
      setError('password', { type: 'manual', message: serverMessage });
    }
  };

  return { control, handleSubmit, errors, onSubmit, token };
}
