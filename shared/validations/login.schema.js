import { z } from 'zod';

export const getLoginSchema = (t) => z.object({
  email: z
    .string()
    .min(1, { message: t('zod.errors.email_required') })
    .email({ message: t('zod.errors.invalid_email') }),

  password: z
    .string()
    .min(1, { message: t('zod.errors.password_required') })
    .min(8, { message: t('zod.errors.password_min') }),
});
