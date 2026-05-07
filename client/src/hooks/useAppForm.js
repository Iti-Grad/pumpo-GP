import { useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLanguage } from '../context/LanguageContext';

export function useAppForm(getSchemaFn, defaultValues = {}) {
  const { t, isRTL } = useLanguage();

  // Memoize the schema to prevent unnecessary re-renders
  const schema = useMemo(() => getSchemaFn(t), [getSchemaFn, t]);

  const form = useForm({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues,
  });

  const { trigger, formState: { errors } } = form;

  // Automatically re-validate when the language changes to update error messages
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      trigger();
    }
  }, [t, trigger, errors]);

  return {
    ...form,
    t,
    isRTL,
  };
}
