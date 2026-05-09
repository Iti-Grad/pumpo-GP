import { z } from 'zod';

export const getRegisterSchema = (t) => z
  .object({
    name: z
      .string()
      .min(1, { message: t('zod.errors.name_required') })
      .min(3, { message: t('zod.errors.name_min') }),

    email: z
      .string()
      .min(1, { message: t('zod.errors.email_required') })
      .email({ message: t('zod.errors.invalid_email') }),

    password: z
      .string()
      .min(1, { message: t('zod.errors.password_required') })
      .min(8, { message: t('zod.errors.password_min') })
      .max(20, { message: t('zod.errors.password_max') })
      .regex(/[A-Z]/, { message: t('zod.errors.password_uppercase') })
      .regex(/[0-9]/, { message: t('zod.errors.password_number') })
      .regex(/[!@#$%^&*]/, { message: t('zod.errors.password_special') }),

    confirmPassword: z
      .string()
      .min(1, { message: t('zod.errors.confirm_password_required') }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: t('zod.errors.passwords_dont_match'),
    path: ['confirmPassword'],
  });
