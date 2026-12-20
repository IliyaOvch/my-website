import type { Metadata } from "next";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { AdminPageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "New project" };

export default async function NewProjectPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("projects").select("sort_order").order("sort_order", { ascending: false }).limit(1);
  const nextOrder = (data?.[0]?.sort_order ?? 0) + 10;
  return (
    <>
      <AdminPageHeader title="New project" />
      <ProjectForm nextOrder={nextOrder} />
    </>
  );
}
