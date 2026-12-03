import { BookOpenText, Lock, Mic, Sparkles } from "lucide-react";
import { Logo, Mascot } from "@/components/brand";
import { ButtonLink } from "@/components/ui";

export default async function Landing({ searchParams }: PageProps<"/">) {
  const { deleted } = await searchParams;
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <div className="flex gap-2">
          <ButtonLink href="/login" variant="ghost" size="sm">Log in</ButtonLink>
          <ButtonLink href="/signup" variant="sun" size="sm">Start free</ButtonLink>
        </div>
      </header>

      {deleted && (
        <div className="mx-auto max-w-6xl px-5">
          <div className="rounded-2xl bg-leaf-100 px-4 py-3 text-sm font-bold text-leaf-700">Your account and all your data have been deleted.</div>
        </div>
      )}

      <main className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-6 pb-16 lg:grid-cols-2 lg:pt-14">
        <div className="animate-rise">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-extrabold text-sun-600 shadow-soft ring-1 ring-line">
            <span className="size-2 rounded-full bg-leaf-500" /> A voice diary that teaches you English
          </div>
          <h1 className="text-5xl leading-[1.02] font-black tracking-tight text-ink md:text-6xl">
            Your voice.<br />
            <span className="text-sun-500">Your story.</span><br />
            <span className="text-grape-500">Your English.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-ink-soft">
            Talk about your day for two minutes. VoiceDay keeps it as a memory, gently corrects your English and turns it into your
            own vocabulary — one day at a time.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/signup" size="lg">Create my diary</ButtonLink>
            <ButtonLink href="/login" variant="soft" size="lg">I already have an account</ButtonLink>
          </div>
          <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-muted">
            <Lock className="size-4" /> Your recordings are private and only visible to you.
          </div>
        </div>

        <div className="relative">
          <div className="sunburst relative overflow-hidden rounded-5xl p-8 pb-0 shadow-lift">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-3xl bg-white/95 p-4 shadow-soft">
                <div className="mb-2 grid size-9 place-items-center rounded-xl bg-sun-100 text-sun-600"><Sparkles className="size-5" /></div>
                <div className="text-xs font-bold text-muted">Word of the day</div>
                <div className="text-lg font-black">overwhelmed</div>
                <div className="text-xs font-semibold text-ink-soft">agobiado/a</div>
              </div>
              <div className="rounded-3xl bg-white/95 p-4 shadow-soft">
                <div className="mb-2 grid size-9 place-items-center rounded-xl bg-grape-100 text-grape-600"><Mic className="size-5" /></div>
                <div className="text-xs font-bold text-muted">Today&apos;s diary</div>
                <div className="text-lg font-black">2:14 min</div>
                <div className="text-xs font-semibold text-ink-soft">3 tips · 4 new words</div>
              </div>
            </div>
            <div className="mt-4 rounded-3xl bg-white/95 p-4 text-sm shadow-soft">
              <div className="font-bold text-muted">You said</div>
              <p className="text-ink-soft line-through decoration-coral-400/70">Yesterday I go to the beach with my friends.</p>
              <div className="mt-1 font-bold text-leaf-600">Better</div>
              <p className="font-semibold">Yesterday I went to the beach with my friends.</p>
            </div>
            <Mascot mood="cheer" className="animate-float mx-auto mt-2 h-44" />
          </div>
          <p className="mt-3 text-center text-xs font-semibold text-muted">Illustration — example content</p>
        </div>
      </main>

      <section className="mx-auto grid max-w-6xl gap-4 px-5 pb-20 md:grid-cols-3">
        {[
          { icon: Mic, tone: "bg-grape-100 text-grape-600", title: "Speak about your day", text: "Record 1–5 minutes in English. No pressure, mistakes welcome." },
          { icon: Sparkles, tone: "bg-sun-100 text-sun-600", title: "Get kind, useful feedback", text: "A corrected version, a more natural version and your 3–5 key mistakes." },
          { icon: BookOpenText, tone: "bg-leaf-100 text-leaf-600", title: "Build your own vocabulary", text: "A daily word, expression and smart reviews based on what you struggle with." },
        ].map(({ icon: Icon, tone, title, text }) => (
          <div key={title} className="rounded-4xl bg-white p-6 shadow-soft ring-1 ring-line">
            <div className={`mb-4 grid size-12 place-items-center rounded-2xl ${tone}`}><Icon className="size-6" /></div>
            <h3 className="text-lg font-black">{title}</h3>
            <p className="mt-1 text-ink-soft">{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
