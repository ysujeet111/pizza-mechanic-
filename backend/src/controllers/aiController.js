// src/controllers/aiController.js
const { OpenAI } = require('openai');

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

// @desc    Get an AI pizza recommendation based on mood + budget
// @route   POST /api/ai/recommend
exports.getAIRecommendation = async (req, res) => {
  const { mood, budget } = req.body;

  if (!openai) {
    // No API key configured — graceful fallback so the app still works in dev/demo
    return res.status(200).json({
      recommendation: `Based on your mood, I recommend the "Mechanic Spicy Chicken Pizza" for ₹450. Want me to add it to your cart?`,
      mocked: true
    });
  }

  try {
    const prompt = `You are "Mechanic AI" for a premium pizza app.
    User mood: ${mood}. Budget: ₹${budget}.
    Suggest a premium pizza. Return ONLY JSON: { "name": "", "description": "", "price": 0 }`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // Cost effective for production
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    const recommendation = JSON.parse(response.choices[0].message.content);
    res.status(200).json({ recommendation: recommendation.description || recommendation.name, ...recommendation });
  } catch (error) {
    console.error('AI Error:', error);
    res.status(500).json({ error: 'Mechanic AI failed to respond' });
  }
};

// @desc    Admin-facing AI business insight (demand prediction etc.)
// @route   GET /api/admin/ai-insights
exports.getAdminInsight = async (req, res) => {
  if (!openai) {
    return res.status(200).json({
      type: 'warning',
      message: "Mechanic AI Prediction: 'Truffle Mushroom Pizza' demand will spike by 40% this weekend due to weather. Suggest restocking Truffle oil. Also, offer a 10% combo with Loaded Fries to boost average order value by ₹150.",
      mocked: true
    });
  }

  try {
    const prompt = `You are a restaurant business analyst AI for "Pizza Mechanic". Give one short, actionable insight (max 40 words) about demand prediction or upsell opportunity. Return ONLY JSON: { "type": "warning"|"info", "message": "" }`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    const insight = JSON.parse(response.choices[0].message.content);
    res.status(200).json(insight);
  } catch (error) {
    console.error('AI Insight Error:', error);
    res.status(500).json({ error: 'Failed to generate insight' });
  }
};
