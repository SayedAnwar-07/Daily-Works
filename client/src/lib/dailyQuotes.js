export const motivationalQuotes = [
  "Small progress every day leads to extraordinary results.",
  "Discipline will take you where motivation cannot.",
  "Your future is created by what you do today.",
  "Don't stop until you are proud of yourself.",
  "A little progress each day adds up to big results.",
  "Focus on becoming better, not being perfect.",
  "Dream big. Start small. Act now.",
  "Your only competition is who you were yesterday.",
  "Consistency is the secret behind every success.",
  "One day or day one. You decide.",
  "Make yourself proud, even when nobody is watching.",
  "Every accomplishment starts with the decision to try.",
  "Difficult roads often lead to beautiful destinations.",
  "Stay patient. Your hard work will pay off.",
  "You are capable of more than you think.",
  "Don't wait for opportunity. Create it.",
  "Success is built on the days you don't feel like trying.",
  "Be stronger than your excuses.",
  "Your goals deserve your full commitment.",
  "Keep going. Your story is not finished yet.",
];

export function getDailyQuote() {
  const today = new Date();

  const dateKey = Number(
    `${today.getFullYear()}${today.getMonth() + 1}${today.getDate()}`,
  );

  return motivationalQuotes[dateKey % motivationalQuotes.length];
}
