export const MOOD_EMOJI: Record<string, string> = {
  happy: "😊", excited: "🤩", calm: "😌", relaxed: "😌", grateful: "🙏", proud: "💪", tired: "😴", stressed: "😣",
  sad: "😢", anxious: "😟", frustrated: "😤", busy: "🏃", productive: "✅", nostalgic: "🥹", hopeful: "🌤️", neutral: "🙂",
};
export const moodEmoji = (mood: string | null | undefined) => (mood && MOOD_EMOJI[mood]) || "📝";
