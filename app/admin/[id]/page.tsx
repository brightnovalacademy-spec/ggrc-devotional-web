import { notFound } from "next/navigation";
import { getDevotionalById } from "@/lib/devotionals";
import { DevotionalEditor } from "@/components/admin/DevotionalEditor";

export const dynamic = "force-dynamic";

export default async function EditDevotionalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getDevotionalById(decodeURIComponent(id));
  if (!item) {
    notFound();
  }
  return <DevotionalEditor initial={item} />;
}
