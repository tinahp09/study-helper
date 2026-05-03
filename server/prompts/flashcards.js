export function buildFlashcardsPrompt(text, count = 10) {
  return `Generate ${count} question-answer flashcards from the following material. Questions should test understanding, not just memorization. Respond ONLY in valid JSON.

Material: ${text}

Respond in this exact JSON format (an array of objects):
[{"front": "question", "back": "answer"}, {"front": "question", "back": "answer"}]`;
}

export function parseFlashcardsResponse(response) {
  try {
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error('No JSON array found');
    const cards = JSON.parse(jsonMatch[0]);
    return cards.map((card, i) => ({
      id: `fc${i + 1}`,
      front: card.front,
      back: card.back
    }));
  } catch (e) {
    console.error('Failed to parse flashcards response:', e);
    return [];
  }
}