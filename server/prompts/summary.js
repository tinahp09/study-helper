export function buildSummaryPrompt(text) {
  return `Based on the following study material, provide a summary, key points, and must-remember items. Respond ONLY in valid JSON without any additional text.

Material:
${text}

Respond in this exact JSON format:
{"shortSummary": "...", "keyPoints": ["...", "..."], "mustRemember": ["...", "..."]}`;
}

export function parseSummaryResponse(response) {
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found');
    return JSON.parse(jsonMatch[0]);
  } catch (e) {
    console.error('Failed to parse summary response:', e);
    return {
      shortSummary: response.substring(0, 200),
      keyPoints: [],
      mustRemember: []
    };
  }
}