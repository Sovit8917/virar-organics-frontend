'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { ErrorNotice } from '@/components/ui/misc';
import { useAuth } from '@/context/AuthContext';
import { errorMessage, fieldErrors } from '@/lib/api';
import { hasErrors, safeNext, validators, type Errors } from '@/lib/validation';

export function RegisterForm() {
  const { register, status } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get('next'));
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    if (status === 'authenticated') router.replace(next);
  }, [status, next, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errors = {
      name: validators.name(f.name),
      email: validators.email(f.email),
      phone: f.phone ? validators.phone(f.phone) : '',
      password: validators.password(f.password),
      confirm: f.confirm !== f.password ? 'Passwords do not match' : '',
    };
    setErrors(errs);
    setFormError('');
    if (hasErrors(errs)) return;
    setBusy(true);
    try {
      await register({ name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim() || undefined, password: f.password });
      toast.success('Account created. Welcome to Virar Organics!');
      router.replace(next);
    } catch (err) {
      const server = fieldErrors(err);
      if (Object.keys(server).length) setErrors(server);
      setFormError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {formError && <ErrorNotice message={formError} />}
      <Input id="name" label="Full name" autoComplete="name" value={f.name} onChange={set('name')} error={errors.name} />
      <Input id="email" label="Email" type="email" autoComplete="email" value={f.email} onChange={set('email')} error={errors.email} />
      <Input id="phone" label="Phone (optional)" type="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} error={errors.phone} />
      <Input id="password" label="Password" type="password" autoComplete="new-password" value={f.password} onChange={set('password')} error={errors.password} hint="At least 8 characters, with a letter and a number." />
      <Input id="confirm" label="Confirm password" type="password" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} error={errors.confirm} />
      <Button type="submit" size="lg" className="w-full" loading={busy}>Create account</Button>
      <p className="text-center text-sm text-muted">
        Already registered?{' '}
        <Link href="/login" className="font-medium text-leaf-700 hover:underline">Sign in</Link>
      </p>
    </form>
  );
}
