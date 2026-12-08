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
      <label htmlFor={id} className="text-xs font-semibold">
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
        className="w-full rounded-none border border-line bg-white px-4 py-[15px] text-base focus:border-blue focus:shadow-[0_0_0_3px_rgba(36,91,219,0.08)] lg:text-sm"
      />
      {error && (
        <small id={errId} role="alert" className="text-xs text-danger">
          {error}
        </small>
      )}
    </div>
  )
}
