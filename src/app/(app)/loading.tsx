export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse space-y-5" aria-busy>
      <div className="h-10 w-64 rounded-2xl bg-black/5" />
      <div className="grid gap-5 md:grid-cols-2">
        <div className="h-80 rounded-5xl bg-sun-100" />
        <div className="h-80 rounded-5xl bg-grape-100" />
      </div>
      <div className="h-40 rounded-4xl bg-black/5" />
    </div>
  );
}
