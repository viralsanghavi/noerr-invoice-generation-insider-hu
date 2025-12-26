export default function Loading() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl p-6 lg:p-8">
        <div className="mb-8 animate-pulse">
          <div className="h-9 w-48 bg-muted rounded" />
          <div className="mt-2 h-5 w-96 bg-muted rounded" />
        </div>
        <div className="space-y-6">
          <div className="h-96 bg-muted rounded-lg animate-pulse" />
          <div className="h-80 bg-muted rounded-lg animate-pulse" />
          <div className="h-64 bg-muted rounded-lg animate-pulse" />
        </div>
      </div>
    </div>
  )
}
