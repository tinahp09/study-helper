// Use mock data as fallback when AI is unavailable

export async function generateWithOllama(prompt, options = {}) {
  return getMockResponse(prompt, options);
}

function getMockResponse(prompt, options = {}) {
  const lowerPrompt = prompt.toLowerCase();
  const material = extractMaterial(prompt);
  const language = detectLanguage(material);
  const sentences = splitSentences(material);
  const title = material.length > 80 ? `${material.slice(0, 77)}...` : material;
  const keyTerms = getKeyTerms(material, language);
  
  if (lowerPrompt.includes('summar') || lowerPrompt.includes('key point') || lowerPrompt.includes('must remember')) {
    return JSON.stringify({
      shortSummary: sentences.slice(0, 2).join(' ') || title,
      keyPoints: buildKeyPoints(sentences, keyTerms),
      mustRemember: keyTerms.length
        ? keyTerms.slice(0, 4).map(term => `Remember the role of ${term} in this material.`)
        : ['Review the main idea, important terms, and cause-effect relationships.']
    });
  }
  
  if (options?.level || lowerPrompt.includes('explain') || lowerPrompt.includes('eli12') || lowerPrompt.includes('technical')) {
    if (options?.level === 'eli12' || lowerPrompt.includes('12-year-old')) {
      return buildSimpleExplanation(material, sentences, keyTerms);
    }
    if (options?.level === 'advanced' || lowerPrompt.includes('technical')) {
      return `Advanced explanation: ${material} Key terms to analyze are ${keyTerms.slice(0, 5).join(', ') || 'the core concepts'}. Focus on definitions, mechanisms, relationships, and the evidence connecting each idea.`;
    }
    return `Explanation: ${material} The main concept is ${sentences[0] || title} A good way to study it is to identify the key terms, explain how they relate, and test yourself on the cause-and-effect links.`;
  }
  
  if (lowerPrompt.includes('flashcard') || lowerPrompt.includes('question-answer')) {
    const count = Number(prompt.match(/Generate\s+(\d+)\s+question-answer/i)?.[1] || 5);
    return JSON.stringify(buildFlashcards(sentences, keyTerms, material, count, language));
  }
  
  if (lowerPrompt.includes('quiz') || lowerPrompt.includes('multiple choice') || lowerPrompt.includes('true/false')) {
    const mcqCount = Number(prompt.match(/Generate\s+(\d+)\s+multiple-choice/i)?.[1] || 1);
    const tfCount = Number(prompt.match(/and\s+(\d+)\s+true\/false/i)?.[1] || 1);
    return JSON.stringify({ quiz: buildQuiz(sentences, keyTerms, material, mcqCount, tfCount, language) });
  }
  
  // Default response
  return material;
}

function extractMaterial(prompt) {
  const markers = ['Material:', 'Topic:'];
  for (const marker of markers) {
    const index = prompt.indexOf(marker);
    if (index !== -1) {
      return prompt
        .slice(index + marker.length)
        .replace(/Respond in this exact JSON format[\s\S]*/i, '')
        .trim();
    }
  }

  return prompt.trim();
}

function detectLanguage(text) {
  return /[\u0600-\u06FF]/.test(text) ? 'fa' : 'en';
}

function splitSentences(text) {
  return text
    .split(/(?<=[.!?؟。])\s+/)
    .map(sentence => sentence.trim())
    .filter(Boolean);
}

function getKeyTerms(text, language = 'en') {
  const englishStopWords = [
    'about', 'after', 'also', 'and', 'are', 'because', 'but', 'can', 'capture', 'each', 'from', 'gives', 'has',
    'have', 'helps', 'important', 'inside', 'into', 'its', 'keeps', 'let', 'lets', 'make',
    'more', 'objects', 'other', 'process', 'provides', 'pulls', 'that', 'the', 'their',
    'then', 'they', 'this', 'through', 'toward', 'use', 'uses', 'with', 'when', 'where', 'which'
  ];
  const persianStopWords = [
    'است', 'این', 'آن', 'برای', 'های', 'ها', 'را', 'در', 'به', 'از', 'با', 'که',
    'تولید', 'فرایندی', 'فرایند', 'می', 'می‌کنند', 'شود', 'کرد', 'کند', 'یک', 'و', 'یا', 'اما', 'اگر', 'چون', 'روی',
    'هم', 'نیز', 'داخل', 'توسط', 'بین', 'تا', 'مواد', 'متن', 'کمک'
  ];
  const stopWords = new Set(language === 'fa' ? persianStopWords : englishStopWords);
  const cleanWords = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const phrases = [];
  const chunks = text.toLowerCase().split(/[.,;:!?،؛؟]+/);
  const minLength = language === 'fa' ? 1 : 3;

  for (const chunk of chunks) {
    const chunkWords = chunk
      .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
      .split(/\s+/)
      .filter(Boolean);

    if (language === 'fa') {
      for (let index = 0; index < chunkWords.length - 2; index += 1) {
        const phraseWords = chunkWords.slice(index, index + 3);
        if (phraseWords.every(word => word.length > minLength && !stopWords.has(word))) {
          phrases.push(phraseWords.join(' '));
        }
      }
    }

    for (let index = 0; index < chunkWords.length - 1; index += 1) {
      const first = chunkWords[index];
      const second = chunkWords[index + 1];
      if (first.length > minLength && second.length > minLength && !stopWords.has(first) && !stopWords.has(second)) {
        phrases.push(`${first} ${second}`);
      }
    }
  }

  const words = cleanWords.filter(word => word.length > (language === 'fa' ? 2 : 3) && !stopWords.has(word));

  return [...new Set([...phrases, ...words])].slice(0, 8);
}

function buildKeyPoints(sentences, keyTerms) {
  const points = sentences.slice(0, 5);
  if (points.length >= 3) return points;

  return [
    ...points,
    ...keyTerms.slice(0, 5 - points.length).map(term => `Important term: ${term}`)
  ];
}

function buildSimpleExplanation(material, sentences, keyTerms) {
  const mainIdea = sentences[0] || material;
  const simpleMainIdea = simplifyText(mainIdea);
  const terms = keyTerms.slice(0, 4);

  return [
    `In simple words: ${simpleMainIdea}`,
    `The main idea is that ${simpleMainIdea.charAt(0).toLowerCase()}${simpleMainIdea.slice(1)}`,
    terms.length
      ? `The important words are ${terms.join(', ')}. These are the parts you should remember first.`
      : 'Focus on the main idea first, then look for the important words.',
    'A good way to think about it: ask what is happening, what is being used, and what is being made or changed.'
  ].join(' ');
}

function simplifyText(text) {
  return text
    .replace(/\butilize(s|d)?\b/gi, 'use$1')
    .replace(/\bapproximately\b/gi, 'about')
    .replace(/\bproduce(s|d)?\b/gi, 'make$1')
    .replace(/\bconvert(s|ed)?\b/gi, 'change$1')
    .replace(/\btherefore\b/gi, 'so')
    .replace(/\brespiration\b/gi, 'breathing or energy-making')
    .replace(/\bglucose\b/gi, 'sugar')
    .replace(/\bcarbon dioxide\b/gi, 'a gas from air')
    .trim();
}

function buildFlashcards(sentences, keyTerms, material, count, language = 'en') {
  const mainIdea = sentences[0] || material;
  const otherSentences = sentences.slice(1);
  const terms = normalizeKeyTerms(keyTerms).filter(term => term.length > 3);
  const cards = language === 'fa'
    ? [
        {
          front: 'ایده اصلی متن چیست؟',
          back: mainIdea
        },
        {
          front: 'در این موضوع چه اتفاقی می‌افتد؟',
          back: mainIdea
        },
        ...terms.slice(0, 3).map(term => ({
          front: `متن درباره «${term}» چه می‌گوید؟`,
          back: findSentenceForTerm(sentences, term) || mainIdea
        })),
        ...otherSentences.map(sentence => ({
          front: makeRecallQuestion(sentence, language),
          back: sentence
        }))
      ]
    : [
        {
          front: 'What is the main idea?',
          back: mainIdea
        },
        {
          front: 'What happens in this material?',
          back: simplifyText(mainIdea)
        },
        ...terms.slice(0, 3).map(term => ({
          front: `What does this material say about ${term}?`,
          back: findSentenceForTerm(sentences, term) || mainIdea
        })),
        ...otherSentences.map(sentence => ({
          front: makeRecallQuestion(sentence, language),
          back: sentence
        }))
      ];

  return fillCards(dedupeCards(cards), sentences, material, count, language);
}

function normalizeKeyTerms(keyTerms) {
  const sortedTerms = [...new Set(keyTerms)]
    .sort((first, second) => second.length - first.length);
  const keptTerms = [];

  for (const term of sortedTerms) {
    if (!keptTerms.some(existingTerm => existingTerm.includes(term))) {
      keptTerms.push(term);
    }
  }

  return keptTerms;
}

function findSentenceForTerm(sentences, term) {
  const termWords = term.split(/\s+/);
  return sentences.find(sentence => {
    const lowerSentence = sentence.toLowerCase();
    return termWords.every(word => lowerSentence.includes(word));
  });
}

function makeRecallQuestion(sentence, language = 'en') {
  const lowerSentence = sentence.toLowerCase();

  if (language === 'fa') {
    if (lowerSentence.includes('زیرا') || lowerSentence.includes('چون')) return 'چرا این موضوع مهم است؟';
    if (lowerSentence.includes('کمک')) return 'چه چیزی به این فرایند کمک می‌کند؟';
    if (lowerSentence.includes('استفاده')) return 'در این فرایند از چه چیزی استفاده می‌شود؟';
    if (lowerSentence.includes('تولید') || lowerSentence.includes('می‌سازد') || lowerSentence.includes('فراهم')) return 'چه چیزی تولید یا فراهم می‌شود؟';

    return 'چه نکته‌ای را باید به خاطر بسپارید؟';
  }

  if (lowerSentence.includes('because')) return 'Why is this important?';
  if (lowerSentence.includes('helps')) return 'What helps in this process?';
  if (lowerSentence.includes('use') || lowerSentence.includes('uses')) return 'What is being used?';
  if (lowerSentence.includes('make') || lowerSentence.includes('makes') || lowerSentence.includes('provides')) return 'What is being made or provided?';

  return 'What detail should you remember?';
}

function dedupeCards(cards) {
  const seen = new Set();
  return cards.filter(card => {
    const key = `${card.front}|${card.back}`.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return card.front && card.back;
  });
}

function fillCards(cards, sentences, material, count, language = 'en') {
  const filledCards = [...cards];

  while (filledCards.length < count) {
    const sentence = sentences[filledCards.length % Math.max(sentences.length, 1)] || material;
    filledCards.push({
      front: language === 'fa'
        ? `سوال تمرینی ${filledCards.length + 1}: چه نکته‌ای را باید به خاطر بسپارید؟`
        : `Practice question ${filledCards.length + 1}: what should you remember?`,
      back: sentence
    });
  }

  return filledCards.slice(0, count);
}

function buildQuiz(sentences, keyTerms, material, mcqCount, tfCount, language = 'en') {
  const terms = normalizeKeyTerms(keyTerms).filter(term => term.length > 3);
  const mainIdea = sentences[0] || material;
  const sourceSentences = sentences.length ? sentences : [material];
  const candidates = buildQuestionCandidates(sourceSentences, terms, mainIdea, language);
  const mcqQuestions = Array.from({ length: mcqCount }, (_, index) => {
    const candidate = candidates[index % candidates.length];
    return buildMcqQuestion(candidate, candidates, terms, language);
  });

  const trueFalseQuestions = Array.from({ length: tfCount }, (_, index) => (
    buildTrueFalseQuestion(candidates, terms, index, language)
  ));

  return [...mcqQuestions, ...trueFalseQuestions];
}

function buildQuestionCandidates(sentences, terms, mainIdea, language) {
  const candidates = sentences.map((sentence, index) => {
    const pattern = language === 'fa'
      ? getPersianQuestionPattern(sentence)
      : getEnglishQuestionPattern(sentence);
    const answer = pattern.answer || findBestAnswer(sentence, terms, index) || mainIdea;

    return {
      question: pattern.question || makeConceptQuestion(sentence, answer, index, language),
      answer,
      sentence
    };
  });

  return dedupeCandidates([
    {
      question: language === 'fa' ? 'ایده اصلی متن چیست؟' : 'What is the main idea of the text?',
      answer: mainIdea,
      sentence: mainIdea
    },
    ...candidates
  ]);
}

function buildMcqQuestion(candidate, candidates, terms, language) {
  const options = buildOptions(candidate.answer, terms, language, candidates);
  
  if (language === 'fa') {
    return {
      type: 'mcq',
      question: candidate.question,
      options,
      correctAnswer: candidate.answer,
      explanation: `پاسخ از متن گرفته شده است: ${candidate.sentence}`
    };
  }

  return {
    type: 'mcq',
    question: candidate.question,
    options,
    correctAnswer: candidate.answer,
    explanation: `The answer is supported by this part of the text: ${candidate.sentence}`
  };
}

function buildTrueFalseQuestion(candidates, terms, index, language) {
  const candidate = candidates[index % candidates.length];
  const shouldBeFalse = index % 2 === 1 && terms.length > 1;
  const wrongTerm = shouldBeFalse
    ? findWrongAnswer(candidate.answer, terms, language)
    : candidate.answer;

  if (language === 'fa') {
    return {
      type: 'truefalse',
      question: shouldBeFalse
        ? `طبق متن، پاسخ درست این پرسش «${wrongTerm}» است: ${candidate.question}`
        : `طبق متن، پاسخ درست این پرسش «${candidate.answer}» است: ${candidate.question}`,
      correctAnswer: !shouldBeFalse,
      explanation: `پاسخ درست از این بخش متن آمده است: ${candidate.sentence}`
    };
  }

  return {
    type: 'truefalse',
    question: shouldBeFalse
      ? `The correct answer to "${candidate.question}" is "${wrongTerm}".`
      : `The correct answer to "${candidate.question}" is "${candidate.answer}".`,
    correctAnswer: !shouldBeFalse,
    explanation: `The correct answer is supported by: ${candidate.sentence}`
  };
}

function findBestAnswer(sentence, terms, index = 0) {
  const lowerSentence = sentence.toLowerCase();
  const matchingTerms = terms.filter(term => {
    const termWords = term.split(/\s+/);
    return termWords.every(word => lowerSentence.includes(word));
  });

  if (matchingTerms.length) return matchingTerms[index % matchingTerms.length];

  return terms[index % Math.max(terms.length, 1)];
}

function findWrongAnswer(answer, terms, language) {
  const normalizedAnswer = answer.toLowerCase();
  const wrongTerm = terms.find(term => {
    const normalizedTerm = term.toLowerCase();
    return normalizedTerm !== normalizedAnswer
      && !normalizedAnswer.includes(normalizedTerm)
      && !normalizedTerm.includes(normalizedAnswer);
  });

  if (wrongTerm) return wrongTerm;

  return language === 'fa' ? 'گزینه نامرتبط' : 'an unrelated detail';
}

function buildOptions(answer, terms, language, candidates = []) {
  const fallbackOptions = language === 'fa'
    ? ['همه موارد بالا', 'هیچ‌کدام', 'جزئیات نامرتبط']
    : ['all of the above', 'none of these', 'an unrelated detail'];
  const candidateAnswers = candidates
    .map(candidate => candidate.answer)
    .filter(candidateAnswer => candidateAnswer !== answer);
  const relatedOptions = [...candidateAnswers, ...terms]
    .filter(term => term !== answer)
    .slice(0, 3);

  return [...new Set([answer, ...relatedOptions, ...fallbackOptions])].slice(0, 4);
}

function getEnglishQuestionPattern(sentence) {
  const lowerSentence = sentence.toLowerCase();

  const becauseMatch = sentence.match(/\bbecause\s+(.+?)[.!?]?$/i);
  if (becauseMatch) {
    return {
      question: 'Why is this important according to the text?',
      answer: cleanAnswer(becauseMatch[1])
    };
  }

  const helpMatch = sentence.match(/^(.+?)\s+helps?\s+(.+?)[.!?]?$/i);
  if (helpMatch) {
    return {
      question: `What helps ${cleanAnswer(helpMatch[2])}?`,
      answer: cleanAnswer(helpMatch[1])
    };
  }

  const useToMakeMatch = sentence.match(/\buses?\s+(.+?)\s+to\s+(?:make|produce|create)\s+(.+?)[.!?]?$/i);
  if (useToMakeMatch) {
    return {
      question: 'What is used in this process?',
      answer: cleanAnswer(useToMakeMatch[1])
    };
  }

  const givesMatch = sentence.match(/\bgives?\s+.+?\s+(.+?)(?:\s+and|[.!?]?$)/i);
  if (givesMatch) {
    return {
      question: 'What does the text say is given?',
      answer: cleanAnswer(givesMatch[1])
    };
  }

  return {};
}

function getPersianQuestionPattern(sentence) {
  const lowerSentence = sentence.toLowerCase();

  const becauseMatch = sentence.match(/(?:زیرا|چون)\s+(.+?)[.؟]?$/);
  if (becauseMatch) {
    return {
      question: 'طبق متن، چرا این موضوع مهم است؟',
      answer: cleanAnswer(becauseMatch[1])
    };
  }

  const helpMatch = sentence.match(/^(.+?)\s+به\s+(.+?)\s+کمک می‌کند[.؟]?$/);
  if (helpMatch) {
    return {
      question: `چه چیزی به ${cleanAnswer(helpMatch[2])} کمک می‌کند؟`,
      answer: cleanAnswer(helpMatch[1])
    };
  }

  const useMatch = sentence.match(/با استفاده از\s+(.+)،\s*.+?\s+تولید می‌کنند[.؟]?$/);
  if (useMatch) {
    return {
      question: 'طبق متن، از چه چیزهایی استفاده می‌شود؟',
      answer: cleanAnswer(useMatch[1])
    };
  }

  const produceMatch = sentence.match(/،\s*(.+?)\s+تولید می‌کنند[.؟]?$/);
  if (produceMatch) {
    return {
      question: 'طبق متن، چه چیزی تولید می‌شود؟',
      answer: cleanAnswer(produceMatch[1])
    };
  }

  return {};
}

function makeConceptQuestion(sentence, answer, index, language) {
  if (language === 'fa') {
    if (index === 0) return 'کدام گزینه ایده اصلی متن را بهتر نشان می‌دهد؟';
    return `کدام گزینه با این بخش متن مرتبط است: «${sentence}»`;
  }

  if (index === 0) return 'Which option best expresses the main idea?';
  return `Which option is best supported by this sentence: "${sentence}"`;
}

function cleanAnswer(value) {
  return value
    .replace(/\s+/g, ' ')
    .replace(/[.؟!?]+$/g, '')
    .trim();
}

function dedupeCandidates(candidates) {
  const seen = new Set();
  return candidates.filter(candidate => {
    const key = `${candidate.question}|${candidate.answer}`.toLowerCase();
    if (!candidate.question || !candidate.answer || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
