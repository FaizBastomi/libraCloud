const VARIANT_CLASSES = {
  borrowed: 'bg-amber-50 text-amber-800 ring-amber-700/25',
  returned: 'bg-main/10 text-main ring-main/30',
  outOfStock: 'bg-rose-50 text-rose-700 ring-rose-700/25',
  inStock: 'bg-secondary text-main ring-main/30',
  neutral: 'bg-secondary text-slate-700 ring-stone-400/40',
}

const VARIANT_PREFIX = {
  borrowed: '•',
  returned: '✓',
  outOfStock: '!',
  inStock: '•',
}

export default function StatusBadge({ type = 'neutral', count, label }) {
  let resolvedVariant = type
  let resolvedLabel = label

  if (type === 'borrowed') {
    resolvedLabel = label || 'Dipinjam'
  } else if (type === 'returned') {
    resolvedLabel = label || 'Dikembalikan'
  } else if (type === 'stock') {
    const numericCount = Number(count || 0)
    resolvedVariant = numericCount <= 0 ? 'outOfStock' : 'inStock'
    resolvedLabel = numericCount <= 0 ? 'Habis' : `${numericCount} tersedia`
  }

  const classes = VARIANT_CLASSES[resolvedVariant] || VARIANT_CLASSES.neutral
  const prefix = VARIANT_PREFIX[resolvedVariant]

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${classes}`}
    >
      {prefix && <span aria-hidden="true">{prefix}</span>}
      <span>{resolvedLabel}</span>
    </span>
  )
}
