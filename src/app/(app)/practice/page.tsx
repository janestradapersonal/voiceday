import { requireProfile } from "@/lib/data/auth";
import { getPractice, PRACTICE_PLAN } from "@/lib/data/practice";
import { isAIConfigured } from "@/lib/config";
import { todayIn } from "@/lib/dates";
import { PracticeFlow } from "./practice-flow";

export const metadata = { title: "Your 3 minutes" };

export default async function PracticePage() {
  const { supabase, profile } = await requireProfile();
  const today = todayIn(profile.timezone);
  const existing = await getPractice(supabase, profile.id, today);
  return (
    <PracticeFlow
      name={profile.display_name?.split(" ")[0] ?? "friend"}
      aiConfigured={isAIConfigured()}
      plan={PRACTICE_PLAN}
      completed={existing?.status === "completed" ? existing : null}
      lang={existing?.status === "completed" ? (existing.language ?? "en") : (profile.target_language ?? "en")}
    />
  );
}
