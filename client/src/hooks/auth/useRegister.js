import { useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getRegisterSchema } from '../../../../shared/validations/register.schema.js';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx'
import { registerService } from '../../services/auth.service.js';
import toast from 'react-hot-toast';

export function useRegister() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const registerSchema = useMemo(() => getRegisterSchema(t), [t]);

  const {
    control,
    handleSubmit,
    trigger,
    setError,
    resetField,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      trigger();
    }
  }, [t, trigger]);

  const onSubmit = async (data) => {
    const loadingToast = toast.loading(t('toast.creating_account'));

    try {
      const formattedData = {
        fullName: data.name,
        username: data.email.split('@')[0] + Math.floor(Math.random() * 1000),
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
      };

      await registerService(formattedData);

      toast.success(t('toast.register_success'), { id: loadingToast });

      setTimeout(() => navigate('/login'), 2000);

    } catch (error) {
      const serverMessage = error.response?.data?.message || t('toast.register_failed');

      toast.error(serverMessage, { id: loadingToast });

      if (serverMessage.toLowerCase().includes('exists') || serverMessage.toLowerCase().includes('email')) {
        setError('email', { type: 'manual', message: serverMessage });
      } else if (serverMessage.toLowerCase().includes('password')) {
        resetField('password');
        resetField('confirmPassword');
        setError('password', { type: 'manual', message: serverMessage });
      } else if (serverMessage.toLowerCase().includes('username')) {
        setError('name', { type: 'manual', message: serverMessage });
      } else {
        setError('email', { type: 'manual', message: serverMessage });
      }
    }
  };

  return { control, handleSubmit, errors, onSubmit };
}