export function buildQuizPrompt(text, mcqCount = 5, tfCount = 3) {
  return `Generate ${mcqCount} multiple-choice questions and ${tfCount} true/false questions from the material. Respond ONLY in valid JSON.

Material: ${text}

Respond in this exact JSON format:
{"quiz": [{"type": "mcq", "question": "...", "options": ["A", "B", "C", "D"], "correctAnswer": "A", "explanation": "..."}, {"type": "truefalse", "question": "...", "correctAnswer": true, "explanation": "..."}]}`;
}

export function parseQuizResponse(response) {
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found');
    const data = JSON.parse(jsonMatch[0]);
    return data.quiz.map((q, i) => ({
      id: `q${i + 1}`,
      ...q
    }));
  } catch (e) {
    console.error('Failed to parse quiz response:', e);
    return [];
  }
}