import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '1mb' }));

// Shared Gemini client utility (server-only)
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

// Swiggy MCP adapter status endpoint (honest live vs demo mode report)
app.get('/api/mcp/status', (_req, res) => {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
  res.json({
    mode: 'demonstration',
    liveServices: {
      askBuddyAI: hasGemini ? 'live-gemini-helium' : 'deterministic-fallback',
      swiggyFoodMCP: 'demonstration-adapter',
      swiggyDineoutMCP: 'demonstration-adapter',
      swiggyCartMCP: 'demonstration-adapter',
    },
    campus: 'Delhi Technological University (DTU)',
    note: 'All orders, payments, reservations, and MCP restaurant lookups run safely in local demonstration mode. No real charges or reservations are created.',
  });
});

// Server-side Ask Buddy AI assistant endpoint
app.post('/api/buddy', async (req, res) => {
  const { query, context } = req.body ?? {};
  if (!query || typeof query !== 'string') {
    res.status(400).json({ error: 'Please provide a question for Buddy.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'AI service unavailable; using local intent engine.',
      fallback: true,
    });
    return;
  }

  try {
    const safeContext = typeof context === 'object' && context !== null ? JSON.stringify(context).slice(0, 6000) : '{}';
    const systemInstruction = `You are Swiggy Buddy, the warm, concise, helpful campus food companion inside Swiggy Campus+ at Delhi Technological University (DTU).
Strictly use ONLY the data provided in the student context JSON below. Never invent restaurants, prices, availability, or account balances.
Respect dietary restrictions and allergies as hard filters.
Always distinguish food price from final payable price when discussing orders.
Respond concisely (2-3 sentences max) in natural Indian English (or subtle Hinglish if the user asks in Hinglish).
Return valid JSON matching the schema with fields: reply (string), suggestedActionIds (array of string IDs from context.catalogIds or empty), followUpChips (array of up to 3 short strings).

Context JSON:
${safeContext}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: query.slice(0, 500),
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: { type: 'string' },
            suggestedActionIds: {
              type: 'array',
              items: { type: 'string' },
            },
            followUpChips: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['reply', 'suggestedActionIds', 'followUpChips'],
        },
      },
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({ error: 'Empty response from AI.', fallback: true });
      return;
    }
    const parsed = JSON.parse(text);
    res.json({ source: 'gemini-helium', ...parsed });
  } catch (err) {
    console.error('Buddy API error:', err instanceof Error ? err.message : err);
    res.status(502).json({
      error: 'Unable to reach AI service right now. Using local Campus+ engine.',
      fallback: true,
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Swiggy Campus+ server listening on http://localhost:${PORT}`);
  });
}

startServer();
