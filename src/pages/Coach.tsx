import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { streamCoachResponse } from '@/lib/gemini';
import type { ChatMessage } from '@/lib/gemini';
import { translateText } from '@/services/translationService';
import { analyzeQueryIntent, logAnalyticsEvent } from '@/services/analyticsService';
import { sanitizeFull } from '@/utils/sanitize';
import { checkRateLimit } from '@/utils/rateLimit';
import { Send, Sparkles, RefreshCw, AlertCircle, Bot, User, Trash2 } from 'lucide-react';

export const Coach: React.FC = () => {
  const { currentResult, user } = useAppStore();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      content: "Hello! I am your AI Carbon Coach. Let's discuss ways to reduce your environmental impact. Feel free to ask me questions like 'How can I save carbon in transportation?' or ask for specific tips."
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [rateLimitError, setRateLimitError] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Pre-suggested prompts for user convenience
  const SUGGESTED_PROMPTS = [
    'How do I reduce transportation emissions?',
    'What food choices cut down CO2?',
    'Give me tips on LED and AC savings',
    'How does composting help the planet?',
  ];

  // Creates context message based on user carbon footprint
  const getFootprintContextString = () => {
    if (!currentResult) {
      return 'User has not completed the footprint calculator yet, show general green advice.';
    }
    return `User monthly footprint: ${currentResult.grandTotalMonthlyKg} kg CO2e.
- Transportation: ${currentResult.transport.total} kg (Private: ${currentResult.transport.privateVehicle} kg, Public: ${currentResult.transport.publicTransport} kg, Flights: ${currentResult.transport.flights} kg).
- Electricity / Home Energy: ${currentResult.electricity.total} kg (Grid: ${currentResult.electricity.grid} kg, LPG: ${currentResult.electricity.lpg} kg).
- Food & Dining: ${currentResult.food.total} kg (Diet: ${currentResult.food.diet} kg, Restaurants: ${currentResult.food.diningOut} kg).
- Waste & Recycling: ${currentResult.waste.total} kg (Landfill: ${currentResult.waste.landfill} kg, Recycling Savings: ${currentResult.waste.recyclingSavings} kg).`;
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) {
      return;
    }

    // 1. Check client-side rate limiting
    const rateCheck = checkRateLimit();
    if (!rateCheck.allowed) {
      setRateLimitError(`Too many queries. Please wait ${Math.ceil(rateCheck.msToReset / 1000)} seconds.`);
      setTimeout(() => setRateLimitError(''), 5000);
      return;
    }

    // 2. Sanitize user input
    const cleanInput = sanitizeFull(text);

    // 3. Classify intent via Natural Language API (or heuristic)
    const intent = await analyzeQueryIntent(cleanInput);

    // 4. Log analytics event in Firestore REST
    logAnalyticsEvent('ai_coach_query', {
      query: cleanInput,
      detectedCategory: intent.category,
      sentimentScore: intent.sentimentScore
    }, user?.uid);

    // Add user message to state
    const userMsg: ChatMessage = { role: 'user', content: cleanInput };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);
    setRateLimitError('');

    try {
      // Setup streaming state with temporary empty coach response
      const coachMsgIndex = messages.length + 1;
      
      const context = getFootprintContextString();
      const chatStream = streamCoachResponse(cleanInput, context, messages);

      let accumulatedResponse = '';
      
      // Update message list dynamically as stream chunks arrive
      for await (const chunkText of chatStream) {
        accumulatedResponse = chunkText;
        setMessages((prev) => {
          const updated = [...prev];
          updated[coachMsgIndex] = { role: 'model', content: accumulatedResponse };
          return updated;
        });
      }

      // 5. If user's language is not English, translate the final response in real-time!
      const userLang = user?.language || 'en';
      if (userLang !== 'en') {
        const translatedText = await translateText(accumulatedResponse, userLang);
        setMessages((prev) => {
          const updated = [...prev];
          updated[coachMsgIndex] = { role: 'model', content: translatedText };
          return updated;
        });
      }

    } catch (error) {
      console.error('Gemini error:', error);
      setMessages((prev) => [
        ...prev,
        { role: 'model', content: 'Apologies, I encountered an error. Please check your API key connection.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'model',
        content: "Hello! I am your AI Carbon Coach. Let's discuss ways to reduce your environmental impact. Feel free to ask me questions like 'How can I save carbon in transportation?' or ask for specific tips."
      }
    ]);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] max-w-3xl mx-auto py-4 relative px-4">
      {/* Floating background graphics */}
      <div className="absolute right-[5%] top-[10%] w-[150px] h-[150px] rounded-full bg-primary/5 blur-3xl pointer-events-none float-anim" />
      <div className="absolute left-[5%] bottom-[10%] w-[150px] h-[150px] rounded-full bg-emerald-500/5 blur-3xl pointer-events-none float-anim" style={{ animationDelay: '-2s' }} />

      {/* Coach Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2.5 rounded-xl text-primary border border-primary/20 shadow-neon-green/10">
            <Sparkles size={20} fill="currentColor" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary block leading-none mb-1">
              💬 AI Assistant
            </span>
            <h1 className="text-2xl font-black font-heading text-white tracking-tight">AI Carbon Coach</h1>
          </div>
        </div>
        
        <button
          onClick={clearChat}
          className="p-2.5 text-muted-foreground hover:text-destructive hover:bg-white/5 rounded-xl transition-all border border-transparent hover:border-white/5"
          title="Clear Chat History"
          aria-label="Clear chat history"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* Suggested prompt chips */}
      {messages.length === 1 && !loading && (
        <div className="mb-6 relative z-10">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-3">Suggested Topics</span>
          <div className="flex flex-wrap gap-2.5">
            {SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleSendMessage(prompt)}
                className="text-[10px] text-muted-foreground hover:text-primary hover:border-primary/30 bg-white/2 border border-white/5 rounded-full px-4 py-2 transition-all text-left font-bold uppercase tracking-wider hover:scale-105 duration-300"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Rate Limit / Error Notifications */}
      {rateLimitError && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-2xl p-4 flex items-center gap-2.5 mb-4 animate-shake relative z-10">
          <AlertCircle size={16} />
          <span>{rateLimitError}</span>
        </div>
      )}

      {/* Chat Messages Log */}
      <div className="flex-1 overflow-y-auto space-y-5 pr-1 mb-6 relative z-10" role="log" aria-live="polite">
        {messages.map((msg, index) => {
          const isModel = msg.role === 'model';
          return (
            <div
              key={index}
              className={`flex items-start gap-3.5 ${isModel ? 'justify-start' : 'justify-end'}`}
            >
              {isModel && (
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center flex-shrink-0 shadow-neon-emerald/10">
                  <Bot size={18} />
                </div>
              )}
              
              <div
                className={`max-w-[80%] rounded-[1.5rem] px-5 py-3.5 text-sm leading-relaxed ${
                  isModel
                    ? 'glass-panel text-foreground border border-white/5 shadow-glass-sm bg-slate-900/20'
                    : 'bg-primary text-primary-foreground font-bold self-end shadow-neon-green/20'
                }`}
              >
                {/* Clean paragraph formatting for markdown/plain responses */}
                {msg.content.split('\n').map((para, i) => (
                  <p key={i} className={i > 0 ? 'mt-2.5' : ''}>
                    {para}
                  </p>
                ))}
              </div>

              {!isModel && (
                <div className="w-9 h-9 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center flex-shrink-0 shadow-neon-green/10">
                  <User size={18} />
                </div>
              )}
            </div>
          );
        })}
        {loading && (
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center flex-shrink-0 animate-pulse">
              <Bot size={18} />
            </div>
            <div className="glass-panel text-muted-foreground text-xs italic rounded-2xl px-5 py-3 flex items-center gap-2 border border-white/5 bg-slate-900/10">
              <RefreshCw size={12} className="animate-spin text-primary" />
              <span>Coach is analyzing your profile...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputValue);
        }}
        className="relative flex items-center border border-white/5 focus-within:border-primary/50 rounded-2xl bg-white/5 focus-within:ring-primary/25 focus-within:ring-2 overflow-hidden transition-all pr-2 relative z-10"
      >
        <input
          type="text"
          className="flex-1 bg-transparent px-4 py-3.5 text-sm focus:outline-none text-foreground placeholder-muted-foreground"
          placeholder="Ask about your emissions or energy reduction tips..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          className="bg-primary hover:bg-primary/80 text-primary-foreground p-2 rounded-xl transition-all focus:outline-none disabled:opacity-50 disabled:hover:bg-primary"
          disabled={loading || !inputValue.trim()}
          aria-label="Send message"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};
