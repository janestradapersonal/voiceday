import { ArrowLeft, Check, Clock, Heart, MessageSquareQuote, PartyPopper, PenLine, Sparkles, Wand2, X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mascot } from "@/components/brand";
import { ChallengesCard } from "@/components/challenges-card";
import { getChallenges } from "@/lib/data/challenges";
import { todayIn } from "@/lib/dates";
import { SpeakButton } from "@/components/speak-button";
import { Card, Chip } from "@/components/ui";
import { requireProfile } from "@/lib/data/auth";
import { formatDuration, formatLongDate } from "@/lib/dates";
import { diffWords } from "@/lib/diff";
import { MISTAKE_CATEGORIES, type DiaryEntry, type EntryFeedback, type EntryMistake, type EntryVocabulary } from "@/lib/types";
import { AudioPlayer, DeleteEntryButton, EditableTitle, ProcessingState, SaveVocabButton } from "./entry-client";

export const metadata = { title: "Diary entry" };

function Section({ letter, title, icon, children, tone = "sun" }: { letter: string; title: string; icon: React.ReactNode; children: React.ReactNode; tone?: "sun" | "grape" | "leaf" | "coral" | "sky" }) {
  const tones = { sun: "bg-sun-100 text-sun-700", grape: "bg-grape-100 text-grape-700", leaf: "bg-leaf-100 text-leaf-700", coral: "bg-coral-100 text-coral-500", sky: "bg-sky-100 text-sky-400" };
  return (
    <Card className="animate-rise p-5 sm:p-6">
      <div className="mb-3 flex items-center gap-2.5">
        <span className={`grid size-9 place-items-center rounded-xl ${tones[tone]}`}>{icon}</span>
        <h2 className="text-lg font-black"><span className="text-muted">{letter}.</span> {title}</h2>
      </div>
      {children}
    </Card>
  );
}

export default async function EntryPage({ params }: PageProps<"/diary/[id]">) {
  const { id } = await params;
  const { supabase, profile } = await requireProfile();
  const { data: entry } = await supabase.from("diary_entries").select("*").eq("id", id).maybeSingle<DiaryEntry>();
  if (!entry) notFound();

  const [fbRes, mRes, vRes] = await Promise.all([
    supabase.from("entry_feedback").select("*").eq("entry_id", id).maybeSingle<EntryFeedback>(),
    supabase.from("entry_mistakes").select("*").eq("entry_id", id).order("created_at"),
    supabase.from("entry_vocabulary").select("*").eq("entry_id", id).order("created_at"),
  ]);
  const feedback = fbRes.data;
  const mistakes = (mRes.data ?? []) as EntryMistake[];
  const vocab = (vRes.data ?? []) as EntryVocabulary[];
  const ready = entry.status === "ready" && feedback;
  const today = todayIn(profile.timezone);
  const challenges = await getChallenges(supabase, profile.id, today);
  const planSuggestions = [
    ...(entry.goals_mentioned ?? []).map((g) => ({ title: g.length > 140 ? g.slice(0, 137) + "…" : g, kind: "life" as const })),
    ...vocab.filter((v) => !v.from_user).slice(0, 1).map((v) => ({ title: `Use “${v.term}” in tomorrow's diary`, kind: "english" as const })),
    ...(mistakes[0] ? [{ title: `Practise: ${MISTAKE_CATEGORIES[mistakes[0].category]?.label ?? "my top mistake"}`, kind: "english" as const }] : []),
  ];
  const isText = entry.input_type === "text";
  const isChat = entry.input_type === "conversation";
  // For chats with Pip, only the learner's lines are corrected.
  const learnerText = isChat
    ? (entry.transcript ?? "").split("\n").filter((l) => l.startsWith("Me: ")).map((l) => l.slice(4)).join(" ")
    : (entry.transcript ?? "");

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link href="/diary" className="inline-flex items-center gap-1 text-sm font-extrabold text-muted hover:text-ink"><ArrowLeft className="size-4" /> My Diary</Link>

      <div className="relative overflow-hidden rounded-5xl bg-gradient-to-br from-grape-400 to-grape-600 p-5 text-white shadow-lift sm:p-7">
        <div className="absolute -top-12 -right-12 size-48 rounded-full bg-white/10" />
        <div className="relative">
          <div className="text-sm font-bold text-white/80">{formatLongDate(entry.entry_date)}</div>
          <EditableTitle entryId={entry.id} title={entry.title} />
          <div className="mt-2 flex flex-wrap gap-2">
            {isChat ? (
              <Chip className="bg-white/20 text-white"><MessageSquareQuote className="size-3.5" /> Chat with Pip · {formatDuration(entry.duration_seconds)}</Chip>
            ) : isText ? (
              <Chip className="bg-white/20 text-white"><PenLine className="size-3.5" /> Written</Chip>
            ) : (
              <Chip className="bg-white/20 text-white"><Clock className="size-3.5" /> {formatDuration(entry.duration_seconds)}</Chip>
            )}
            {entry.word_count ? <Chip className="bg-white/20 text-white">{entry.word_count} words</Chip> : null}
            {entry.topics?.map((t) => <Chip key={t} className="bg-white/15 text-white">#{t}</Chip>)}
          </div>
          {entry.audio_path && <AudioPlayer entryId={entry.id} />}
        </div>
      </div>

      {(entry.goals_mentioned ?? []).length > 0 && (
        <section className="animate-rise rounded-5xl bg-gradient-to-br from-sun-300 to-coral-300 p-5 shadow-lift">
          <h2 className="text-xl font-black text-ink">🎯 Your goals for {entry.entry_date === today ? "tomorrow" : "the next day"}</h2>
          <ul className="mt-3 space-y-2">
            {entry.goals_mentioned!.map((g) => (
              <li key={g} className="flex items-start gap-2.5 rounded-2xl bg-white/85 px-3.5 py-2.5 font-bold text-ink"><span className="mt-0.5 size-5 shrink-0 rounded-md border-2 border-coral-400" /> {g}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm font-bold text-ink/80">Pip will ask you if you did them in your next speaking stop.</p>
        </section>
      )}

      {!ready && <ProcessingState entryId={entry.id} status={entry.status} message={entry.error_message} />}

      {entry.used_terms?.length > 0 && (
        <Card className="flex items-center gap-4 bg-leaf-50 ring-leaf-200">
          <PartyPopper className="size-8 shrink-0 text-leaf-600" />
          <div>
            <div className="font-black text-leaf-700">You used {entry.used_terms.map((t) => `“${t}”`).join(", ")} — amazing!</div>
            <div className="text-sm text-ink-soft">Using new words when you speak is the best practice. We&apos;ve counted it as a successful review.</div>
          </div>
        </Card>
      )}

      {ready && (
        <Section letter="F" title="Today's feedback" icon={<Heart className="size-5" />} tone="leaf">
          <div className="flex items-start gap-4">
            <Mascot mood="cheer" className="hidden h-20 sm:block" />
            <div>
              <p className="text-lg font-bold">{feedback.encouragement}</p>
              {feedback.strengths.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {feedback.strengths.map((s) => (
                    <li key={s} className="flex items-start gap-2 font-semibold text-ink-soft"><Check className="mt-0.5 size-4 shrink-0 text-leaf-600" strokeWidth={3} /> {s}</li>
                  ))}
                </ul>
              )}
              {entry.estimated_level && (
                <p className="mt-3 text-xs font-bold text-muted">
                  Estimated level for this recording: <span className="text-ink">{entry.estimated_level}</span> — an AI estimate from one short recording, not an official CEFR certification.
                </p>
              )}
            </div>
          </div>
        </Section>
      )}

      {entry.transcript && (
        <Section letter="A" title={isChat ? "Your chat with Pip" : isText ? "What you wrote" : "What you said"} icon={<MessageSquareQuote className="size-5" />} tone="sky">
          <p className="leading-relaxed whitespace-pre-line text-ink-soft">{entry.transcript}</p>
        </Section>
      )}

      {ready && (
        <>
          <Section letter="B" title="Corrected version" icon={<Check className="size-5" />} tone="leaf">
            <p className="leading-relaxed">
              {diffWords(learnerText, feedback.corrected_text).map((p, i) =>
                p.type === "same" ? <span key={i}>{p.text}</span> : p.type === "added" ? (
                  <mark key={i} className="rounded bg-leaf-100 px-0.5 font-bold text-leaf-700">{p.text}</mark>
                ) : (
                  <del key={i} className="text-coral-400 decoration-2">{p.text}</del>
                ),
              )}
            </p>
            <p className="mt-3 text-xs font-bold text-muted"><span className="text-leaf-600">Green</span> = corrected · <span className="text-coral-400 line-through">red</span> = what changed. Your meaning stays the same.</p>
          </Section>

          <Section letter="C" title="More natural English" icon={<Wand2 className="size-5" />} tone="grape">
            <p className="leading-relaxed font-semibold">{feedback.natural_text}</p>
            <div className="mt-3"><SpeakButton text={feedback.natural_text} label="Listen to it" rate={0.95} /></div>
          </Section>

          <Section letter="D" title={mistakes.length ? `Your ${mistakes.length} key ${mistakes.length === 1 ? "tip" : "tips"}` : "Your mistakes"} icon={<Sparkles className="size-5" />} tone="coral">
            {mistakes.length ? (
              <ol className="space-y-3">
                {mistakes.map((m, i) => (
                  <li key={m.id} className="rounded-3xl bg-cream p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-black text-muted">#{i + 1}</span>
                      <Chip tone="sun">{MISTAKE_CATEGORIES[m.category]?.label ?? "Other"}</Chip>
                    </div>
                    <div className="space-y-1.5">
                      <p className="flex items-start gap-2"><X className="mt-1 size-4 shrink-0 text-coral-500" strokeWidth={3} /><span className="font-semibold text-ink-soft line-through decoration-coral-400/60">{m.original}</span></p>
                      <p className="flex items-start gap-2"><Check className="mt-1 size-4 shrink-0 text-leaf-600" strokeWidth={3} /><span className="font-extrabold">{m.corrected}</span></p>
                    </div>
                    <p className="mt-2 text-ink-soft">{m.explanation}</p>
                    {m.example && <p className="mt-2 rounded-2xl bg-white px-3 py-2 text-sm font-bold">e.g. &ldquo;{m.example}&rdquo;</p>}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="font-bold text-leaf-700">No important mistakes this time. Fantastic! 🎉</p>
            )}
          </Section>

          <Section letter="E" title="New vocabulary" icon={<Sparkles className="size-5" />} tone="sun">
            {vocab.length ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {vocab.map((v) => (
                  <li key={v.id} className="flex flex-col rounded-3xl bg-cream p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-lg font-black">{v.term}</span>
                      {v.level && <Chip tone="grape">{v.level}</Chip>}
                      {v.from_user && <Chip tone="leaf">You used it!</Chip>}
                    </div>
                    <p className="text-sm font-semibold text-ink-soft">{v.meaning}</p>
                    {v.translation && <p className="text-sm font-extrabold text-sun-700">{v.translation}</p>}
                    {v.example && <p className="mt-1 text-sm italic">&ldquo;{v.example}&rdquo;</p>}
                    <div className="mt-3 flex items-center gap-2">
                      <SaveVocabButton id={v.id} saved={!!v.saved_item_id} />
                      <SpeakButton text={v.term} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-ink-soft">No new vocabulary suggestions for this entry.</p>
            )}
          </Section>
        </>
      )}

      {entry.entry_date >= today && (
        <ChallengesCard mode="plan" today={today} current={challenges.current} tomorrow={challenges.tomorrow} suggestions={planSuggestions} sourceEntryId={entry.id} />
      )}

      <div className="flex justify-end pt-2">
        <DeleteEntryButton entryId={entry.id} />
      </div>
    </div>
  );
}
