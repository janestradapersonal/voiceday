import { BottomNav, MobileTopBar, Sidebar } from "@/components/app-nav";
import { TimezoneSync } from "@/components/timezone-sync";
import { AppBadge } from "@/components/pwa";
import { requireProfile } from "@/lib/data/auth";
import { getStats } from "@/lib/data/stats";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { supabase, profile } = await requireProfile();
  const stats = await getStats(supabase, profile);
  const name = profile.display_name || "friend";
  return (
    <div className="mx-auto flex min-h-dvh max-w-[1400px]">
      <TimezoneSync current={profile.timezone} />
      <AppBadge streak={stats.streak} activeToday={stats.activeToday} />
      <Sidebar name={name} streak={stats.streak} />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar name={name} />
        <main className="flex-1 px-4 pt-2 pb-32 sm:px-6 lg:px-10 lg:pt-8 lg:pb-12">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
