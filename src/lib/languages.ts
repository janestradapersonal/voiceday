/** The languages you can learn in VoiceDay. */
export type LangCode = "en" | "fr";

export type LangInfo = {
  code: LangCode;
  name: string; // "English"
  native: string; // "English" / "Français"
  flag: string;
  speech: string; // BCP-47 for speech synthesis
  hello: string;
};

export const LANGS: Record<LangCode, LangInfo> = {
  en: { code: "en", name: "English", native: "English", flag: "🇬🇧", speech: "en-US", hello: "Hi" },
  fr: { code: "fr", name: "French", native: "Français", flag: "🇫🇷", speech: "fr-FR", hello: "Salut" },
};

export const LANG_LIST = Object.values(LANGS);

export const langOf = (code: string | null | undefined): LangInfo => LANGS[(code as LangCode) ?? "en"] ?? LANGS.en;

/** The learner's level in the language they're learning now. */
export function levelFor(profile: { target_language?: string | null; english_level: string | null; french_level?: string | null }) {
  return profile.target_language === "fr" ? (profile.french_level ?? "A1") : profile.english_level;
}
