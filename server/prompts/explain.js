export function buildExplainPrompt(text, level) {
  const levelPrompts = {
    eli12: `Explain the following topic in simple terms that a 12-year-old would understand. Use fun analogies, avoid jargon, keep it engaging.\n\nTopic: ${text}`,
    normal: `Explain the following topic in a clear, educational manner suitable for a university student.\n\nTopic: ${text}`,
    advanced: `Provide a detailed, technical explanation of the following topic. Include specific terminology, mechanisms, and deep insights.\n\nTopic: ${text}`
  };
  
  return levelPrompts[level] || levelPrompts.normal;
}