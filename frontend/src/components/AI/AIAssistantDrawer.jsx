import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, Sparkles, Navigation, User, MessageSquare } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';
import { sendAIChat, getRoute } from '../../api/client';

export default function AIAssistantDrawer() {
  const {
    isAiOpen,
    setIsAiOpen,
    setCurrentFloor,
    setSelectedRoom,
    setDestinationNode,
    setActiveRoute,
    currentFloor,
    startNode,
    navigateTo,
  } = useNavigation();

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Namaste! Main aapka InsideNav AI Guide hoon. Real-time building data se kisi bhi room, lab, HOD office ya facility ke baare mein puchein.',
      suggestedQuestions: [
        'Mujhe UG LAB-2 jana hai.',
        'Principal Cabin kaha hai?',
        'SBI Bank branch kaha hai?',
        'Where is the Audi. Hall (Auditorium)?',
        'Main Office (Admin) kaha milega?',
      ],
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    messagesEndRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [messages]);

  if (!isAiOpen) return null;

  const handleSend = async (textToSend = input) => {
    const queryText = textToSend.trim();
    if (!queryText || isLoading) return;

    const userMsg = { id: Date.now().toString(), sender: 'user', text: queryText };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Call FastAPI Gemini AI assistant endpoint
      const response = await sendAIChat(queryText, currentFloor);
      const aiMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: response.reply,
        targetRoom: response.navigation_target,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.warn('Backend AI API notice:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: "InsideNav assistant query process kar raha hai. Check rooms list or search bar for instant navigation.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTriggerNavigation = async (target) => {
    if (!target) return;

    // 1. Switch to target floor
    setCurrentFloor(target.floor);

    const roomObj = {
      id: target.id,
      room_number: target.code,
      name: target.name,
      category: target.category,
      department: target.department,
      floor: target.floor,
      x: target.x,
      y: target.y,
      node: { x: target.x, y: target.y, floor: target.floor, id: target.id },
    };

    setSelectedRoom(roomObj);
    navigateTo(roomObj);

    // 3. Close AI drawer to focus on navigation map
    setIsAiOpen(false);
  };

  return (
    <div className="fixed bottom-0 right-0 sm:right-6 z-50 w-full sm:w-96 h-[85vh] sm:h-[620px] bg-slate-900 border border-indigo-500/30 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden drawer-enter">
      {/* Header */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white rounded-2xl shadow-md">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-white text-sm flex items-center gap-1.5">
              <span>InsideNav AI Assistant</span>
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            </h3>
            <p className="text-xs text-slate-400">Google Gemini API • English / Hindi / Hinglish</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsAiOpen(false)}
          aria-label="Close AI assistant"
          className="text-slate-400 hover:text-white p-1 rounded-lg btn-interactive cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-900/60">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col panel-enter-up ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl p-3 text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-none shadow-md shadow-indigo-950/50 font-medium'
                  : 'bg-slate-800 text-slate-100 border border-slate-700/80 rounded-bl-none shadow-md'
              }`}
            >
              <p>{msg.text}</p>

              {/* Action Button if target room identified */}
              {msg.targetRoom && (
                <button
                  onClick={() => handleTriggerNavigation(msg.targetRoom)}
                  className="mt-2 text-xs bg-indigo-500/20 hover:bg-indigo-500/30 text-cyan-300 border border-cyan-400/40 px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all duration-200 font-bold shadow-md btn-interactive"
                >
                  <Navigation className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Show {msg.targetRoom.name} on map</span>
                </button>
              )}
            </div>

            {/* Quick Prompt Chips for welcome message */}
            {msg.suggestedQuestions && (
              <div className="mt-2 flex flex-col gap-1.5 w-full pt-1">
                {msg.suggestedQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(q)}
                    className="text-left text-xs bg-slate-850 hover:bg-slate-800 text-slate-300 border border-slate-700/80 px-3.5 py-2 rounded-xl transition-all duration-200 flex items-center gap-2 font-medium group btn-interactive"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-indigo-400 group-hover:text-cyan-300 shrink-0 transition-colors duration-200" />
                    <span>"{q}"</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-indigo-400 bg-slate-800/80 p-3 rounded-2xl border border-slate-700/60 w-fit animate-pulse">
            <Bot className="w-4 h-4 animate-bounce text-cyan-400" />
            <span>Consulting Google Gemini & Building Database...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2"
      >
        <input
          type="text"
          placeholder="Ask AI guide (e.g. AI lab kaha hai?)..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all duration-200 font-medium input-focus-expand"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl transition-all duration-200 shadow-md shadow-indigo-950/50 btn-interactive cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
