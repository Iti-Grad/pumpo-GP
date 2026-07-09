import { z } from 'zod';

export const getForgotPasswordSchema = (t) => z.object({
  email: z
    .string()
    .min(1, { message: t('zod.errors.email_required') })
    .email({ message: t('zod.errors.invalid_email') }),
});
