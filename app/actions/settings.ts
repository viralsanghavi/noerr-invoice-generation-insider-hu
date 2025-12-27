"use server"

import { auth } from "@clerk/nextjs/server"
import { query } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function getSettings() {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const { rows } = await query("SELECT * FROM settings WHERE user_id = $1", [userId])

  return rows[0] ?? null
}

export async function upsertSettings(settingsData: {
  company_name?: string
  payee_name?: string
  address?: string
  phone?: string
  email?: string
  logo_url?: string
  tax_rate?: number
  currency?: string
  payment_terms?: string
  invoice_number_format?: string
  invoice_prefix?: string
  bank_name?: string
  account_number?: string
  ifsc_code?: string
  account_holder_name?: string
}) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const fields = [
    "company_name",
    "payee_name",
    "address",
    "phone",
    "email",
    "logo_url",
    "tax_rate",
    "currency",
    "payment_terms",
    "invoice_number_format",
    "invoice_prefix",
    "bank_name",
    "account_number",
    "ifsc_code",
    "account_holder_name",
  ]

  const insertValues = fields.map((key) => settingsData[key as keyof typeof settingsData] ?? null)

  const { rows } = await query(
    `
      INSERT INTO settings (
        user_id,
        company_name,
        payee_name,
        address,
        phone,
        email,
        logo_url,
        tax_rate,
        currency,
        payment_terms,
        invoice_number_format,
        invoice_prefix,
        bank_name,
        account_number,
        ifsc_code,
        account_holder_name
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      ON CONFLICT (user_id)
      DO UPDATE SET
        company_name = EXCLUDED.company_name,
        payee_name = EXCLUDED.payee_name,
        address = EXCLUDED.address,
        phone = EXCLUDED.phone,
        email = EXCLUDED.email,
        logo_url = EXCLUDED.logo_url,
        tax_rate = EXCLUDED.tax_rate,
        currency = EXCLUDED.currency,
        payment_terms = EXCLUDED.payment_terms,
        invoice_number_format = EXCLUDED.invoice_number_format,
        invoice_prefix = EXCLUDED.invoice_prefix,
        bank_name = EXCLUDED.bank_name,
        account_number = EXCLUDED.account_number,
        ifsc_code = EXCLUDED.ifsc_code,
        account_holder_name = EXCLUDED.account_holder_name
      RETURNING *
    `,
    [userId, ...insertValues],
  )

  revalidatePath("/dashboard/settings")

  return rows[0] ?? null
}

// Alias for backward compatibility
export const saveSettings = upsertSettings
