export default function FormSelect({
  id,
  name,
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Pilih opsi...',
  required = false,
  disabled = false,
  error,
  hint,
}) {
  const selectId = id || name
  const hintId = hint ? `${selectId}-hint` : undefined
  const errorId = error ? `${selectId}-error` : undefined
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined

  return (
    <div className="min-w-0">
      {label && (
        <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-slate-800">
          {label}
          {required && <span className="ml-0.5 text-rose-700" aria-hidden="true">*</span>}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={`min-h-11 w-full rounded-lg border bg-secondary/40 px-3 py-2 text-sm text-slate-900 focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-0 disabled:bg-stone-100 disabled:text-slate-600 ${
          error
            ? 'border-rose-500 focus-visible:outline-rose-700'
            : 'border-stone-300 focus:border-main focus-visible:outline-main'
        }`}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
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
