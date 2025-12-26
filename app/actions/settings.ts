"use server"

import { auth } from "@clerk/nextjs/server"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getSettings() {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const supabase = await createClient()

  const { data, error } = await supabase.from("settings").select("*").eq("user_id", userId).single()

  if (error && error.code !== "PGRST116") throw error
  return data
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

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("settings")
    .upsert({
      ...settingsData,
      user_id: userId,
    })
    .select()
    .single()

  if (error) throw error

  revalidatePath("/dashboard/settings")

  return data
}

// Alias for backward compatibility
export const saveSettings = upsertSettings
