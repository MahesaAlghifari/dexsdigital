interface FormFieldProps {
  label: string
  name: string
  type?: string
  placeholder?: string
  error?: string
  required?: boolean
  autoComplete?: string
  inputMode?: 'text' | 'email' | 'url' | 'tel'
}

export function FormField({
  label,
  name,
  type = 'text',
  placeholder,
  error,
  required = false,
  autoComplete,
  inputMode,
}: FormFieldProps) {
  const id = `contact-${name}`
  const errId = `${id}-error`

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-display text-sm font-bold text-navy">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-required={required || undefined}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? errId : undefined}
        className="w-full rounded-none border-2 border-navy/25 bg-ice/30 px-4 py-3.5 text-base font-medium text-navy placeholder:text-slate focus:border-blue focus:bg-white focus:outline-none"
      />
      {error && (
        <small id={errId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </small>
      )}
    </div>
  )
}
