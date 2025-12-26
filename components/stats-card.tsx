import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown } from "lucide-react"

interface StatsCardProps {
  title: string
  value: string
  subtitle?: string
  trend?: {
    value: string
    positive: boolean
  }
  className?: string
}

export function StatsCard({ title, value, subtitle, trend, className }: StatsCardProps) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border border-border bg-card p-6",
        "shadow-card hover:shadow-card-hover transition-all duration-300 ease-out",
        "hover:-translate-y-0.5",
        className,
      )}
    >
      {/* Subtle gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="relative space-y-3">
        <p className="text-sm font-medium text-muted-foreground tracking-wide uppercase">{title}</p>
        <p className="text-3xl font-bold tracking-tight text-foreground">{value}</p>
        <div className="flex items-center gap-2">
          {trend && (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-sm font-semibold",
                trend.positive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400",
              )}
            >
              {trend.positive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              {trend.positive ? "+" : ""}
              {trend.value}
            </span>
          )}
          {subtitle && <span className="text-sm text-muted-foreground">{trend ? "vs last month" : subtitle}</span>}
        </div>
      </div>
    </div>
  )
}
