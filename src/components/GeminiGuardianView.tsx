import React, { useState, useRef, useEffect } from 'react';
import { Send, Phone, AlertTriangle, Info, Bot } from 'lucide-react';
import { api } from '../services/api';
import { GeminiChatMessage, RiskLevel } from '../types/sentinel';

interface GeminiGuardianViewProps {
  currentRiskLevel: RiskLevel;
  userLocationName?: string;
  onTriggerSos: () => void;
}

const DANGER_PATTERN =
  /\b(follow|following|danger|help|attack|scared|unsafe|detour|chase|chasing|threat|emergency|hurt|stalk|grab)\b/i;

export const GeminiGuardianView: React.FC<GeminiGuardianViewProps> = ({
  currentRiskLevel,
  userLocationName = 'Bengaluru Urban Corridor',
  onTriggerSos,
}) => {
  const [messages, setMessages] = useState<
    Array<GeminiChatMessage & { showDangerActions?: boolean }>
  >([
    {
      id: 'welcome-01',
      role: 'model',
      text: "I'm here to help you stay calm and find safer options nearby. Tell me what's happening, or tap a situation below.",
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const quickPrompts = [
    'Someone is following me',
    'My driver took an unfamiliar detour',
    'I am waiting alone at an unlit stop',
    'Help me find a safe place nearby',
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || loading) return;

    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user' as const,
      text,
      timestamp: nowTime,
    };

    const suggestsDanger = DANGER_PATTERN.test(text);

    // Local rules: if immediate danger is detected, show SOS actions BEFORE Gemini replies
    const immediateLocalActions = suggestsDanger
      ? [
          {
            id: `local-${Date.now()}`,
            role: 'model' as const,
            text: 'If you feel in immediate danger right now, move toward an open, well-lit public place and use the quick actions below.',
            timestamp: nowTime,
            showDangerActions: true,
          },
        ]
      : [];

    setMessages((prev) => [...prev, userMsg, ...immediateLocalActions]);
    if (!textToSend) setInputText('');
    setLoading(true);

    try {
      const response = await api.askGeminiGuardian(
        text,
        userLocationName,
        currentRiskLevel
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: 'model',
          text: response.reply,
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          showDangerActions: suggestsDanger,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `fallback-${Date.now()}`,
          role: 'model',
          text: '1. Move toward the nearest open, well-lit shop, metro entrance, or staffed booth.\n2. Keep your phone in hand.\n3. Call 112 or tap SOS if you need immediate help.',
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          showDangerActions: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[calc(100vh-12rem)] lg:h-[calc(100vh-5rem)] min-h-[460px] bg-surface border border-border rounded-[16px] overflow-hidden">
      {/* Slim Pinned Bar with SOS and Call 112 */}
      <div className="px-4 py-2.5 bg-raised border-b border-border flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Bot className="w-5 h-5 text-accent shrink-0" />
          <span className="text-[15px] font-bold text-ink truncate">
            AI Guardian
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="tel:112"
            className="min-h-[36px] px-3 rounded-[10px] bg-surface border border-border text-ink text-[13px] font-semibold flex items-center gap-1.5"
          >
            <Phone className="w-3.5 h-3.5 text-accent" />
            <span>Call 112</span>
          </a>
          <button
            type="button"
            onClick={onTriggerSos}
            className="min-h-[36px] px-3 rounded-[10px] bg-sos text-white text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>SOS</span>
          </button>
        </div>
      </div>

      {/* Clear Disclaimer Note */}
      <div className="px-4 py-2 bg-bg border-b border-border text-[12px] text-ink-3 flex items-center gap-2 shrink-0">
        <Info className="w-3.5 h-3.5 shrink-0" />
        <span>Guardian gives safety advice only and does not contact anyone.</span>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-[16px] px-4 py-3 text-[15px] leading-[22px] whitespace-pre-wrap ${
                  isUser
                    ? 'bg-accent text-white'
                    : 'bg-raised border border-border text-ink'
                }`}
              >
                {msg.text}

                {msg.showDangerActions && !isUser && (
                  <div className="mt-3 pt-2.5 border-t border-border flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onTriggerSos}
                      className="min-h-[38px] px-3 rounded-[10px] bg-sos text-white text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Send SOS</span>
                    </button>
                    <a
                      href="tel:112"
                      className="min-h-[38px] px-3 rounded-[10px] bg-surface border border-border text-ink text-[13px] font-semibold flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-accent" />
                      <span>Call 112</span>
                    </a>
                  </div>
                )}
              </div>
              <span className="text-[11px] text-ink-3 mt-1 px-1">
                {msg.timestamp}
              </span>
            </div>
          );
        })}

        {loading && (
          <div className="text-[13px] text-ink-3 px-2">Guardian is replying…</div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 4 Situation Quick Prompts */}
      <div className="px-3 py-2 border-t border-border bg-bg flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0">
        {quickPrompts.map((p) => (
          <button
            key={p}
            type="button"
            disabled={loading}
            onClick={() => handleSendMessage(p)}
            className="min-h-[36px] px-3 rounded-[12px] bg-surface border border-border text-[13px] font-medium text-ink-2 hover:text-ink whitespace-nowrap shrink-0 cursor-pointer"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 bg-raised border-t border-border flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Describe what’s happening…"
          className="flex-1 min-h-[48px] px-3.5 bg-bg border border-border rounded-[12px] text-[15px] text-ink placeholder:text-ink-3 focus:outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={loading || !inputText.trim()}
          aria-label="Send message"
          className="min-w-[48px] min-h-[48px] rounded-[12px] bg-accent text-white flex items-center justify-center disabled:opacity-45 cursor-pointer"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};
