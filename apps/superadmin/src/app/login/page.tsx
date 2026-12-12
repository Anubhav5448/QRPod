'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, AlertCircle, Shield, Eye, EyeOff } from 'lucide-react';
import { api } from '@/lib/api';


const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type FormValues = z.infer<typeof schema>;

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    setServerError(null);
    try {
      await api.post('/superadmin/auth/login', values);
      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 401) {
        setServerError('Invalid email or password.');
      } else if (status === 403) {
        setServerError('This account has been disabled.');
      } else if (status === 429) {
        setServerError('Too many attempts. Try again in a minute.');
      } else {
        setServerError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-neutral-50">
      {/* Brand panel (desktop only) */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-neutral-950 p-12 text-white">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-orange-600/10 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="font-semibold">Platform Admin</span>
        </div>
        <div className="relative">
          <span className="block h-1 w-10 rounded-full bg-orange-500 mb-6" />
          <h2 className="text-4xl font-semibold leading-tight">
            Every restaurant,
            <br />
            one console.
          </h2>
          <p className="mt-4 max-w-sm text-neutral-400">
            Approve, suspend and audit restaurants across the platform.
          </p>
        </div>
        <p className="relative text-xs text-neutral-500">
          SuperAdmin access only
        </p>
      </aside>

      {/* Form panel */}
      <div className="flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Brand (mobile only) */}
        <div className="flex flex-col items-center mb-8 lg:hidden">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center mb-4">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-semibold text-neutral-900">
            Platform Admin
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            SuperAdmin access only
          </p>
        </div>

        <div className="hidden lg:block mb-8">
          <h1 className="text-2xl font-semibold text-neutral-900">
            Sign in
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Enter your SuperAdmin credentials to continue
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-neutral-200 border-t-4 border-t-orange-500 shadow-sm p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-neutral-700 mb-1.5"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                autoFocus
                {...register('email')}
                className="w-full h-11 px-3 rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                placeholder="admin@yourapp.com"
                disabled={submitting}
              />
              {errors.email && (
                <p className="text-xs text-red-600 mt-1.5">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-neutral-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...register('password')}
                  className="w-full h-11 pl-3 pr-11 rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                  placeholder="••••••••"
                  disabled={submitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 transition"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600 mt-1.5">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="text-right">
              <a href="/forgot-password" className="text-sm text-neutral-500 hover:text-neutral-900">
                Forgot password?
              </a>
            </div>

            {serverError && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-100">
                <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                <p className="text-sm text-red-700">{serverError}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-lg bg-orange-600 text-white font-medium shadow-sm shadow-orange-600/20 hover:bg-orange-700 disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-neutral-400 mt-6">
          All sign-in attempts are logged and audited.
        </p>
      </div>
      </div>
    </main>
  );
}