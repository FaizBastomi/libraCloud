const ACCENT_CLASSES = {
  main: 'border-main/30 bg-white text-main',
  soft: 'border-stone-200 bg-white text-slate-700',
  amber: 'border-amber-300 bg-amber-50/50 text-amber-900',
  emerald: 'border-main bg-main text-secondary',
}

export default function StatCard({ label, value, hint, accent = 'soft', loading = false }) {
  const isInverted = accent === 'emerald'
  const accentStyle = ACCENT_CLASSES[accent] || ACCENT_CLASSES.soft

  return (
    <div className={`rounded-xl border p-4 shadow-xs sm:p-5 ${accentStyle}`}>
      <p
        className={`text-xs font-semibold tracking-wide uppercase ${
          isInverted ? 'text-[#d9e6e0]' : 'text-slate-600'
        }`}
      >
        {label}
      </p>
      <p
        className={`mt-2 font-heading text-2xl font-bold sm:text-3xl ${
          isInverted ? 'text-secondary' : 'text-main'
        }`}
      >
        {loading ? (
          <span
            className={`inline-block h-8 w-16 animate-pulse rounded ${
              isInverted ? 'bg-secondary/20' : 'bg-stone-200'
            }`}
          />
        ) : (
          value
        )}
      </p>
      {hint && (
        <p className={`mt-1.5 text-xs ${isInverted ? 'text-[#d9e6e0]' : 'text-slate-600'}`}>
          {hint}
        </p>
      )}
    </div>
  )
}
