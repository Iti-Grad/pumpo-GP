import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getForgotPasswordSchema } from '../../../../shared/validations/forgotPassword.schema.js';
import { useLanguage } from '../../context/LanguageContext';
import { forgotPasswordService } from '../../services/auth.service';
import toast from 'react-hot-toast';

export function useForgotPassword() {
  const { t } = useLanguage();
  const [sent, setSent] = useState(false);

  const forgotPasswordSchema = useMemo(() => getForgotPasswordSchema(t), [t]);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data) => {
    const loadingToast = toast.loading(t('toast.sending_reset_link'));

    try {
      await forgotPasswordService(data);
      toast.success(t('toast.reset_link_sent'), { id: loadingToast });
      setSent(true);
    } catch (error) {
      const serverMessage = error.response?.data?.message || t('toast.reset_link_failed');
      toast.error(serverMessage, { id: loadingToast });
      setError('email', { type: 'manual', message: serverMessage });
    }
  };

  return { control, handleSubmit, errors, onSubmit, sent };
}
