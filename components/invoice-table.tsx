import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Eye, Download, Pencil, ExternalLink } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

type InvoiceStatus = "paid" | "pending" | "draft" | "overdue"

interface Invoice {
  id: string
  invoiceNumber: string
  customer: string
  amount: string
  status: InvoiceStatus
  dueDate: string
  issueDate: string
}

interface InvoiceTableProps {
  invoices: Invoice[]
}

const statusConfig: Record<
  InvoiceStatus,
  {
    label: string
    className: string
  }
> = {
  paid: {
    label: "Paid",
    className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-500/20",
  },
  pending: {
    label: "Pending",
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400 ring-1 ring-amber-500/20",
  },
  draft: {
    label: "Draft",
    className: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 ring-1 ring-zinc-500/20",
  },
  overdue: {
    label: "Overdue",
    className: "bg-rose-500/10 text-rose-700 dark:text-rose-400 ring-1 ring-rose-500/20",
  },
}

export function InvoiceTable({ invoices }: InvoiceTableProps) {
  return (
    <div className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="px-6 py-4 w-[160px] text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Invoice
            </TableHead>
            <TableHead className="px-4 py-4 w-[220px] text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Customer
            </TableHead>
            <TableHead className="px-4 py-4 w-[160px] text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Amount
            </TableHead>
            <TableHead className="px-4 py-4 w-[140px] text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Status
            </TableHead>
            <TableHead className="px-4 py-4 w-[160px] text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Due Date
            </TableHead>
            <TableHead className="px-6 py-4 w-[100px] text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice, index) => (
            <TableRow
              key={invoice.id}
              className={cn("border-border transition-colors duration-150", "hover:bg-accent/50 cursor-pointer group")}
            >
              <TableCell className="px-6 py-4 w-[160px] font-semibold text-foreground">
                <span className="text-primary">{invoice.invoiceNumber}</span>
              </TableCell>
              <TableCell className="px-4 py-4 w-[220px]">
                <span className="font-medium text-foreground">{invoice.customer}</span>
              </TableCell>
              <TableCell className="px-4 py-4 w-[160px] font-semibold text-foreground tabular-nums">
                {invoice.amount}
              </TableCell>
              <TableCell className="px-4 py-4 w-[140px]">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
                    statusConfig[invoice.status].className,
                  )}
                >
                  {statusConfig[invoice.status].label}
                </span>
              </TableCell>
              <TableCell className="px-4 py-4 w-[160px] text-muted-foreground">{invoice.dueDate}</TableCell>
              <TableCell className="px-6 py-4 w-[100px] text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem className="cursor-pointer">
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer">
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit Invoice
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="cursor-pointer">
                      <Download className="mr-2 h-4 w-4" />
                      Download PDF
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Share Link
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
