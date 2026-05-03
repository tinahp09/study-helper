import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import swaggerUi from 'swagger-ui-express';
import generateRoutes from './routes/generate.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(bodyParser.json({ limit: '10mb' }));

// Swagger documentation endpoint
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(null, {
  swaggerOptions: {
    url: '/swagger.json'
  },
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'AI Study Helper API'
}));

// Serve swagger JSON
app.get('/swagger.json', (req, res) => {
  res.json({
    openapi: '3.0.0',
    info: {
      title: 'AI Study Helper API',
      version: '1.0.0',
      description: 'API for generating study materials - summaries, explanations, flashcards, and quizzes'
    },
    servers: [{ url: `http://localhost:${PORT}` }],
    paths: {
      '/api/health': {
        get: {
          summary: 'Health check',
          responses: { '200': { description: 'OK' } }
        }
      },
      '/api/generate/models': {
        get: {
          summary: 'List free AI models',
          responses: { '200': { description: 'Free models returned' } }
        }
      },
      '/api/generate/summary': {
        post: {
          summary: 'Generate summary',
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['text'],
                  properties: {
                    text: { type: 'string' },
                    model: { type: 'string', enum: ['study-lite', 'reasoning-mini', 'persian-lite'] }
                  }
                }
              }
            }
          },
          responses: { '200': { description: 'Summary generated' } }
        }
      },
      '/api/generate/explain': {
        post: {
          summary: 'Generate explanation',
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['text'],
                  properties: {
                    text: { type: 'string' },
                    level: { type: 'string', enum: ['eli12', 'normal', 'advanced'] },
                    model: { type: 'string', enum: ['study-lite', 'reasoning-mini', 'persian-lite'] }
                  }
                }
              }
            }
          },
          responses: { '200': { description: 'Explanation generated' } }
        }
      },
      '/api/generate/flashcards': {
        post: {
          summary: 'Generate flashcards',
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['text'],
                  properties: {
                    text: { type: 'string' },
                    count: { type: 'integer' },
                    model: { type: 'string', enum: ['study-lite', 'reasoning-mini', 'persian-lite'] }
                  }
                }
              }
            }
          },
          responses: { '200': { description: 'Flashcards generated' } }
        }
      },
      '/api/generate/quiz': {
        post: {
          summary: 'Generate quiz',
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['text'],
                  properties: {
                    text: { type: 'string' },
                    mcqCount: { type: 'integer' },
                    tfCount: { type: 'integer' },
                    model: { type: 'string', enum: ['study-lite', 'reasoning-mini', 'persian-lite'] }
                  }
                }
              }
            }
          },
          responses: { '200': { description: 'Quiz generated' } }
        }
      }
    }
  })
});

app.use('/api/generate', generateRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`API Docs: http://localhost:${PORT}/api-docs`);
});
