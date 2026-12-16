import { z } from 'zod';

const email = z
  .string({ required_error: 'ایمیل الزامی است' })
  .trim()
  .toLowerCase()
  .email('ایمیل معتبر نیست');

const password = z
  .string({ required_error: 'رمز عبور الزامی است' })
  .min(8, 'رمز عبور باید حداقل ۸ کاراکتر باشد')
  .max(72, 'رمز عبور بیش از حد طولانی است')
  .regex(/[A-Za-z]/, 'رمز عبور باید شامل حداقل یک حرف انگلیسی باشد')
  .regex(/\d/, 'رمز عبور باید شامل حداقل یک عدد باشد');

const name = (label: string) =>
  z.string({ required_error: `${label} الزامی است` }).trim().min(2, `${label} باید حداقل ۲ حرف باشد`).max(50);

const phone = z.string().trim().regex(/^09\d{9}$/, 'شماره موبایل معتبر نیست (نمونه: 09123456789)');

export const registerSchema = z.object({
  email,
  password,
  firstName: name('نام'),
  lastName: name('نام خانوادگی'),
  phone: phone.optional(),
});

export const loginSchema = z.object({
  email,
  password: z.string({ required_error: 'رمز عبور الزامی است' }).min(1, 'رمز عبور الزامی است'),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({
  token: z.string({ required_error: 'توکن الزامی است' }).min(10, 'توکن نامعتبر است'),
  password,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string({ required_error: 'رمز عبور فعلی الزامی است' }).min(1, 'رمز عبور فعلی الزامی است'),
  newPassword: password,
});

export const updateProfileSchema = z.object({
  firstName: name('نام').optional(),
  lastName: name('نام خانوادگی').optional(),
  phone: phone.optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
