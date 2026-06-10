/**
 * Gemini AI Coach Service.
 * Leverages Gemini 1.5 Flash to provide personalized carbon reduction advice.
 * If the Gemini API key is missing or fails, it falls back to an offline simulated AI
 * that streams context-relevant eco-advice to ensure flawless operation.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

// Curated simulated responses for offline mode
const OFFLINE_RESPONSES = [
  {
    keywords: ['transport', 'car', 'bike', 'bus', 'flight', 'travel', 'drive'],
    response: `Based on your transportation habits, here are a few actionable ways to reduce your carbon footprint:

1. **Switch to public transport or active mobility**: Commuting by train or metro emits up to 80% less CO₂ per kilometer than a single-occupancy vehicle. For trips under 3km, walking or cycling produces zero emissions and improves cardiovascular health!
2. **Carpool**: If public transport isn't viable, carpooling with colleagues or friends cuts emissions in half.
3. **Eco-driving**: Keep your tires inflated (saves 3% fuel), avoid idling, and accelerate smoothly to optimize fuel consumption.
4. **Transition to EV**: If you plan to buy a new car, an electric vehicle charged on a green grid can reduce your lifecycle emissions by 60-70%.`
  },
  {
    keywords: ['ac', 'electricity', 'power', 'bulb', 'led', 'energy', 'heater', 'appliances'],
    response: `To lower your electricity carbon footprint, consider these tips:

1. **Adjust the Thermostat**: Set your AC to 24-25°C. Lowering it further consumes significantly more energy. Every 1°C increase saves about 6% on cooling costs and emissions.
2. **Upgrade to LEDs**: Replace older incandescent or CFL bulbs with LED bulbs. LEDs use 75-80% less energy and last up to 25 times longer.
3. **Vampire Draw**: Many appliances consume standby power even when turned off. Unplug chargers, TVs, and gaming consoles when not in use, or use a smart power strip.
4. **Energy Star Ratings**: When buying appliances, choose those with 5-star energy ratings for maximum efficiency.`
  },
  {
    keywords: ['food', 'meat', 'vegan', 'veg', 'diet', 'meal', 'plant', 'waste'],
    response: `Food accounts for nearly a quarter of global greenhouse gas emissions. You can make a major impact by:

1. **Meatless Days**: Transitioning to a plant-based diet even once or twice a week makes a massive difference. Beef and lamb have some of the highest carbon footprints due to land use and methane emissions from cattle.
2. **Zero Food Waste**: Plan meals, shop with a list, and freeze leftovers. Food waste in landfills decomposes anaerobically, generating methane, a potent greenhouse gas.
3. **Eat Local & Seasonal**: Buying from local farmers markets reduces transportation emissions ("food miles") and supports the local circular economy.`
  },
  {
    keywords: ['waste', 'trash', 'garbage', 'plastic', 'recycle', 'compost'],
    response: `Reducing waste helps prevent landfill methane and saves manufacturing energy:

1. **Compost Organics**: Composting fruit/vegetable scraps and coffee grounds diverts organic waste from landfills and creates natural fertilizer.
2. **Refuse Single-Use Plastics**: Carry a reusable water bottle, bag, and container. Plastics are petroleum products and take hundreds of years to break down.
3. **Proper Segregation**: Set up separate bins for wet waste (organics) and dry waste (recyclables like paper, clean plastic, cardboard, and metal) to facilitate circular recovery.`
  }
];

const GENERAL_OFFLINE_RESPONSE = `Hello! I am your AI Carbon Coach. I can help you understand your footprint, optimize your transportation, lower electricity bills, or adjust your diet and waste habits.

Based on your profile details:
- Try setting a reduction target of 10% this month.
- Start with easy wins like unplugging standby appliances and planning meals to avoid food waste.

What specific area (Transportation, Home Energy, Diet, or Waste) would you like to discuss today?`;

/**
 * Creates a simulated stream generator for offline mode
 */
async function* mockStreamResponse(message: string): AsyncGenerator<string, void, unknown> {
  const lowerMsg = message.toLowerCase();
  let matchedResponse = GENERAL_OFFLINE_RESPONSE;

  for (const item of OFFLINE_RESPONSES) {
    if (item.keywords.some(keyword => lowerMsg.includes(keyword))) {
      matchedResponse = item.response;
      break;
    }
  }

  // Split response into small chunks (words or syllables) to simulate network delay streaming
  const chunks = matchedResponse.split(' ');
  let currentText = '';

  const isTest = import.meta.env.MODE === 'test';

  for (let i = 0; i < chunks.length; i++) {
    currentText += (i === 0 ? '' : ' ') + chunks[i];
    yield currentText;
    // Add small delay to simulate typing stream (skip in test environment to prevent timeout)
    if (!isTest) {
      await new Promise((resolve) => setTimeout(resolve, 30 + Math.random() * 20));
    }
  }
}

/**
 * Streams response from Gemini 1.5 Flash.
 * Injects user's carbon footprint numbers as system instructions.
 */
export async function* streamCoachResponse(
  userMessage: string,
  footprintContext: string,
  history: ChatMessage[] = []
): AsyncGenerator<string, void, unknown> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    console.warn('VITE_GEMINI_API_KEY is not set. Using offline simulated streaming.');
    yield* mockStreamResponse(userMessage);
    return;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: `You are Carbonly's AI Carbon Coach, an expert sustainability advisor.
Your goal is to guide users to lower their carbon footprint using practical, encouraging steps.
Here is the user's current carbon footprint context:
${footprintContext}

Provide clear, structured, and action-oriented tips.
Keep responses under 200 words if possible.
Use bullet points, bold text for emphasis, and green emojis (🌱, 🌿, 🚗, 💡, 🍲) where appropriate.
If the user asks questions unrelated to carbon footprint, sustainability, or climate, politely redirect them back to environmental topics.`,
    });

    // Format chat history for Gemini API
    const contents = history.map((msg) => ({
      role: msg.role === 'model' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    // Append current user message
    contents.push({
      role: 'user',
      parts: [{ text: userMessage }],
    });

    const result = await model.generateContentStream({ contents });
    let fullText = '';

    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      fullText += chunkText;
      yield fullText;
    }
  } catch (error) {
    console.error('Gemini API Error. Falling back to offline simulator:', error);
    yield* mockStreamResponse(userMessage);
  }
}
