export function RouteFallback() {
  return (
    <section className="shell py-32" aria-busy="true" aria-label="Loading page">
      <div className="h-4 w-28 bg-ice" />
      <div className="mt-6 h-12 max-w-xl bg-ice" />
      <div className="mt-4 h-5 max-w-md bg-ice" />
    </section>
  )
}
