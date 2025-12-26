"use server"

import { auth } from "@clerk/nextjs/server"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getCustomers() {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data
}

export async function getCustomerById(id: string) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const supabase = await createClient()

  const { data, error } = await supabase.from("customers").select("*").eq("id", id).eq("user_id", userId).single()

  if (error) throw error
  return data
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

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("customers")
    .insert({
      ...customerData,
      user_id: userId,
    })
    .select()
    .single()

  if (error) throw error

  revalidatePath("/dashboard/customers")
  revalidatePath("/dashboard/invoices/new")

  return data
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

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("customers")
    .update(updates)
    .eq("id", id)
    .eq("user_id", userId)
    .select()
    .single()

  if (error) throw error

  revalidatePath("/dashboard/customers")

  return data
}

export async function deleteCustomer(id: string) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const supabase = await createClient()

  const { error } = await supabase.from("customers").delete().eq("id", id).eq("user_id", userId)

  if (error) throw error

  revalidatePath("/dashboard/customers")
}

export const getAllCustomers = getCustomers
