import React, { useState } from 'react';
import { Mic, Send, X, Volume2 } from 'lucide-react';
import { AppState, MenuCatalogItem, PersonaProfile, Restaurant, ScreenId } from '../types';
import { formatRupees, runLocalBuddyAssistant } from '../lib/engine';
import { audioEngine } from '../lib/audio';
import { SafeFoodImage, VegIcon } from './SharedUI';
import { SwiggyBuddy } from './SwiggyBuddy';

interface AskBuddySheetProps {
  open: boolean;
  onClose: () => void;
  state: AppState;
  persona: PersonaProfile;
  catalog: MenuCatalogItem[];
  restaurants: Restaurant[];
  onAddToCart: (item: MenuCatalogItem) => void;
  onNavigate: (s: ScreenId) => void;
  onJoinDrop: (dropId: string) => void;
}

type BuddyMsg = {
  id: string;
  role: 'user' | 'buddy';
  text: string;
  source?: string;
  items?: MenuCatalogItem[];
  restaurants?: Restaurant[];
  actions?: Array<{ label: string; type: 'add_item' | 'navigate' | 'join_drop'; payload: string }>;
  followUps?: string[];
};

const QUICK_PROMPTS = [
  'Find me lunch under ₹100',
  "What's in my mess today?",
  'How many Mess Escapes left?',
  'I have a class in 40 minutes',
  'Show something high in protein',
  'Mujhe sau rupaye ke andar khana hai',
];

export const AskBuddySheet: React.FC<AskBuddySheetProps> = ({
  open,
  onClose,
  state,
  persona,
  catalog,
  restaurants,
  onAddToCart,
  onNavigate,
  onJoinDrop,
}) => {
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState<'idle' | 'listening' | 'thinking' | 'responding'>('idle');
  const [messages, setMessages] = useState<BuddyMsg[]>([
    {
      id: 'init',
      role: 'buddy',
      text: `Hey ${persona.name}! Ask me about today's mess, budget meals, breaks between classes, or Campus Drops.`,
      followUps: QUICK_PROMPTS.slice(0, 3),
    },
  ]);

  if (!open) return null;

  const sendQuery = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    audioEngine.unlock();
    audioEngine.play('tap');
    setInput('');

    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: trimmed }]);
    setPhase('thinking');

    // Run deterministic local engine first for grounded items/actions
    const localResult = runLocalBuddyAssistant(trimmed, state, catalog, restaurants, persona.name, persona.messVerified);

    let replyText = localResult.reply;
    let source = 'Local Engine';
    let followUps = localResult.followUps;

    // Try server-side Gemini API gracefully, falling back cleanly if unavailable
    try {
      const resp = await fetch('/api/buddy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          context: {
            name: persona.name,
            diet: state.diet,
            allergies: state.allergies,
            messVerified: persona.messVerified,
            escapesLeft: state.escapeTickets.filter((t) => t.status !== 'redeemed').length,
            todayLunch: state.weeklyMenu[state.demoDay].lunch.items,
            todayDinner: state.weeklyMenu[state.demoDay].dinner.items,
            monthlyBudgetRupees: state.monthlyBudgetPaise / 100,
            catalogIds: catalog.map((c) => c.id),
            catalogPreview: catalog.map((c) => ({ id: c.id, name: c.name, priceRupees: c.pricePaise / 100, isVeg: c.isVeg, proteinG: c.proteinGrams })),
            nextDrop: { title: state.campusDrops[0].title, participants: state.campusDrops[0].participants },
          },
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.reply) {
          replyText = data.reply;
          source = data.source || 'AI';
          if (Array.isArray(data.followUpChips) && data.followUpChips.length) {
            followUps = data.followUpChips;
          }
        }
      }
    } catch {
      // Seamless local fallback
    }

    setPhase('responding');
    audioEngine.speak(replyText, 'excited');
    setMessages((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        role: 'buddy',
        text: replyText,
        source,
        items: localResult.items,
        restaurants: localResult.restaurants,
        actions: localResult.actions,
        followUps,
      },
    ]);
    window.setTimeout(() => setPhase('idle'), 600);
  };

  const startVoiceListen = () => {
    audioEngine.unlock();
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => { lang: string; start: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void } }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => { lang: string; start: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void } }).webkitSpeechRecognition;

    if (!SpeechRec) {
      sendQuery('Find me lunch under ₹100');
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = state.voiceSettings.language === 'hinglish' ? 'hi-IN' : 'en-IN';
      setPhase('listening');
      rec.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        if (transcript) sendQuery(transcript);
      };
      rec.onerror = () => setPhase('idle');
      rec.onend = () => setPhase((p) => (p === 'listening' ? 'idle' : p));
      rec.start();
    } catch {
      setPhase('idle');
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/50 backdrop-blur-[2px]" onClick={onClose}>
      <div
        className="animate-sheet-up bg-white rounded-t-[26px] h-[82%] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#E9E9EB] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <SwiggyBuddy
              mood={phase === 'thinking' ? 'thinking' : phase === 'listening' ? 'excited' : 'idle'}
              size={44}
              speaking={phase === 'responding'}
              showShadow={false}
            />
            <div>
              <h3 className="font-display font-extrabold text-[15px] text-[#161616]">Ask Buddy</h3>
              <p className="text-[11px] text-[#686B78] capitalize">
                {phase === 'idle' ? 'Voice or text campus assistant' : `${phase}...`}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center" aria-label="Close">
            <X className="w-4 h-4 text-[#161616]" />
          </button>
        </div>

        {/* Waveform when listening */}
        {phase === 'listening' && (
          <div className="bg-[#FFF2E7] px-4 py-2.5 flex items-center justify-center gap-1">
            {Array.from({ length: 12 }).map((_, i) => (
              <span
                key={i}
                className="w-1 h-5 rounded-full bg-[#FC8019] animate-wave-bar"
                style={{ animationDelay: `${i * 0.06}s` }}
              />
            ))}
            <span className="ml-2 text-[11px] font-bold text-[#FF5200]">Listening...</span>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto phone-scroll p-4 space-y-3 bg-[#F8F8FA]">
          {messages.map((m) => (
            <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-snug ${
                  m.role === 'user'
                    ? 'bg-[#161616] text-white'
                    : 'bg-white border border-[#E9E9EB] text-[#161616]'
                }`}
              >
                <p>{m.text}</p>
                {m.role === 'buddy' && (
                  <button
                    type="button"
                    onClick={() => audioEngine.speak(m.text, 'excited')}
                    className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-[#686B78]"
                  >
                    <Volume2 className="w-3 h-3" /> Replay · {m.source || 'Campus+'}
                  </button>
                )}
              </div>

              {/* Actionable Food Cards */}
              {m.items && m.items.length > 0 && (
                <div className="w-full space-y-2 mt-2">
                  {m.items.map((item) => (
                    <div key={item.id} className="bg-white rounded-xl p-2 border border-[#E9E9EB] flex items-center gap-2.5">
                      <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                        <SafeFoodImage src={item.image} alt={item.name} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1">
                          <VegIcon isVeg={item.isVeg} />
                          <p className="font-display font-bold text-[12px] text-[#161616] truncate">{item.name}</p>
                        </div>
                        <p className="text-[10px] text-[#686B78] tabular-nums">
                          {formatRupees(item.pricePaise)} food · {item.proteinGrams}g P
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.play('food_pop');
                          onAddToCart(item);
                          onClose();
                          onNavigate('cart');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FC8019] text-white font-display font-bold text-[11px]"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Restaurant Break Results */}
              {m.restaurants && m.restaurants.length > 0 && (
                <div className="w-full space-y-1.5 mt-2">
                  {m.restaurants.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate('beyond-gate');
                      }}
                      className="w-full bg-white rounded-xl p-2.5 border border-[#E9E9EB] flex justify-between text-left"
                    >
                      <span className="font-display font-bold text-[12px] text-[#161616]">{r.name}</span>
                      <span className="text-[11px] font-bold text-[#1BA672]">{r.walkTimeMin}m walk</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Action Buttons */}
              {m.actions && m.actions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {m.actions.map((act) => (
                    <button
                      key={act.label}
                      type="button"
                      onClick={() => {
                        if (act.type === 'join_drop') {
                          onJoinDrop(act.payload);
                          onClose();
                          onNavigate('campus-drops');
                        } else if (act.type === 'navigate') {
                          onClose();
                          onNavigate(act.payload as ScreenId);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#FFF2E7] border border-[#FC8019]/30 text-[#FF5200] font-bold text-[11px]"
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              )}

              {m.followUps && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {m.followUps.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => sendQuery(chip)}
                      className="px-2.5 py-1 rounded-full bg-white border border-[#E9E9EB] text-[10.5px] font-semibold text-[#686B78] hover:border-[#FC8019] hover:text-[#FC8019]"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Input Row */}
        <div className="p-3 bg-white border-t border-[#E9E9EB] flex items-center gap-2">
          <button
            type="button"
            onClick={startVoiceListen}
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
              phase === 'listening' ? 'bg-[#FF5200] text-white' : 'bg-[#FFF2E7] text-[#FF5200]'
            }`}
            aria-label="Speak to Buddy"
          >
            <Mic className="w-4 h-4" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') sendQuery(input);
            }}
            placeholder="Ask anything about lunch, budget..."
            className="flex-1 h-10 rounded-xl bg-[#F2F2F5] px-3 text-[13px] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => sendQuery(input)}
            className="w-10 h-10 rounded-full bg-[#FC8019] text-white flex items-center justify-center shrink-0 active:scale-95"
            aria-label="Send"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
