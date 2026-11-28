'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { ErrorNotice } from '@/components/ui/misc';
import { useAuth } from '@/context/AuthContext';
import { errorMessage } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { hasErrors, validators, type Errors } from '@/lib/validation';

export function ProfileView() {
  const { user, changePassword, logout } = useAuth();
  const [f, setF] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  if (!user) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errors = {
      current: f.current ? '' : 'Enter your current password',
      next: validators.password(f.next) || (f.next === f.current ? 'New password must differ from the current one' : ''),
      confirm: f.confirm !== f.next ? 'Passwords do not match' : '',
    };
    setErrors(errs);
    setFormError('');
    if (hasErrors(errs)) return;
    setBusy(true);
    try {
      await changePassword(f.current, f.next);
      setF({ current: '', next: '', confirm: '' });
      toast.success('Password changed');
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const row = 'flex justify-between gap-4 py-3 text-sm';
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-line bg-white p-6">
        <h2 className="text-xl font-semibold">Your details</h2>
        <dl className="mt-3 divide-y divide-line">
          <div className={row}><dt className="text-muted">Name</dt><dd className="font-medium">{user.name}</dd></div>
          <div className={row}><dt className="text-muted">Email</dt><dd className="font-medium">{user.email}</dd></div>
          <div className={row}><dt className="text-muted">Phone</dt><dd className="font-medium">{user.phone ?? 'Not provided'}</dd></div>
          <div className={row}><dt className="text-muted">Member since</dt><dd className="font-medium">{formatDate(user.createdAt)}</dd></div>
        </dl>
        <Button variant="outline" className="mt-4" onClick={logout}>Sign out</Button>
      </section>

      <section className="rounded-2xl border border-line bg-white p-6">
        <h2 className="text-xl font-semibold">Change password</h2>
        <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
          {formError && <ErrorNotice message={formError} />}
          <Input id="cur" label="Current password" type="password" autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} error={errors.current} />
          <Input id="new" label="New password" type="password" autoComplete="new-password" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} error={errors.next} hint="At least 8 characters, with a letter and a number." />
          <Input id="conf" label="Confirm new password" type="password" autoComplete="new-password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} error={errors.confirm} />
          <Button type="submit" loading={busy}>Update password</Button>
        </form>
      </section>
    </div>
  );
}
