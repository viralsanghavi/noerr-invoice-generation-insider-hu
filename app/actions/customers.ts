"use server"

import { auth } from "@clerk/nextjs/server"
import { query } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function getCustomers() {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const { rows } = await query(
    `
      SELECT *
      FROM customers
      WHERE user_id = $1
      ORDER BY created_at DESC
    `,
    [userId],
  )

  return rows
}

export async function getCustomerById(id: string) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const { rows } = await query("SELECT * FROM customers WHERE id = $1 AND user_id = $2", [id, userId])

  return rows[0] ?? null
}

export async function createCustomer(customerData: {
  customer_id: string
  name: string
  email?: string
  phone?: string
  address?: string
}) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const { rows } = await query(
    `
      INSERT INTO customers (customer_id, name, email, phone, address, user_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `,
    [
      customerData.customer_id,
      customerData.name,
      customerData.email ?? null,
      customerData.phone ?? null,
      customerData.address ?? null,
      userId,
    ],
  )

  revalidatePath("/dashboard/customers")
  revalidatePath("/dashboard/invoices/new")

  return rows[0] ?? null
}

export async function updateCustomer(
  id: string,
  updates: {
    customer_id?: string
    name?: string
    email?: string
    phone?: string
    address?: string
  },
) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const allowedFields = ["customer_id", "name", "email", "phone", "address"]
  const entries = Object.entries(updates).filter(([key, value]) => allowedFields.includes(key) && value !== undefined)

  if (!entries.length) {
    throw new Error("No valid fields to update.")
  }

  const setClauses = entries.map(([key], index) => `${key} = $${index + 1}`)
  const values = entries.map(([, value]) => value)

  const { rows } = await query(
    `
      UPDATE customers
      SET ${setClauses.join(", ")}
      WHERE id = $${entries.length + 1} AND user_id = $${entries.length + 2}
      RETURNING *
    `,
    [...values, id, userId],
  )

  revalidatePath("/dashboard/customers")

  return rows[0] ?? null
}

export async function deleteCustomer(id: string) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  await query("DELETE FROM customers WHERE id = $1 AND user_id = $2", [id, userId])

  revalidatePath("/dashboard/customers")
}

export const getAllCustomers = getCustomers
