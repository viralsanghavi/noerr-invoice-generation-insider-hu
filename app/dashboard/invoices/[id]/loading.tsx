export default function Loading() {
  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-[1400px] mx-auto space-y-6">
        <div className="h-12 bg-muted rounded-lg animate-pulse" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-64 bg-muted rounded-lg animate-pulse" />
            <div className="h-96 bg-muted rounded-lg animate-pulse" />
          </div>
          <div className="h-80 bg-muted rounded-lg animate-pulse" />
        </div>
      </div>
    </div>
  )
}
