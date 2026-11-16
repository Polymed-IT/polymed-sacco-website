import React, { useState, useEffect, useRef } from 'react';
import { X, Send } from 'lucide-react';

interface AIChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenApplyLoan: () => void;
  onOpenBecomeMember: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  options?: { label: string; action: string }[];
}

const WELCOME_MESSAGE_ID = 'welcome-initial';
const DEMO_TYPING_DURATION_MS = 2000;

const INITIAL_WELCOME_OPTIONS = [
  { label: 'How do I become a member?', action: 'member_req' },
  { label: 'What are the loan interest rates?', action: 'loan_rates' },
];

const formatMessageTimestamp = (date: Date = new Date()): string => {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Africa/Blantyre',
  }).format(date);
};

export const AIChatDrawer: React.FC<AIChatDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const sessionIdRef = useRef(0);
  const messageSeqRef = useRef(0);
  const hasWelcomedRef = useRef(false);
  const welcomeStartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const welcomeFinishTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const clearAllTimers = () => {
    if (welcomeStartTimerRef.current) {
      clearTimeout(welcomeStartTimerRef.current);
      welcomeStartTimerRef.current = null;
    }
    if (welcomeFinishTimerRef.current) {
      clearTimeout(welcomeFinishTimerRef.current);
      welcomeFinishTimerRef.current = null;
    }
    if (replyTimerRef.current) {
      clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
  };

  // Start a fresh session on every open and clear the visible session on every close
  useEffect(() => {
    if (!isOpen) {
      sessionIdRef.current += 1;
      clearAllTimers();
      hasWelcomedRef.current = false;
      setIsTyping(false);
      setInputVal('');
      setMessages([]);
      return;
    }

    sessionIdRef.current += 1;
    const activeSessionId = sessionIdRef.current;

    clearAllTimers();
    hasWelcomedRef.current = false;
    setMessages([]);
    setInputVal('');

    // Step 1 & 2: Open fresh session showing "Active now" with no messages yet
    setIsTyping(false);

    // Step 3 & 4: Transition to "Typing..." in header and animated typing indicator in chat
    welcomeStartTimerRef.current = setTimeout(() => {
      if (sessionIdRef.current !== activeSessionId) return;
      setIsTyping(true);

      // Step 5, 6 & 7: Restore "Active now" and deliver welcome message with a fresh timestamp
      welcomeFinishTimerRef.current = setTimeout(() => {
        if (sessionIdRef.current !== activeSessionId || hasWelcomedRef.current) {
          return;
        }
        hasWelcomedRef.current = true;
        setIsTyping(false);
        const welcomeId = `${WELCOME_MESSAGE_ID}-${activeSessionId}`;
        setMessages((prev) => {
          if (prev.some((m) => m.id === welcomeId)) {
            return prev;
          }
          return [
            ...prev,
            {
              id: welcomeId,
              sender: 'bot',
              text: 'Welcome to Polymed SACCO Digital Assistant. How can I assist you?',
              timestamp: formatMessageTimestamp(),
              options: INITIAL_WELCOME_OPTIONS,
            },
          ];
        });
      }, 1400);
    }, 250);

    return () => {
      clearAllTimers();
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  if (!isOpen) return null;

  // Isolated Demo Mode typing sequence: shows "Typing..." briefly, then returns to "Active now" with no reply.
  // Replace or extend this helper when connecting the live chatbot backend later.
  const triggerDemoTypingSequence = (activeSessionId: number) => {
    if (replyTimerRef.current) {
      clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }

    setIsTyping(true);

    replyTimerRef.current = setTimeout(() => {
      if (sessionIdRef.current !== activeSessionId) return;
      setIsTyping(false);
      replyTimerRef.current = null;
    }, DEMO_TYPING_DURATION_MS);
  };

  const receiveVisitorMessage = (text: string) => {
    const trimmedText = text.trim();
    if (!trimmedText) return;

    const activeSessionId = sessionIdRef.current;
    messageSeqRef.current += 1;

    const userMsg: ChatMessage = {
      id: `user-${activeSessionId}-${Date.now()}-${messageSeqRef.current}`,
      sender: 'user',
      text: trimmedText,
      timestamp: formatMessageTimestamp(),
    };

    setMessages((prev) => [...prev, userMsg]);
    triggerDemoTypingSequence(activeSessionId);
  };

  const handleOptionClick = (_action: string, label: string) => {
    receiveVisitorMessage(label);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const userText = inputVal;
    setInputVal('');
    receiveVisitorMessage(userText);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        {/* Approved Sky-Blue Header with Prominent Official Logo */}
        <div className="bg-[#00AEEF] text-white px-4 py-4 sm:px-5 flex items-center justify-between border-b border-[#0099d6] shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src="/chatbot%20logo.webp"
              alt="Polymed SACCO Logo"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-contain bg-white shrink-0 shadow-sm"
            />
            <div aria-hidden="true" className="h-10 w-[1.5px] bg-white/85 rounded-full shrink-0" />
            <div className="min-w-0 flex flex-col justify-center">
              <h3 className="font-bold text-[15px] sm:text-base text-white font-heading leading-tight truncate">
                Polymed SACCO Digital Assistant
              </h3>
              <div className="mt-1 flex items-center text-xs font-medium text-white/95 leading-none">
                {isTyping ? (
                  <span className="inline-flex items-center gap-1.5" aria-live="polite">
                    <span>Typing...</span>
                    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-bounce" />
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5" aria-live="polite">
                    <span className="w-2 h-2 rounded-full bg-[#22C55E] ring-2 ring-white/40 shrink-0" />
                    <span>Active now</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="p-1.5 rounded-full hover:bg-white/15 text-white transition-colors shrink-0 ml-2 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
          {messages.map((msg) => (
            <div key={msg.id} className="flex flex-col">
              {msg.sender === 'bot' ? (
                <>
                  <div className="flex items-end gap-2.5 justify-start">
                    <div className="w-8 h-8 rounded-full bg-white border border-[#00AEEF]/30 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                      <img
                        src="/chatbot%20logo.webp"
                        alt="Polymed SACCO"
                        className="w-full h-full object-contain rounded-full"
                      />
                    </div>
                    <div className="max-w-[82%] rounded-2xl rounded-bl-sm px-4 py-3 text-sm whitespace-pre-line leading-relaxed bg-[#00AEEF] text-white shadow-xs">
                      {msg.text}
                    </div>
                  </div>
                  <span className="mt-1 pl-[42px] text-[11px] text-slate-500 leading-none select-none">
                    {msg.timestamp}
                  </span>

                  {msg.options && msg.options.length > 0 && (
                    <div className="mt-2 pl-10 flex flex-wrap gap-1.5 max-w-[92%]">
                      {msg.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleOptionClick(opt.action, opt.label)}
                          className="text-xs bg-white text-[#00AEEF] border border-[#00AEEF]/30 hover:bg-[#E8F7FF] px-3 py-1.5 rounded-full font-semibold transition-all shadow-xs cursor-pointer text-left"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-end">
                  <div className="max-w-[82%] rounded-2xl rounded-br-sm px-4 py-3 text-sm whitespace-pre-line leading-relaxed bg-white text-slate-800 border border-slate-200/80 shadow-xs">
                    {msg.text}
                  </div>
                  <span className="mt-1 px-1 text-[11px] text-slate-500 leading-none select-none">
                    {msg.timestamp}
                  </span>
                </div>
              )}
            </div>
          ))}
          {isTyping && (
            <div className="flex items-end gap-2.5 justify-start">
              <div className="w-8 h-8 rounded-full bg-white border border-[#00AEEF]/30 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                <img
                  src="/chatbot%20logo.webp"
                  alt="Polymed SACCO"
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <div
                aria-label="Typing"
                className="rounded-2xl rounded-bl-sm px-4 py-3 text-sm leading-relaxed bg-[#00AEEF] text-white shadow-xs inline-flex items-center gap-1"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-bounce" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Fixed Bottom Input Area */}
        <form
          onSubmit={handleSubmit}
          className="p-4 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Message..."
            className="flex-1 bg-slate-100 rounded-full px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00AEEF] focus:bg-white transition-all"
          />
          <button
            type="submit"
            className="w-10 h-10 rounded-full bg-[#00AEEF] text-white hover:bg-[#009cd7] transition-colors shadow-sm flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
