"use server"

import { auth } from "@clerk/nextjs/server"
import { query, withClient } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function getInvoices() {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const { rows } = await query(
    `
      SELECT
        i.*,
        json_build_object(
          'id', c.id,
          'name', c.name,
          'customer_id', c.customer_id
        ) AS customers
      FROM invoices i
      LEFT JOIN customers c ON c.id = i.customer_id
      WHERE i.user_id = $1
      ORDER BY i.created_at DESC
    `,
    [userId],
  )

  return rows
}

export async function getInvoiceById(id: string) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const { rows } = await query(
    `
      SELECT
        i.*,
        json_build_object(
          'id', c.id,
          'name', c.name,
          'customer_id', c.customer_id,
          'email', c.email,
          'phone', c.phone,
          'address', c.address
        ) AS customers,
        COALESCE(
          json_agg(
            json_build_object(
              'id', ii.id,
              'invoice_id', ii.invoice_id,
              'sr_no', ii.sr_no,
              'item_name', ii.item_name,
              'description', ii.description,
              'quantity', ii.quantity,
              'unit_price', ii.unit_price,
              'line_total', ii.line_total
            )
            ORDER BY ii.sr_no
          ) FILTER (WHERE ii.id IS NOT NULL),
          '[]'
        ) AS invoice_items
      FROM invoices i
      LEFT JOIN customers c ON c.id = i.customer_id
      LEFT JOIN invoice_items ii ON ii.invoice_id = i.id
      WHERE i.id = $1 AND i.user_id = $2
      GROUP BY i.id, c.id
    `,
    [id, userId],
  )

  return rows[0] ?? null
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

  const { items, ...invoice } = invoiceData

  const invoiceResult = await withClient(async (client) => {
    await client.query("BEGIN")
    try {
      const insertInvoice = await client.query(
        `
          INSERT INTO invoices (
            invoice_number,
            customer_id,
            job_description,
            payment_terms,
            issue_date,
            due_date,
            subtotal,
            tax_amount,
            total,
            status,
            user_id
          )
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
          RETURNING *
        `,
        [
          invoice.invoice_number,
          invoice.customer_id,
          invoice.job_description ?? null,
          invoice.payment_terms,
          invoice.issue_date,
          invoice.due_date,
          invoice.subtotal,
          invoice.tax_amount,
          invoice.total,
          invoice.status,
          userId,
        ],
      )

      const insertedInvoice = insertInvoice.rows[0]

      if (items.length) {
        const values: string[] = []
        const params: any[] = []
        items.forEach((item, index) => {
          const base = index * 7
          values.push(`($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7})`)
          params.push(
            insertedInvoice.id,
            item.sr_no,
            item.item_name,
            item.description ?? null,
            item.quantity,
            item.unit_price,
            item.line_total,
          )
        })

        await client.query(
          `
            INSERT INTO invoice_items (
              invoice_id,
              sr_no,
              item_name,
              description,
              quantity,
              unit_price,
              line_total
            )
            VALUES ${values.join(", ")}
          `,
          params,
        )
      }

      await client.query("COMMIT")
      return insertedInvoice
    } catch (error) {
      await client.query("ROLLBACK")
      throw error
    }
  })

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/invoices")

  return invoiceResult
}

export async function updateInvoice(id: string, updates: any) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const allowedFields = [
    "invoice_number",
    "customer_id",
    "job_description",
    "payment_terms",
    "issue_date",
    "due_date",
    "subtotal",
    "tax_amount",
    "total",
    "status",
  ]

  const entries = Object.entries(updates).filter(([key, value]) => allowedFields.includes(key) && value !== undefined)

  if (!entries.length) {
    throw new Error("No valid fields to update.")
  }

  const setClauses = entries.map(([key], index) => `${key} = $${index + 1}`)
  const values = entries.map(([, value]) => value)

  const { rows } = await query(
    `
      UPDATE invoices
      SET ${setClauses.join(", ")}
      WHERE id = $${entries.length + 1} AND user_id = $${entries.length + 2}
      RETURNING *
    `,
    [...values, id, userId],
  )

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/invoices")
  revalidatePath(`/dashboard/invoices/${id}`)

  return rows[0] ?? null
}

export async function deleteInvoice(id: string) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  await query("DELETE FROM invoices WHERE id = $1 AND user_id = $2", [id, userId])

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/invoices")
}

export async function getInvoiceStats() {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const { rows: invoices } = await query<{ total: number; status: string }>(
    "SELECT total, status FROM invoices WHERE user_id = $1",
    [userId],
  )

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

  const { rows } = await query(
    `
      SELECT
        i.*,
        json_build_object(
          'name', c.name,
          'customer_id', c.customer_id
        ) AS customers
      FROM invoices i
      LEFT JOIN customers c ON c.id = i.customer_id
      WHERE i.user_id = $1
      ORDER BY i.created_at DESC
      LIMIT $2
    `,
    [userId, limit],
  )

  return rows
}

// Alias for backward compatibility
export const getDashboardStats = getInvoiceStats
export const getAllInvoices = getInvoices
