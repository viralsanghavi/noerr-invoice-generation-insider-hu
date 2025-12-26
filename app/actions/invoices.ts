"use server"

import { auth } from "@clerk/nextjs/server"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getInvoices() {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("invoices")
    .select(`
      *,
      customers (
        id,
        name,
        customer_id
      )
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data
}

export async function getInvoiceById(id: string) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("invoices")
    .select(`
      *,
      customers (
        id,
        name,
        customer_id,
        email,
        phone,
        address
      ),
      invoice_items (*)
    `)
    .eq("id", id)
    .eq("user_id", userId)
    .single()

  if (error) throw error
  return data
}

export async function createInvoice(invoiceData: {
  invoice_number: string
  customer_id: string
  job_description?: string
  payment_terms: string
  issue_date: string
  due_date: string
  subtotal: number
  tax_amount: number
  total: number
  status: string
  items: Array<{
    sr_no: number
    item_name: string
    description?: string
    quantity: number
    unit_price: number
    line_total: number
  }>
}) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const supabase = await createClient()

  const { items, ...invoice } = invoiceData

  // Insert invoice
  const { data: invoiceResult, error: invoiceError } = await supabase
    .from("invoices")
    .insert({
      ...invoice,
      user_id: userId,
    })
    .select()
    .single()

  if (invoiceError) throw invoiceError

  // Insert invoice items
  const itemsWithInvoiceId = items.map((item) => ({
    ...item,
    invoice_id: invoiceResult.id,
  }))

  const { error: itemsError } = await supabase.from("invoice_items").insert(itemsWithInvoiceId)

  if (itemsError) throw itemsError

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/invoices")

  return invoiceResult
}

export async function updateInvoice(id: string, updates: any) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("invoices")
    .update(updates)
    .eq("id", id)
    .eq("user_id", userId)
    .select()
    .single()

  if (error) throw error

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/invoices")
  revalidatePath(`/dashboard/invoices/${id}`)

  return data
}

export async function deleteInvoice(id: string) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const supabase = await createClient()

  const { error } = await supabase.from("invoices").delete().eq("id", id).eq("user_id", userId)

  if (error) throw error

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/invoices")
}

export async function getInvoiceStats() {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const supabase = await createClient()

  const { data: invoices, error } = await supabase.from("invoices").select("total, status").eq("user_id", userId)

  if (error) throw error

  const stats = {
    totalRevenue: 0,
    totalInvoices: invoices.length,
    pending: 0,
    paid: 0,
    pendingAmount: 0,
    paidAmount: 0,
  }

  invoices.forEach((invoice) => {
    stats.totalRevenue += Number(invoice.total)

    if (invoice.status === "paid") {
      stats.paid++
      stats.paidAmount += Number(invoice.total)
    } else if (invoice.status === "sent" || invoice.status === "pending") {
      stats.pending++
      stats.pendingAmount += Number(invoice.total)
    }
  })

  return stats
}

export async function getRecentInvoices(limit = 4) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("invoices")
    .select(`
      *,
      customers (
        name,
        customer_id
      )
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) throw error
  return data
}

// Alias for backward compatibility
export const getDashboardStats = getInvoiceStats
export const getAllInvoices = getInvoices
