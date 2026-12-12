'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { ChangePasswordForm } from '@/components/PasswordForms';

const input = 'w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900';

export default function SettingsPage() {
  const [form, setForm] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/owner/settings')
      .then(({ data: { data } }) =>
        setForm({
          ...data,
          phone: data.phone ?? '',
          address: data.address ?? '',
          taxRate: String(data.taxRate ?? 0),
          serviceChargeRate: String(data.serviceChargeRate ?? 0),
        }),
      )
      .catch(() => setError('Failed to load settings'));
  }, []);

  if (error) return <p className="p-8 text-sm text-red-600">{error}</p>;
  if (!form) return <p className="p-8 text-sm text-neutral-500">Loading…</p>;

  const set = (key: string, value: string | boolean) =>
    setForm({ ...form, [key]: value });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/owner/settings', {
        ...form,
        taxRate: Number(form.taxRate),
        serviceChargeRate: Number(form.serviceChargeRate),
      });
      toast.success('Settings saved');
    } catch (err: any) {
      toast.error(String(err?.response?.data?.message ?? 'Failed to save'));
    } finally {
      setSaving(false);
    }
  };

  const text = (key: string, label: string, max: number, required = false) => (
    <label className="block text-sm text-neutral-600">
      {label}
      <input
        className={input}
        value={form[key]}
        maxLength={max}
        required={required}
        onChange={(e) => set(key, e.target.value)}
      />
    </label>
  );

  const charge = (flag: string, rate: string, label: string) => (
    <div className="flex items-center gap-3 text-sm text-neutral-700">
      <label className="flex w-44 items-center gap-2">
        <input
          type="checkbox"
          checked={form[flag]}
          onChange={(e) => set(flag, e.target.checked)}
        />
        {label}
      </label>
      <input
        type="number"
        min={0}
        max={100}
        step="0.01"
        aria-label={`${label} percent`}
        className={`${input} max-w-28`}
        value={form[rate]}
        disabled={!form[flag]}
        onChange={(e) => set(rate, e.target.value)}
      />
      %
    </div>
  );

  return (
    <div className="h-full overflow-y-auto">
      <form onSubmit={save} className="p-8 max-w-xl space-y-4">
        <h1 className="text-2xl font-semibold text-neutral-900">Settings</h1>
        {text('name', 'Restaurant name', 150, true)}
        {text('phone', 'Phone', 20)}
        {text('address', 'Address', 500)}
        {charge('taxEnabled', 'taxRate', 'Tax')}
        {charge('serviceChargeEnabled', 'serviceChargeRate', 'Service charge')}
        <button
          disabled={saving}
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>
      <div className="px-8 pb-8">
        <ChangePasswordForm />
      </div>
    </div>
  );
}
