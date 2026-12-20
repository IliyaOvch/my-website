import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { AdminPageHeader } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Edit project" };

export default async function EditProjectPage({ params }: PageProps<"/admin/projects/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data: project } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  if (!project) notFound();

  return (
    <>
      <AdminPageHeader
        title={`Edit: ${project.title}`}
        action={
          project.is_published ? (
            <Link href={`/work/${project.slug}`} className="btn btn-ghost btn-sm" target="_blank">
              View live page <Icon name="external" size={14} />
            </Link>
          ) : null
        }
      />
      <ProjectForm project={project} nextOrder={project.sort_order} />
    </>
  );
}
