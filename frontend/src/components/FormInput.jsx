export default function FormInput({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  min,
  max,
  error,
  hint,
}) {
  const inputId = id || name
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined

  return (
    <div className="min-w-0">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-slate-800">
          {label}
          {required && <span className="ml-0.5 text-rose-700" aria-hidden="true">*</span>}
        </label>
      )}
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        min={min}
        max={max}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={`min-h-11 w-full rounded-lg border bg-secondary/40 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-600 focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-0 disabled:bg-stone-100 disabled:text-slate-600 ${
          error
            ? 'border-rose-500 focus-visible:outline-rose-700'
            : 'border-stone-300 focus:border-main focus-visible:outline-main'
        }`}
      />
      {hint && !error && (
        <p id={hintId} className="mt-1 text-xs text-slate-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1 text-xs font-medium text-rose-700" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
