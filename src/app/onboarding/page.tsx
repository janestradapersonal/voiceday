import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/data/auth";
import { OnboardingFlow } from "./flow";

export const metadata = { title: "Welcome" };

export default async function OnboardingPage() {
  const { profile } = await requireProfile({ allowIncomplete: true });
  if (profile.onboarded_at) redirect("/home");
  return <OnboardingFlow name={profile.display_name ?? "friend"} />;
}
