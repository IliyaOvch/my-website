"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";

const statusSchema = z.enum(["new", "contacted", "quoted", "won", "lost"]);

export async function setInquiryStatus(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const status = statusSchema.parse(formData.get("status"));
  const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
  if (error) throw new Error(`Couldn't update status: ${error.message}`);
  revalidatePath("/admin", "layout");
}

export async function deleteInquiry(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("inquiries").delete().eq("id", String(formData.get("id")));
  if (error) throw new Error(`Couldn't delete: ${error.message}`);
  redirect("/admin/inquiries?deleted=1");
}
