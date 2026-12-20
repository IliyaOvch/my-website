import type { Metadata } from "next";
import { TestimonialForm } from "@/components/admin/TestimonialForm";
import { AdminPageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "New testimonial" };

export default async function NewTestimonialPage() {
  await requireAdmin();
  return (
    <>
      <AdminPageHeader title="New testimonial" />
      <TestimonialForm />
    </>
  );
}
