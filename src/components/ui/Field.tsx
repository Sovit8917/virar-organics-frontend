import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

const base =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-leaf-600 focus:outline-none focus:ring-2 focus:ring-leaf-200';

function Wrap({ label, error, hint, children, id }: { label: string; error?: string; hint?: string; children: ReactNode; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && (
        <p className="mt-1 text-xs text-berry" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  id: string;
}
export function Input({ label, error, hint, id, className = '', ...rest }: FieldProps) {
  return (
    <Wrap label={label} error={error} hint={hint} id={id}>
      <input id={id} aria-invalid={!!error} className={`${base} ${error ? 'border-berry' : 'border-line'} ${className}`} {...rest} />
    </Wrap>
  );
}

interface AreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
  id: string;
}
export function Textarea({ label, error, hint, id, className = '', ...rest }: AreaProps) {
  return (
    <Wrap label={label} error={error} hint={hint} id={id}>
      <textarea id={id} aria-invalid={!!error} className={`${base} min-h-28 ${error ? 'border-berry' : 'border-line'} ${className}`} {...rest} />
    </Wrap>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  id: string;
}
export function Select({ label, error, id, className = '', children, ...rest }: SelectProps) {
  return (
    <Wrap label={label} error={error} id={id}>
      <select id={id} aria-invalid={!!error} className={`${base} ${error ? 'border-berry' : 'border-line'} ${className}`} {...rest}>
        {children}
      </select>
    </Wrap>
  );
}
