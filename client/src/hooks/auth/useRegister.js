import { useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { registerService } from '../../services/auth.service.js';
import toast from 'react-hot-toast';

const getRegisterSchema = (t) => z.object({
  fullName:        z.string().min(3, t('zod.errors.name_min')),
  username:        z.string().min(3, t('zod.errors.name_min')),
  email:           z.string().email(t('zod.errors.invalid_email')),
  phoneNumber:     z.string().optional().or(z.literal('')),
  role:            z.enum(['Customer', 'Coach']).default('Customer'),
  password:        z.string().min(8, t('zod.errors.password_min')),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: t('zod.errors.passwords_dont_match'),
  path: ['confirmPassword'],
});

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
      fullName:        '',
      username:        '',
      email:           '',
      phoneNumber:     '',
      role:            'Customer',
      password:        '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (Object.keys(errors).length > 0) trigger();
  }, [t, trigger]);

  const onSubmit = async (data) => {
    const loadingToast = toast.loading(t('toast.creating_account'));
    try {
      const payload = {
        fullName:    data.fullName,
        username:    data.username,
        email:       data.email,
        password:    data.password,
        role:        data.role,
      };
      
      if (data.phoneNumber) {
        payload.phone = data.phoneNumber;
        payload.phoneNumber = data.phoneNumber;
      }

      await registerService(payload);
      toast.success(t('toast.register_success'), { id: loadingToast });
      setTimeout(() => navigate('/login'), 2000);
    } catch (error) {
      const serverMessage = error.response?.data?.message || t('toast.register_failed');
      toast.error(serverMessage, { id: loadingToast });

      if (serverMessage.toLowerCase().includes('email')) {
        setError('email', { type: 'manual', message: serverMessage });
      } else if (serverMessage.toLowerCase().includes('username')) {
        setError('username', { type: 'manual', message: serverMessage });
      } else if (serverMessage.toLowerCase().includes('password')) {
        resetField('password');
        resetField('confirmPassword');
        setError('password', { type: 'manual', message: serverMessage });
      } else {
        setError('email', { type: 'manual', message: serverMessage });
      }
    }
  };

  return { control, handleSubmit, errors, onSubmit };
}