import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { requireProfile } from "@/lib/data/auth";
import type { VocabularyItem } from "@/lib/types";
import { VocabularyBank } from "./bank";

export const metadata = { title: "My vocabulary" };

export default async function VocabularyPage() {
  const { supabase, profile } = await requireProfile();
  const { data } = await supabase
    .from("vocabulary_items")
    .select("*")
    .eq("user_id", profile.id)
    .eq("language", profile.target_language ?? "en")
    .order("created_at", { ascending: false });
  const items = (data ?? []) as VocabularyItem[];
  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/learn" className="mb-3 inline-flex items-center gap-1 text-sm font-extrabold text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Learn
      </Link>
      <PageHeader title="My vocabulary" subtitle="Every word and expression you've collected — from lessons and from your own diary." />
      <VocabularyBank items={items} now={new Date().toISOString()} />
    </div>
  );
}
