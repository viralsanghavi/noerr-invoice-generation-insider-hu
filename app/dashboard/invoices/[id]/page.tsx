"use client"

import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { ArrowLeft, Pencil, Download, Trash2, Save, X } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

type LineItem = {
  id: string
  itemName: string
  description: string
  quantity: number
  unitPrice: number
}

// Mock invoice data
const mockInvoice = {
  id: "20251219",
  invoiceNumber: "#20251219",
  customer: {
    id: "1",
    name: "Beehive Co.",
    email: "contact@beehive.com",
    address: "123 Business Street, Mumbai, Maharashtra 400001",
  },
  status: "Paid" as const,
  issueDate: "2025-12-19",
  dueDate: "2025-12-25",
  paymentTerms: "Net 30",
  jobDescription: "Website development and design services for Q4 2025",
  lineItems: [
    {
      id: "1",
      itemName: "Web Development",
      description: "Full-stack development using Next.js and React",
      quantity: 1,
      unitPrice: 850000,
    },
    {
      id: "2",
      itemName: "UI/UX Design",
      description: "Complete design system and user interface",
      quantity: 1,
      unitPrice: 255500,
    },
  ],
  taxRate: 18,
  subtotal: 1105500,
  taxAmount: 198990,
  total: 1304490,
}

export default function InvoiceDetailPage() {
  const router = useRouter()
  const params = useParams()
  const [isEditing, setIsEditing] = useState(false)
  const [status, setStatus] = useState(mockInvoice.status)
  const [lineItems, setLineItems] = useState<LineItem[]>(mockInvoice.lineItems)
  const [taxRate, setTaxRate] = useState(mockInvoice.taxRate)

  const subtotal = lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const taxAmount = (subtotal * taxRate) / 100
  const total = subtotal + taxAmount

  const handleDownloadPDF = () => {
    console.log("[v0] Downloading PDF for invoice:", params.id)
    // TODO: Implement PDF generation
  }

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this invoice?")) {
      console.log("[v0] Deleting invoice:", params.id)
      // TODO: Delete from database
      router.push("/dashboard/invoices")
    }
  }

  const handleSave = () => {
    console.log("[v0] Saving invoice changes:", params.id)
    // TODO: Save to database
    setIsEditing(false)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Paid":
        return "bg-emerald-50 text-emerald-700 border-emerald-200"
      case "Pending":
        return "bg-amber-50 text-amber-700 border-amber-200"
      case "Overdue":
        return "bg-red-50 text-red-700 border-red-200"
      case "Draft":
        return "bg-gray-50 text-gray-700 border-gray-200"
      default:
        return "bg-gray-50 text-gray-700 border-gray-200"
    }
  }

  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-[1400px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild className="h-9 w-9">
              <Link href="/dashboard/invoices">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Invoice {mockInvoice.invoiceNumber}</h1>
              <p className="text-sm text-muted-foreground mt-1">View and manage invoice details</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isEditing ? (
              <>
                <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
                  <Download className="h-4 w-4 mr-2" />
                  Download PDF
                </Button>
                <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                <Button variant="destructive" size="sm" onClick={handleDelete}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
                <Button size="sm" onClick={handleSave}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Invoice & Customer Details */}
            <Card className="p-6 shadow-sm">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-lg font-semibold text-foreground mb-1">Invoice Details</h2>
                  <p className="text-sm text-muted-foreground">Basic information about this invoice</p>
                </div>
                <Badge className={`${getStatusColor(status)} font-medium px-3 py-1`}>{status}</Badge>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <Label className="text-muted-foreground text-xs uppercase tracking-wide">Customer</Label>
                  <div className="mt-2">
                    <p className="font-semibold text-foreground">{mockInvoice.customer.name}</p>
                    <p className="text-sm text-muted-foreground">{mockInvoice.customer.email}</p>
                    <p className="text-sm text-muted-foreground mt-1">{mockInvoice.customer.address}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wide">Issue Date</Label>
                    <p className="mt-2 font-medium text-foreground">
                      {new Date(mockInvoice.issueDate).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>

                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wide">Due Date</Label>
                    <p className="mt-2 font-medium text-foreground">
                      {new Date(mockInvoice.dueDate).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>

                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wide">Payment Terms</Label>
                    <p className="mt-2 font-medium text-foreground">{mockInvoice.paymentTerms}</p>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wide">Job Description</Label>
                  {isEditing ? (
                    <Textarea
                      defaultValue={mockInvoice.jobDescription}
                      className="mt-2 min-h-[80px]"
                      placeholder="Describe the work or service provided..."
                    />
                  ) : (
                    <p className="mt-2 text-foreground">{mockInvoice.jobDescription}</p>
                  )}
                </div>
              </div>
            </Card>

            {/* Line Items */}
            <Card className="p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-foreground mb-1">Line Items</h2>
              <p className="text-sm text-muted-foreground mb-6">Products or services provided</p>

              <div className="space-y-4">
                {lineItems.map((item) => (
                  <div key={item.id} className="p-4 border border-border rounded-lg bg-muted/20">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{item.itemName}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Quantity</span>
                        <p className="font-medium text-foreground mt-1">{item.quantity}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Unit Price</span>
                        <p className="font-medium text-foreground mt-1">
                          ₹{item.unitPrice.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Line Total</span>
                        <p className="font-semibold text-foreground mt-1">
                          ₹{(item.quantity * item.unitPrice).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Summary Sidebar */}
          <div className="space-y-6">
            <Card className="p-6 shadow-sm sticky top-6">
              <h2 className="text-lg font-semibold text-foreground mb-1">Payment Summary</h2>
              <p className="text-sm text-muted-foreground mb-6">Total amount breakdown</p>

              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium text-foreground">
                    ₹{subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Tax ({taxRate}%)</span>
                  <span className="font-medium text-foreground">
                    ₹{taxAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="pt-4 border-t border-border flex justify-between">
                  <span className="font-semibold text-foreground">Total Amount</span>
                  <span className="text-2xl font-bold text-primary">
                    ₹{total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {isEditing && (
                <div className="mt-6 pt-6 border-t border-border">
                  <Label htmlFor="status" className="text-sm font-medium">
                    Update Status
                  </Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger id="status" className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Draft">Draft</SelectItem>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Paid">Paid</SelectItem>
                      <SelectItem value="Overdue">Overdue</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
