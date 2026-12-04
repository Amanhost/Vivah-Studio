import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export function FieldLabel({
  label,
  optional,
  hint,
  error,
  children,
}: {
  label: string;
  optional?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 flex items-baseline justify-between gap-3 font-medium text-ink">
        {label}
        {optional ? <span className="text-xs font-normal text-ink/50">{optional}</span> : null}
      </span>
      {children}
      {error ? <span className="mt-1 block text-xs text-red-700">{error}</span> : null}
      {!error && hint ? <span className="mt-1 block text-xs text-ink/55">{hint}</span> : null}
    </label>
  );
}

const controlClass =
  'w-full rounded-2xl border border-ink/15 bg-white px-3 py-2 text-sm text-ink outline-none ring-wine/30 focus:border-wine focus:ring-2';

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function TextInput(props, ref) {
  return <input {...props} ref={ref} className={cn(controlClass, props.className)} />;
});

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function TextArea(props, ref) {
  return <textarea {...props} ref={ref} className={cn(controlClass, 'min-h-28 resize-y', props.className)} />;
});

export const SelectInput = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function SelectInput(props, ref) {
  return <select {...props} ref={ref} className={cn(controlClass, props.className)} />;
});
