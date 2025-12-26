export default function Loading() {
  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-[1400px] mx-auto space-y-6 animate-pulse">
        <div className="h-12 bg-muted rounded-lg w-1/3" />
        <div className="h-16 bg-muted rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="h-24 bg-muted rounded-xl" />
          <div className="h-24 bg-muted rounded-xl" />
          <div className="h-24 bg-muted rounded-xl" />
          <div className="h-24 bg-muted rounded-xl" />
        </div>
        <div className="h-96 bg-muted rounded-xl" />
      </div>
    </div>
  )
}
