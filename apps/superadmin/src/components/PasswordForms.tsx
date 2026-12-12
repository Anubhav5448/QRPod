'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import { api } from '@/lib/api';

const input = 'w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900';
const button = 'w-full rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-50';

function useSubmit(done: string) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setMessage('');
    try {
      await action();
      setMessage(done);
      return true;
    } catch (err: any) {
      setMessage(
        err?.response?.status === 429
          ? 'Too many attempts. Try again in a minute.'
          : String(err?.response?.data?.message ?? 'Something went wrong'),
      );
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, message, run };
}

const rules: [string, (v: string) => boolean][] = [
  ['At least 12 characters', (v) => v.length >= 12],
  ['An uppercase letter', (v) => /[A-Z]/.test(v)],
  ['A lowercase letter', (v) => /[a-z]/.test(v)],
  ['A number', (v) => /\d/.test(v)],
  ['A symbol', (v) => /[^A-Za-z0-9]/.test(v)],
];

const isStrong = (v: string) => rules.every(([, test]) => test(v));

function Password(props: { label: string; value: string; set: (v: string) => void; min: number }) {
  const [show, setShow] = useState(false);
  return (
    <label className="block text-sm text-neutral-600">
      {props.label}
      <span className="relative block">
        <input
          type={show ? 'text' : 'password'}
          required
          minLength={props.min}
          value={props.value}
          onChange={(e) => props.set(e.target.value)}
          className={`${input} pr-10`}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </span>
    </label>
  );
}

function NewPasswordFields(props: {
  value: string;
  set: (v: string) => void;
  confirm: string;
  setConfirm: (v: string) => void;
}) {
  const passed = rules.filter(([, test]) => test(props.value)).length;
  const strength = passed === 5 ? 'Strong' : passed >= 3 ? 'Medium' : 'Weak';
  const color = passed === 5 ? 'bg-green-600' : passed >= 3 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <>
      <Password label="New password" value={props.value} set={props.set} min={12} />
      {props.value && (
        <div className="space-y-1 text-xs text-neutral-600">
          <div className="h-1.5 rounded bg-neutral-200">
            <div className={`h-1.5 rounded ${color}`} style={{ width: `${passed * 20}%` }} />
          </div>
          <p>
            Strength: {strength} · {props.value.length} characters
          </p>
          <ul>
            {rules.map(([label, test]) => (
              <li key={label} className={test(props.value) ? 'text-green-700' : ''}>
                {test(props.value) ? '✓' : '○'} {label}
              </li>
            ))}
          </ul>
        </div>
      )}
      <Password label="Confirm new password" value={props.confirm} set={props.setConfirm} min={12} />
      {props.confirm && props.confirm !== props.value && (
        <p role="alert" className="text-xs text-red-600">Passwords do not match</p>
      )}
    </>
  );
}

export function ChangePasswordForm() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const { busy, message, run } = useSubmit('Password changed');

  return (
    <form
      className="max-w-sm space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const ok = await run(() =>
          api.post('/superadmin/auth/change-password', { currentPassword: current, newPassword: next }),
        );
        if (ok) {
          setCurrent('');
          setNext('');
          setConfirm('');
        }
      }}
    >
      <h2 className="text-lg font-semibold text-neutral-900">Change password</h2>
      <Password label="Current password" value={current} set={setCurrent} min={8} />
      <NewPasswordFields value={next} set={setNext} confirm={confirm} setConfirm={setConfirm} />
      {message && <p role="status" className="text-sm text-neutral-700">{message}</p>}
      <button disabled={busy || !isStrong(next) || next !== confirm} className={button}>
        Change password
      </button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const { busy, message, run } = useSubmit('If that account exists, a reset link has been sent.');

  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-50 p-4">
      <form
        className="w-full max-w-sm space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => api.post('/superadmin/auth/forgot-password', { email }));
        }}
      >
        <h1 className="text-xl font-semibold text-neutral-900">Forgot password</h1>
        <input
          type="email"
          required
          aria-label="Email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={input}
        />
        {message && <p role="status" className="text-sm text-neutral-700">{message}</p>}
        <button disabled={busy} className={button}>Send reset link</button>
        <Link href="/login" className="block text-center text-sm text-neutral-500">Back to sign in</Link>
      </form>
    </main>
  );
}

export function ResetPasswordForm() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const router = useRouter();
  const { busy, message, run } = useSubmit('Password reset. You can sign in now.');

  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-50 p-4">
      <form
        className="w-full max-w-sm space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!isStrong(password) || password !== confirm) return;
          const token = new URLSearchParams(window.location.search).get('token');
          run(() => api.post('/superadmin/auth/reset-password', { token, newPassword: password })).then((ok) => {
            if (!ok) return;
            toast.success('Password reset. Please sign in.');
            router.replace('/login');
          });
        }}
      >
        <h1 className="text-xl font-semibold text-neutral-900">Set a new password</h1>
        <NewPasswordFields value={password} set={setPassword} confirm={confirm} setConfirm={setConfirm} />
        {message && <p role="status" className="text-sm text-neutral-700">{message}</p>}
        <button disabled={busy || !isStrong(password) || password !== confirm} className={button}>
          Reset password
        </button>
        <Link href="/login" className="block text-center text-sm text-neutral-500">Back to sign in</Link>
      </form>
    </main>
  );
}
