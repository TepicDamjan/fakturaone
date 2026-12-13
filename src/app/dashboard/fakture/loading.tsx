export default function FaktureLoading() {
  return (
    <div className="animate-pulse space-y-6 p-4 sm:p-6">
      <div className="h-8 w-56 rounded-lg bg-paper" />
      <div className="rounded-xl border border-line bg-white shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-line">
          <div className="h-10 rounded-lg bg-paper" />
        </div>
        <div className="divide-y divide-line">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 bg-paper/50" />
          ))}
        </div>
      </div>
    </div>
  );
}
