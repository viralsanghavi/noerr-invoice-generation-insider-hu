"use client"

import { useEffect, useState } from "react"
import { Header } from "@/components/header"
import { StatsCard } from "@/components/stats-card"
import { InvoiceTable } from "@/components/invoice-table"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { getInvoiceStats, getRecentInvoices } from "@/app/actions/invoices"

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalInvoices: 0,
    pendingAmount: 0,
    pendingCount: 0,
    paidAmount: 0,
    paidCount: 0,
  })
  const [recentInvoices, setRecentInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [statsData, invoicesData] = await Promise.all([getInvoiceStats(), getRecentInvoices(4)])

        setStats(statsData)
        setRecentInvoices(
          invoicesData.map((inv: any) => ({
            id: inv.id,
            invoiceNumber: inv.invoice_number,
            customer: inv.customers?.name || "Unknown",
            amount: `₹${inv.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
            status: inv.status as "paid" | "pending" | "overdue" | "draft",
            dueDate: new Date(inv.due_date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            issueDate: new Date(inv.issue_date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
          })),
        )
      } catch (error) {
        console.error("Failed to load dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading dashboard...</div>
      </div>
    )
  }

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
            value={`₹${stats.totalRevenue.toLocaleString("en-IN")}`}
            subtitle="This month"
          />
          <StatsCard title="Total Invoices" value={stats.totalInvoices.toString()} subtitle="This month" />
          <StatsCard
            title="Pending"
            value={`₹${stats.pendingAmount.toLocaleString("en-IN")}`}
            subtitle={`${stats.pendingCount} invoices`}
          />
          <StatsCard
            title="Paid"
            value={`₹${stats.paidAmount.toLocaleString("en-IN")}`}
            subtitle={`${stats.paidCount} invoices`}
          />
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
              <Link href="/dashboard/invoices">
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          {recentInvoices.length > 0 ? (
            <InvoiceTable invoices={recentInvoices} />
          ) : (
            <div className="p-12 text-center text-muted-foreground">
              No invoices yet. Create your first invoice to get started.
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
