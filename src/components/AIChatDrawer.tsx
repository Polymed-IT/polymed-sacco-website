import React, { useState } from 'react';
import { X, Send, Bot, User, Sparkles, HelpCircle, Phone, MapPin, Building2 } from 'lucide-react';
import { PolymedLogo } from './PolymedLogo';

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

export const AIChatDrawer: React.FC<AIChatDrawerProps> = ({
  isOpen,
  onClose,
  onOpenApplyLoan,
  onOpenBecomeMember,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'bot',
      text: 'Zikomo! Welcome to Polymed SACCO Financial Assistant. How can I assist you with your savings or loan application today?',
      timestamp: 'Just now',
      options: [
        { label: 'How do I become a member?', action: 'member_req' },
        { label: 'What are the loan interest rates?', action: 'loan_rates' },
        { label: 'Calculate loan repayment', action: 'calc_loan' },
        { label: 'Where are your branches located?', action: 'branches' },
      ],
    },
  ]);
  const [inputVal, setInputVal] = useState('');

  if (!isOpen) return null;

  const handleOptionClick = (action: string, label: string) => {
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: label,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    let botResponseText = '';
    let options: { label: string; action: string }[] | undefined = undefined;

    switch (action) {
      case 'member_req':
        botResponseText =
          'To join Polymed SACCO, you need:\n1. A valid Malawi National ID / Passport\n2. Proof of employment or business registration\n3. Proof of residence\n4. Minimum share capital subscription.\n\nWould you like to fill out the online member registration form right now?';
        options = [
          { label: 'Open Member Application Form', action: 'trigger_member_form' },
          { label: 'Ask about monthly deposits', action: 'deposits' },
        ];
        break;
      case 'loan_rates':
        botResponseText =
          'Polymed SACCO offers highly competitive interest rates:\n• Emergency Loans: Quick processing within 24 hours\n• Development Loans: Up to 3x your share capital\n• Salary Advance: Instant relief for civil servants & private sector workers\n• Education Loans: Low interest rate for school fees.\n\nRepayments are conveniently deducted via salary or bank order.';
        options = [
          { label: 'Open Loan Repayment Calculator', action: 'trigger_loan_form' },
          { label: 'How much can I borrow?', action: 'borrow_limit' },
        ];
        break;
      case 'calc_loan':
        botResponseText =
          'I can launch the interactive Malawi Kwacha (MWK) Loan Calculator for you to simulate monthly installments and total interest!';
        options = [
          { label: 'Launch MWK Loan Calculator', action: 'trigger_loan_form' },
        ];
        break;
      case 'branches':
        botResponseText =
          'Polymed SACCO Head Office is located in Blantyre, Malawi. We also serve members through regional desks in Lilongwe, Mzuzu, and digital banking channels nationwide!\n\nPhone: +265 1 123 456\nEmail: info@polymedsacco.com';
        options = [
          { label: 'Speak to WhatsApp Support', action: 'whatsapp' },
        ];
        break;
      case 'trigger_member_form':
        onOpenBecomeMember();
        onClose();
        return;
      case 'trigger_loan_form':
        onOpenApplyLoan();
        onClose();
        return;
      case 'whatsapp':
        window.open('https://wa.me/2651123456', '_blank');
        onClose();
        return;
      default:
        botResponseText = 'Thank you for contacting Polymed SACCO! Our dedicated team in Blantyre is ready to guide you.';
    }

    setMessages((prev) => [
      ...prev,
      userMsg,
      {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: botResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        options,
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const userText = inputVal;
    setInputVal('');

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      let replyText = 'Thank you for your question regarding Polymed SACCO services.';
      const lower = userText.toLowerCase();

      if (lower.includes('loan') || lower.includes('borrow')) {
        replyText = 'Polymed SACCO provides affordable development and emergency loans. Members can borrow up to 3 times their total share savings with flexible repayment terms.';
      } else if (lower.includes('join') || lower.includes('member') || lower.includes('register')) {
        replyText = 'Membership is open to civil servants, private sector workers, business owners, and community groups. Registration takes less than 5 minutes online!';
      } else if (lower.includes('dividend') || lower.includes('share') || lower.includes('interest')) {
        replyText = 'Our share capital yields attractive annual dividend returns paid after our Annual General Meeting (AGM).';
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: 'bot',
          text: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          options: [
            { label: 'Apply for a Loan', action: 'trigger_loan_form' },
            { label: 'Become a Member', action: 'trigger_member_form' },
          ],
        },
      ]);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className="bg-[#03152d] text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#00AEEF]/20 text-[#00AEEF] border border-[#00AEEF]/40 flex items-center justify-center">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base font-heading flex items-center gap-1.5">
                Polymed AI Assistant <Sparkles className="w-3.5 h-3.5 text-[#00AEEF]" />
              </h3>
              <p className="text-xs text-slate-400">Official SACCO Guide • Blantyre, MW</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1 text-[10px] text-slate-400 font-medium">
                {msg.sender === 'bot' ? (
                  <>
                    <Bot className="w-3 h-3 text-[#00AEEF]" />
                    <span>Polymed AI</span>
                  </>
                ) : (
                  <>
                    <span>You</span>
                    <User className="w-3 h-3 text-slate-500" />
                  </>
                )}
                <span>• {msg.timestamp}</span>
              </div>

              <div
                className={`max-w-[85%] rounded-2xl p-4 text-sm whitespace-pre-line leading-relaxed shadow-xs ${
                  msg.sender === 'user'
                    ? 'bg-[#00AEEF] text-white rounded-tr-none'
                    : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
                }`}
              >
                {msg.text}
              </div>

              {/* Action Buttons Options */}
              {msg.options && msg.options.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5 max-w-[90%]">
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
            </div>
          ))}
        </div>

        {/* Input Footer */}
        <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-slate-200 flex items-center gap-2">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Type your SACCO question..."
            className="flex-1 bg-slate-100 rounded-full px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00AEEF] focus:bg-white transition-all"
          />
          <button
            type="submit"
            className="p-2.5 rounded-full bg-[#00AEEF] text-white hover:bg-[#009cd7] transition-colors shadow-md flex-shrink-0"
            aria-label="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
