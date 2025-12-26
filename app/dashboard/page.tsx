import { Header } from "@/components/header"
import { StatsCard } from "@/components/stats-card"
import { InvoiceTable } from "@/components/invoice-table"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import Link from "next/link"

// Mock data for design preview
const mockInvoices = [
  {
    id: "1",
    invoiceNumber: "#20251219",
    customer: "Beehive Co.",
    amount: "₹1,05,500.00",
    status: "paid" as const,
    dueDate: "Dec 25, 2025",
    issueDate: "Dec 19, 2025",
  },
  {
    id: "2",
    invoiceNumber: "#20251215",
    customer: "TechStart Inc.",
    amount: "₹75,000.00",
    status: "pending" as const,
    dueDate: "Dec 30, 2025",
    issueDate: "Dec 15, 2025",
  },
  {
    id: "3",
    invoiceNumber: "#20251210",
    customer: "Digital Dreams",
    amount: "₹2,50,000.00",
    status: "overdue" as const,
    dueDate: "Dec 20, 2025",
    issueDate: "Dec 10, 2025",
  },
  {
    id: "4",
    invoiceNumber: "#20251205",
    customer: "CloudNine Systems",
    amount: "₹45,000.00",
    status: "draft" as const,
    dueDate: "-",
    issueDate: "Dec 05, 2025",
  },
]

export default function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col min-h-screen">
      <Header title="Dashboard" />

      <main className="flex-1 p-6 lg:p-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground">Welcome back</h2>
          <p className="text-muted-foreground mt-1">Here's what's happening with your invoices today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatsCard
            title="Total Revenue"
            value="₹12,45,500"
            subtitle="This month"
            trend={{ value: "12%", positive: true }}
          />
          <StatsCard title="Total Invoices" value="24" subtitle="This month" trend={{ value: "8%", positive: true }} />
          <StatsCard title="Pending" value="₹3,25,000" subtitle="5 invoices" />
          <StatsCard title="Paid" value="₹9,20,500" subtitle="19 invoices" />
        </div>

        {/* Recent Invoices Section */}
        <div className="rounded-xl border border-border bg-card shadow-card overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Recent Invoices</h3>
              <p className="text-sm text-muted-foreground mt-0.5">Your latest billing activity</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="gap-2 font-medium text-primary hover:text-primary hover:bg-primary/10"
            >
              <Link href="/invoices">
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <InvoiceTable invoices={mockInvoices} />
        </div>
      </main>
    </div>
  )
}
