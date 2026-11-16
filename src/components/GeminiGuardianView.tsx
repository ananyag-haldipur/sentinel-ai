import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  AlertTriangle,
  Bot,
  User as UserIcon,
  Send,
  RotateCcw,
  ShieldAlert,
  Info,
} from 'lucide-react';
import { api } from '../services/api';
import { GeminiChatMessage, RiskLevel } from '../types/sentinel';

interface GeminiGuardianViewProps {
  currentRiskLevel: RiskLevel;
  userLocationName?: string;
  onTriggerSos: () => void;
}

export const GeminiGuardianView: React.FC<GeminiGuardianViewProps> = ({
  currentRiskLevel,
  userLocationName = 'Bengaluru Urban Corridor',
  onTriggerSos,
}) => {
  const [messages, setMessages] = useState<GeminiChatMessage[]>([
    {
      id: 'welcome-01',
      role: 'model',
      text: "Hello, I am your Sentinel AI Safety Guardian. I'm connected to your live telemetry and environmental risk sensors.\n\nIf you ever feel uneasy, suspect someone is following you, or need immediate navigation advice to safe illuminated public zones, ask me right away.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      modelUsed: 'gemini-3.6-flash',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastPrompt, setLastPrompt] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const quickPrompts = [
    'I feel like an unknown person is following me.',
    'My cab driver took an unfamiliar detour off the main arterial road.',
    'I am waiting alone at an unlit bus stop at night.',
    'Give me a 3-step de-escalation & public shelter plan right now.',
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || loading) return;

    setLastPrompt(text);
    const userMsg: GeminiChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setLoading(true);

    try {
      const response = await api.askGeminiGuardian(text, userLocationName, currentRiskLevel);
      const modelMsg: GeminiChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: response.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: response.model || 'gemini-3.6-flash',
      };
      setMessages((prev) => [...prev, modelMsg]);
    } catch (err: any) {
      const fallbackMsg: GeminiChatMessage = {
        id: `fallback-${Date.now()}`,
        role: 'model',
        text: "Sentinel Safety Advisory (Rule Fallback):\n1. Maintain a steady pace toward illuminated main corridors with active vehicular traffic.\n2. Enter the nearest open commercial establishment (cafe, pharmacy, metro station security gate, or 24/7 ATM with guard).\n3. Keep your phone in hand and keep the Sentinel SOS control ready.\n4. Call Karnataka Police Emergency at 112 or contact your primary emergency contact immediately.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: 'Sentinel-Offline-Safety-Rules',
        isRetry: true,
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-12 space-y-4">
      {/* Header */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-teal-400 flex items-center justify-center text-slate-950 font-bold">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white flex items-center space-x-2">
              <span>Sentinel AI Safety Guardian</span>
              <span className="text-[10px] font-mono font-bold text-cyan-300">gemini-3.6-flash</span>
            </h1>
            <p className="text-xs text-slate-400">
              Context: {userLocationName} · Current Risk: <span className="text-cyan-300 font-semibold">{currentRiskLevel}</span>
            </p>
          </div>
        </div>

        <button
          onClick={onTriggerSos}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase shadow-md shadow-red-600/20 transition-all self-start sm:self-auto cursor-pointer"
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Emergency SOS</span>
        </button>
      </div>

      {/* Main Chat Box */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl flex flex-col h-[520px] overflow-hidden">
        {/* Messages scroll area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start space-x-2.5 max-w-[85%] ${
                  isUser ? 'ml-auto flex-row-reverse space-x-reverse' : 'mr-auto'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                    isUser
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                      : 'bg-slate-850 text-cyan-400 border border-slate-750'
                  }`}
                >
                  {isUser ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className="space-y-1">
                  <div
                    className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                      isUser
                        ? 'bg-cyan-500 text-slate-950 font-medium rounded-tr-none'
                        : 'bg-slate-950 text-slate-200 border border-slate-800 rounded-tl-none'
                    }`}
                  >
                    <div className="whitespace-pre-line">{msg.text}</div>
                  </div>
                  <div className={`flex items-center space-x-2 text-[10px] text-slate-500 ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <span>{msg.timestamp}</span>
                    {msg.modelUsed && (
                      <span className="font-mono text-[9px] px-1 rounded bg-slate-950 border border-slate-800 text-cyan-400/80">
                        {msg.modelUsed}
                      </span>
                    )}
                    {msg.isRetry && lastPrompt && (
                      <button
                        onClick={() => handleSendMessage(lastPrompt)}
                        className="text-cyan-400 hover:underline flex items-center space-x-0.5 cursor-pointer"
                      >
                        <RotateCcw className="w-2.5 h-2.5" />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {loading && (
            <div className="flex items-center space-x-2.5 text-xs text-slate-400 p-3 rounded-2xl bg-slate-950/60 max-w-xs border border-slate-850">
              <Bot className="w-4 h-4 text-cyan-400 animate-spin" />
              <span>Analyzing telemetry &amp; generating safe guidance...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts Bar */}
        <div className="p-2.5 bg-slate-950/60 border-t border-slate-800/80 overflow-x-auto flex space-x-2 scrollbar-none">
          {quickPrompts.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              disabled={loading}
              className="text-[11px] whitespace-nowrap px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700/80 transition-all shrink-0 cursor-pointer disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Text Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 bg-slate-950 border-t border-slate-800 flex items-center space-x-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Describe your situation or ask safety guidance..."
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
          />
          <button
            type="submit"
            disabled={loading || !inputText.trim()}
            className="p-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shadow-md shadow-cyan-500/20 disabled:opacity-40 transition-all cursor-pointer"
            title="Send query to Gemini Guardian"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Safety Notice Footer */}
      <div className="text-[11px] text-slate-500 text-center leading-relaxed">
        <strong>Important Safety Notice:</strong> Sentinel AI Guardian provides situational awareness and de-escalation recommendations. It does not automatically dispatch 112 emergency response. In immediate life-threatening emergencies, activate the Emergency SOS button or dial 112 directly.
      </div>
    </div>
  );
};
