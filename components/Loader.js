export function Loader({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-white/40">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-brand-400" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, desc }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      {Icon && (
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-white/30">
          <Icon size={26} />
        </div>
      )}
      <h3 className="font-medium text-white/70">{title}</h3>
      {desc && <p className="max-w-xs text-sm text-white/40">{desc}</p>}
    </div>
  );
}
