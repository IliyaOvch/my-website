import type { Metadata } from "next";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { PricingRow } from "@/components/admin/PricingRow";
import { AdminPageHeader, Notice } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/admin/auth";
import { deletePricing } from "./actions";

export const metadata: Metadata = { title: "Pricing" };

export default async function PricingAdminPage() {
  const { supabase } = await requireAdmin();
  const { data: features } = await supabase.from("pricing_features").select("*").order("sort_order", { ascending: true });
  const placeholders = (features ?? []).filter((f) => f.is_placeholder).length;
  const nextOrder = ((features ?? []).at(-1)?.sort_order ?? 0) + 10;

  return (
    <>
      <AdminPageHeader
        title="Pricing features"
        description="Shown on /pricing, on the home page and as checkboxes in the project form. Prices are whole US dollars."
      />
      {placeholders ? (
        <div className="mt-6">
          <Notice tone="todo">
            <strong className="font-semibold">TODO: set real prices.</strong> {placeholders} of {features?.length} prices are
            placeholder numbers from the starter data. Saving a row marks it as real.
          </Notice>
        </div>
      ) : null}

      <ul className="mt-6 divide-y divide-line rounded-card border border-line bg-card">
        {(features ?? []).map((f) => (
          <li key={f.id} className="relative">
            <PricingRow feature={f} />
            <form action={deletePricing} className="absolute top-3 right-3 md:static md:px-4 md:pb-3">
              <input type="hidden" name="id" value={f.id} />
              <ConfirmSubmit message={`Delete "${f.name}"?`} className="inline-flex items-center gap-1 text-xs text-muted hover:text-danger">
                <Icon name="trash" size={14} /> Delete<span className="sr-only"> {f.name}</span>
              </ConfirmSubmit>
            </form>
          </li>
        ))}
      </ul>

      <h2 className="text-h3 mt-10">Add a feature</h2>
      <div className="mt-3 rounded-card border border-dashed border-line-strong">
        <PricingRow nextOrder={nextOrder} />
      </div>
    </>
  );
}
