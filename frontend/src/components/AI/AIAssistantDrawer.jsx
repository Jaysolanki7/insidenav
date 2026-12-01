import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Bot,
  Send,
  X,
  Sparkles,
  Navigation,
  MessageSquare,
  AlertCircle,
  RefreshCw,
  MapPin,
  HelpCircle,
  Layers,
} from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';
import { sendAIChat, fetchAIStatus } from '../../api/client';
import ModalPortal from '../common/ModalPortal';

export default function AIAssistantDrawer() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    isAiOpen,
    setIsAiOpen,
    setCurrentFloor,
    setSelectedRoom,
    currentFloor,
    startNode,
    navigateTo,
    activeBuilding,
  } = useNavigation();

  const [language, setLanguage] = useState('auto');
  const [aiStatus, setAiStatus] = useState(null);
  const [pendingDestination, setPendingDestination] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Namaste! Main aapka Nav AI Guide hoon. Batayein aapko kahan jaana hai (jaise "Mujhe HOD Civil ke paas jana hai") — main aapse starting point pooch kar map par route dikhaunga.',
      intent: 'general_question',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    async function checkStatus() {
      try {
        const status = await fetchAIStatus();
        if (isMounted) setAiStatus(status);
      } catch {
        if (isMounted) {
          setAiStatus({
            groq_available: false,
            provider_in_use: 'local_engine',
            configured_model: 'qwen/qwen3.8-27b',
          });
        }
      }
    }
    checkStatus();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isAiOpen) {
        setIsAiOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAiOpen, setIsAiOpen]);

  useEffect(() => {
    if (isAiOpen) {
      const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      messagesEndRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  }, [messages, isAiOpen, isLoading]);

  useEffect(() => {
    if (isAiOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isAiOpen]);

  const suggestions =
    language === 'en'
      ? [
          'Take me to HOD Civil',
          'Take me to UG LAB-2',
          'Where is the Principal Cabin?',
          'Locate SBI Bank',
          'Avoid stairs (wheelchair route)',
        ]
      : [
          'Mujhe HOD Civil ke paas jana hai.',
          'Principal Cabin kahan hai?',
          'SBI Bank branch kaha hai?',
          'UG LAB-2 ka rasta batao.',
          'Mujhe Lab 12 jaana hai.',
        ];

  const handleTriggerNavigation = async (target, originTarget = null) => {
    if (!target) return;

    const targetFloor = Number(target.floor ?? 0);
    setCurrentFloor(targetFloor);

    const roomObj = {
      id: target.id,
      room_number: target.code,
      number: target.code,
      name: target.name,
      category: target.category,
      department: target.department,
      floor: targetFloor,
      doorNode: target.node_id || target.doorNode || target.id,
      node_id: target.node_id || target.doorNode || target.id,
      x: target.x,
      y: target.y,
    };

    const startOverride = originTarget
      ? {
          id: originTarget.node_id || originTarget.id,
          name: originTarget.name,
          x: originTarget.x,
          y: originTarget.y,
          floor: Number(originTarget.floor ?? 0),
          roomId: originTarget.id,
          isQR: false,
        }
      : null;

    setSelectedRoom(roomObj);
    await navigateTo(roomObj, null, startOverride);
    setPendingDestination(null);
    setIsAiOpen(false);

    if (location.pathname !== '/map') {
      navigate('/map');
    }
  };

  const handleSend = async (textToSend = input) => {
    const queryText = textToSend.trim();
    if (!queryText || isLoading) return;

    setErrorState(null);
    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await sendAIChat(
        queryText,
        currentFloor,
        language,
        startNode?.id || 'NODE_MAIN_ENTRANCE',
        activeBuilding || 'jit-college-main',
        pendingDestination
      );

      if (response.needs_origin && response.navigation_target) {
        setPendingDestination(response.navigation_target);
      } else if (response.ready_to_navigate || response.intent === 'stop_navigation') {
        setPendingDestination(null);
      }

      const aiMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: response.reply,
        intent: response.intent,
        found: response.found,
        originTarget: response.origin_target,
        targetRoom: response.navigation_target,
        needsOrigin: response.needs_origin,
        readyToNavigate: response.ready_to_navigate,
        multipleMatches: response.multiple_matches,
        requiresClarification: response.requires_clarification,
        clarificationOptions: response.clarification_options,
        provider: response.provider,
        model: response.model,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);

      if (response.ready_to_navigate && response.navigation_target && response.origin_target) {
        setTimeout(() => {
          handleTriggerNavigation(response.navigation_target, response.origin_target);
        }, 450);
      }
    } catch (err) {
      console.warn('Nav AI request notice:', err);
      setErrorState('Could not reach Nav AI backend. Please verify backend is running on port 8000.');
      const fallbackMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text:
          language === 'en'
            ? 'Nav AI backend is temporarily unreachable. You can continue navigating using the search bar or interactive floor map.'
            : 'Nav AI backend se connection nahi ho paya. Aap direct search bar ya map se navigation continue kar sakte hain.',
        isError: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClarificationChoice = (choiceText) => {
    handleSend(choiceText);
  };

  return (
    <ModalPortal>
      {!isAiOpen && (
        <button
          type="button"
          onClick={() => setIsAiOpen(true)}
          aria-label="Open Nav AI Assistant"
          className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-4 py-3 rounded-full shadow-[0_10px_25px_-5px_rgba(16,185,129,0.4)] border border-emerald-400/40 flex items-center gap-2.5 font-bold text-xs sm:text-sm transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer btn-interactive group"
        >
          <div className="relative">
            <Bot className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:rotate-12" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-300 rounded-full animate-ping" />
          </div>
          <span>Nav AI</span>
          <span className="hidden md:inline-block text-[10px] bg-emerald-950/60 text-emerald-200 border border-emerald-400/30 px-1.5 py-0.5 rounded-full font-mono">
            {aiStatus?.provider_in_use === 'groq' ? 'Groq' : 'Local'}
          </span>
        </button>
      )}

      {isAiOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs sm:hidden"
            onClick={() => setIsAiOpen(false)}
            aria-hidden="true"
          />

          <aside
            aria-label="Nav AI Assistant Panel"
            className="fixed bottom-0 right-0 sm:top-0 z-50 w-full sm:w-[420px] h-[85vh] sm:h-screen bg-slate-900 border-t sm:border-t-0 sm:border-l border-emerald-500/30 rounded-t-3xl sm:rounded-none shadow-2xl flex flex-col overflow-hidden drawer-enter"
          >
            <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-slate-950">
              <div className="w-12 h-1.5 bg-slate-700 rounded-full" />
            </div>

            <div className="p-3.5 sm:p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-tr from-emerald-600 to-teal-500 text-white rounded-xl shadow-md">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-extrabold text-white text-sm tracking-tight">Nav AI</h3>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.2 rounded-full font-semibold flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                      <span>
                        {aiStatus?.provider_in_use === 'groq' ? 'Groq LLM' : 'Local AI'}
                      </span>
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1">
                    <span>Ground-Truth Navigation</span>
                    <span>•</span>
                    <span className="text-emerald-400/90 font-medium">
                      {pendingDestination ? `To: ${pendingDestination.name}` : 'Verified Records'}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="bg-slate-900 border border-slate-700/80 rounded-lg p-0.5 flex items-center text-[11px]">
                  <button
                    type="button"
                    onClick={() => setLanguage('auto')}
                    className={`px-2 py-0.5 rounded-md font-medium transition-all ${
                      language === 'auto' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title="Auto-detect language"
                  >
                    Auto
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`px-2 py-0.5 rounded-md font-medium transition-all ${
                      language === 'en' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title="English responses"
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('hi')}
                    className={`px-2 py-0.5 rounded-md font-medium transition-all ${
                      language === 'hi' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title="Hindi and Hinglish responses"
                  >
                    हिं
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAiOpen(false)}
                  aria-label="Close Nav AI assistant"
                  className="text-slate-400 hover:text-white p-1 rounded-lg btn-interactive cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {errorState && (
              <div className="px-4 py-2 bg-rose-950/60 border-b border-rose-800/60 text-xs text-rose-300 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="truncate">{errorState}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSend(messages[messages.length - 1]?.text || 'help')}
                  className="shrink-0 text-[11px] underline font-bold hover:text-white flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            <div className="flex-1 p-3.5 sm:p-4 overflow-y-auto space-y-3.5 bg-slate-900/60">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col panel-enter-up ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl p-3.5 text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-br-none shadow-md shadow-emerald-950/40 font-medium'
                        : msg.isError
                        ? 'bg-rose-950/40 text-rose-200 border border-rose-800/80 rounded-bl-none'
                        : 'bg-slate-800/90 text-slate-100 border border-slate-700/80 rounded-bl-none shadow-md'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {msg.targetRoom && (
                      <div className="mt-2.5 pt-2 border-t border-slate-700/60 space-y-2">
                        <div className="bg-slate-900/80 border border-emerald-500/30 rounded-xl p-2.5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
                              <MapPin className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="font-bold text-white text-xs">{msg.targetRoom.name}</h4>
                              <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                                <span className="text-emerald-400 font-semibold">Room {msg.targetRoom.code}</span>
                                <span>•</span>
                                <span>
                                  {msg.targetRoom.floor === 0
                                    ? 'Ground Floor'
                                    : `${msg.targetRoom.floor}st Floor`}
                                </span>
                              </p>
                            </div>
                          </div>
                          <span className="text-[10px] bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono uppercase">
                            {msg.targetRoom.category}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleTriggerNavigation(msg.targetRoom, msg.originTarget)}
                          className="w-full text-xs bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 shadow-md shadow-emerald-950/50 cursor-pointer btn-interactive"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          <span>
                            {msg.originTarget
                              ? `Show Route from ${msg.originTarget.name}`
                              : `Start Navigation from ${startNode?.name || 'Main Entrance'}`}
                          </span>
                        </button>
                      </div>
                    )}

                    {(msg.needsOrigin || msg.requiresClarification) && msg.clarificationOptions && (
                      <div className="mt-2.5 pt-2 border-t border-slate-700/60 space-y-1.5">
                        <p className="text-[11px] font-semibold text-emerald-300">
                          {msg.needsOrigin ? 'Select where you are standing (or type any room):' : 'Choose destination:'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.clarificationOptions.map((opt, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => handleClarificationChoice(opt)}
                              className="text-left text-xs bg-slate-900/90 hover:bg-emerald-950/80 text-slate-200 hover:text-emerald-300 border border-slate-700 hover:border-emerald-500/40 px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <Layers className="w-3 h-3 text-emerald-400 shrink-0" />
                              <span>{opt}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-emerald-400 bg-slate-800/80 p-3 rounded-2xl border border-slate-700/60 w-fit animate-pulse panel-enter-up">
                  <Bot className="w-4 h-4 animate-spin text-emerald-400" />
                  <span>Nav AI interpreting query &amp; verifying records...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="px-3 py-2 bg-slate-950/90 border-t border-slate-800/80">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
                <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
                  <HelpCircle className="w-3 h-3" />
                  <span>Try:</span>
                </span>
                {suggestions.map((promptText, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(promptText)}
                    className="shrink-0 text-[11px] bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 px-2.5 py-1 rounded-full transition-all flex items-center gap-1.5 cursor-pointer btn-interactive"
                  >
                    <MessageSquare className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                    <span>"{promptText}"</span>
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                placeholder={
                  pendingDestination
                    ? `Where are you standing? (for ${pendingDestination.name})...`
                    : language === 'en'
                    ? 'Ask Nav AI (e.g., Take me to HOD Civil)...'
                    : 'Nav AI se puchein (jaise: Mujhe HOD Civil jana hai)...'
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-all font-medium"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send query"
                className="p-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-xl transition-all shadow-md shadow-emerald-950/50 btn-interactive cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </aside>
        </>
      )}
    </ModalPortal>
  );
}
