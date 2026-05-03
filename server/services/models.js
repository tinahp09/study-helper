export const FREE_MODELS = [
  {
    id: 'study-lite',
    name: 'Study Lite',
    description: 'Fast free model for summaries and quick study tools.'
  },
  {
    id: 'reasoning-mini',
    name: 'Reasoning Mini',
    description: 'Free model for clearer explanations and exam questions.'
  },
  {
    id: 'persian-lite',
    name: 'Persian Lite',
    description: 'Free model tuned for Persian study material.'
  }
];

export const DEFAULT_MODEL_ID = FREE_MODELS[0].id;

export function getFreeModels() {
  return FREE_MODELS;
}

export function resolveFreeModel(modelId) {
  return FREE_MODELS.find(model => model.id === modelId) || FREE_MODELS[0];
}

export function isFreeModel(modelId) {
  return FREE_MODELS.some(model => model.id === modelId);
}
