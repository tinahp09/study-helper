import express from 'express';
import { generateWithOllama } from '../services/ollama.js';
import { buildSummaryPrompt, parseSummaryResponse } from '../prompts/summary.js';
import { buildExplainPrompt } from '../prompts/explain.js';
import { buildFlashcardsPrompt, parseFlashcardsResponse } from '../prompts/flashcards.js';
import { buildQuizPrompt, parseQuizResponse } from '../prompts/quiz.js';
import { DEFAULT_MODEL_ID, getFreeModels, isFreeModel, resolveFreeModel } from '../services/models.js';

const router = express.Router();

function getRequestedModel(req) {
  const model = req.body.model || DEFAULT_MODEL_ID;
  if (!isFreeModel(model)) {
    const error = new Error('Only free models are available');
    error.status = 400;
    throw error;
  }

  return resolveFreeModel(model);
}

router.get('/models', (req, res) => {
  res.json({
    defaultModel: DEFAULT_MODEL_ID,
    models: getFreeModels()
  });
});

router.post('/summary', async (req, res) => {
  try {
    const { text } = req.body;
    const model = getRequestedModel(req);
    if (!text || text.length < 10) {
      return res.status(400).json({ error: 'Text too short' });
    }

    const prompt = buildSummaryPrompt(text);
    const response = await generateWithOllama(prompt, { model });
    const data = parseSummaryResponse(response);
    
    res.json(data);
  } catch (error) {
    console.error('Summary generation failed:', error);
    res.status(error.status || 500).json({ error: error.message });
  }
});

router.post('/explain', async (req, res) => {
  try {
    const { text, level = 'normal' } = req.body;
    const model = getRequestedModel(req);
    if (!text) {
      return res.status(400).json({ error: 'Text required' });
    }

    const prompt = buildExplainPrompt(text, level);
    const response = await generateWithOllama(prompt, { level, model });
    
    res.json({ explanation: response });
  } catch (error) {
    console.error('Explain generation failed:', error);
    res.status(error.status || 500).json({ error: error.message });
  }
});

router.post('/flashcards', async (req, res) => {
  try {
    const { text, count = 10 } = req.body;
    const model = getRequestedModel(req);
    if (!text) {
      return res.status(400).json({ error: 'Text required' });
    }

    const prompt = buildFlashcardsPrompt(text, count);
    const response = await generateWithOllama(prompt, { model });
    const flashcards = parseFlashcardsResponse(response);
    
    res.json({ flashcards });
  } catch (error) {
    console.error('Flashcards generation failed:', error);
    res.status(error.status || 500).json({ error: error.message });
  }
});

router.post('/quiz', async (req, res) => {
  try {
    const { text, mcqCount = 5, tfCount = 3 } = req.body;
    const model = getRequestedModel(req);
    if (!text) {
      return res.status(400).json({ error: 'Text required' });
    }

    const prompt = buildQuizPrompt(text, mcqCount, tfCount);
    const response = await generateWithOllama(prompt, { model });
    const quiz = parseQuizResponse(response);
    
    res.json({ quiz });
  } catch (error) {
    console.error('Quiz generation failed:', error);
    res.status(error.status || 500).json({ error: error.message });
  }
});

export default router;
