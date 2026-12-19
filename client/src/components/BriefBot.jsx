import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import {
  Bot,
  Check,
  Copy,
  MessageCircle,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useBriefs } from '../context/BriefContext';
import { sendChatMessageApi } from '../services/apiClient';
import './BriefBot.css';

const QUICK_CHIPS = [
  'Explain this brief',
  "What's still missing?",
  'Suggest options for this question',
  'Help me word a question for my client',
];

const MAX_MESSAGE_LEN = 1500;
const CHAT_STORAGE_PREFIX = 'briefready_chat_';

function getStorageKey(briefId) {
  return `${CHAT_STORAGE_PREFIX}${briefId || 'general'}`;
}

function loadMessages(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveMessages(storageKey, messages) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(messages));
  } catch {
    // Ignore storage quota issues
  }
}

function resolveCurrentStep(pathname) {
  if (pathname.includes('/analyze')) return 'analyze';
  if (pathname.includes('/clarify')) return 'clarify';
  if (pathname.includes('/checklist')) return 'checklist';
  if (pathname.includes('/export')) return 'export';
  if (pathname.includes('/new')) return 'input';
  if (pathname.includes('/briefs')) return 'briefs';
  if (pathname.includes('/history')) return 'history';
  if (pathname.includes('/settings')) return 'settings';
  return 'dashboard';
}

function buildBriefContextPayload(brief) {
  if (!brief) return null;
  const analysis = brief.analysis || {};
  const pendingQuestions = (analysis.clarificationQuestions || [])
    .filter((q) => q.status !== 'answered')
    .map((q) => ({
      id: q.id,
      text: q.text,
      options: q.options || [],
    }));

  return {
    id: brief.id,
    title: brief.title,
    rawText: brief.rawText,
    completenessPercentage: analysis.completeness?.percentage ?? 0,
    confirmed: (analysis.confirmed || []).map((c) => ({
      id: c.id,
      title: c.title,
      description: c.description || '',
    })),
    unclear: (analysis.unclear || []).map((u) => ({
      id: u.id,
      title: u.title,
      reason: u.reason || '',
    })),
    missing: (analysis.missing || []).map((m) => ({
      id: m.id,
      title: m.title,
      why: m.why || '',
    })),
    pendingQuestions,
  };
}

export function BriefBot() {
  const { id: routeBriefId } = useParams();
  const location = useLocation();
  const { getBriefById, saveQuestionAnswer } = useBriefs();

  const activeBrief = routeBriefId ? getBriefById(routeBriefId) : null;
  const currentStep = resolveCurrentStep(location.pathname);
  const storageKey = getStorageKey(activeBrief?.id || routeBriefId);

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => loadMessages(storageKey));
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setMessages(loadMessages(storageKey));
    setInput('');
  }, [storageKey]);

  useEffect(() => {
    saveMessages(storageKey, messages);
  }, [storageKey, messages]);

  useEffect(() => {
    if (!open) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const questionMap = useMemo(() => {
    const map = new Map();
    for (const q of activeBrief?.analysis?.clarificationQuestions || []) {
      map.set(q.id, q);
    }
    return map;
  }, [activeBrief]);

  const handleClearChat = () => {
    setMessages([]);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
    toast('Chat history cleared');
  };

  const handleCopy = async (msgId, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsgId(msgId);
      toast.success('Copied message');
      setTimeout(() => {
        setCopiedMsgId((prev) => (prev === msgId ? null : prev));
      }, 1800);
    } catch {
      toast.error('Clipboard permission denied in this browser');
    }
  };

  const handleApplySuggestion = async (msgId, suggestionIndex, suggestion) => {
    if (!activeBrief) return;
    await saveQuestionAnswer(activeBrief.id, suggestion.questionId, suggestion.option, 'answered');
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId || !Array.isArray(m.suggestions)) return m;
        return {
          ...m,
          suggestions: m.suggestions.map((s, idx) =>
            idx === suggestionIndex ? { ...s, applied: true } : s
          ),
        };
      })
    );
    toast.success('Suggestion applied — brief updated');
  };

  const sendMessage = async (rawMessage) => {
    const trimmed = rawMessage.trim();
    if (!trimmed || isSending) return;
    if (trimmed.length > MAX_MESSAGE_LEN) {
      toast.error(`Message cannot exceed ${MAX_MESSAGE_LEN} characters.`);
      return;
    }

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const historyPayload = messages
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    try {
      const response = await sendChatMessageApi({
        message: trimmed,
        briefContext: buildBriefContextPayload(activeBrief),
        history: historyPayload,
        currentStep,
      });

      const assistantMsg = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        suggestions: Array.isArray(response.suggestions)
          ? response.suggestions.map((s) => ({ ...s, applied: false }))
          : [],
        isDemo: Boolean(response.meta?.isDemo),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const errorText = err.response
        ? err.response.data?.error?.message || 'Could not reach BriefBot. Please try again.'
        : 'Demo chatbot – no AI key configured (backend API is offline). Start the server to chat with BriefBot.';

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          role: 'assistant',
          content: errorText,
          suggestions: [],
          isError: Boolean(err.response),
          isDemo: !err.response,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          className="briefbot-fab"
          onClick={() => setOpen(true)}
          aria-label="Open BriefBot assistant"
          aria-expanded={open}
          title="Ask BriefBot"
        >
          <MessageCircle size={24} aria-hidden="true" />
        </button>
      )}

      {open && (
        <section
          className="briefbot-panel card"
          role="dialog"
          aria-modal="false"
          aria-label="BriefBot AI Assistant"
        >
          <header className="briefbot-header">
            <div className="briefbot-header__title-wrap">
              <div className="briefbot-header__avatar" aria-hidden="true">
                <Bot size={18} />
              </div>
              <div>
                <h2 className="briefbot-header__title">BriefBot</h2>
                <p className="briefbot-header__sub">
                  {activeBrief ? activeBrief.title : 'Workspace helper'}
                </p>
              </div>
            </div>

            <div className="briefbot-header__actions">
              <button
                type="button"
                className="briefbot-icon-btn"
                onClick={handleClearChat}
                disabled={messages.length === 0 || isSending}
                aria-label="Clear chat"
                title="Clear chat"
              >
                <Trash2 size={16} aria-hidden="true" />
                <span className="briefbot-clear-label">Clear chat</span>
              </button>

              <button
                type="button"
                className="briefbot-icon-btn"
                onClick={() => setOpen(false)}
                aria-label="Close BriefBot"
                title="Close"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="briefbot-messages" role="log" aria-live="polite">
            {messages.length === 0 ? (
              <div className="briefbot-empty">
                <Sparkles size={22} className="briefbot-empty__icon" aria-hidden="true" />
                <h3>Ask BriefBot about your brief</h3>
                <p>
                  I explain requirements, spot what’s still missing, draft client questions, and
                  propose options—nothing changes until you click <strong>Apply</strong>.
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`briefbot-msg ${
                    msg.role === 'user' ? 'briefbot-msg--user' : 'briefbot-msg--bot'
                  }`}
                >
                  <div className="briefbot-bubble">
                    {msg.isDemo && (
                      <div className="briefbot-demo-tag">Demo chatbot – no AI key configured</div>
                    )}
                    <p className="briefbot-bubble__text">{msg.content}</p>

                    {msg.role === 'assistant' && (
                      <div className="briefbot-bubble__footer">
                        <button
                          type="button"
                          className="briefbot-copy-btn"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          aria-label="Copy message"
                        >
                          {copiedMsgId === msg.id ? (
                            <>
                              <Check size={13} aria-hidden="true" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy size={13} aria-hidden="true" /> Copy
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {Array.isArray(msg.suggestions) && msg.suggestions.length > 0 && (
                    <div className="briefbot-suggestions">
                      {msg.suggestions.map((sug, idx) => {
                        const question = questionMap.get(sug.questionId);
                        const isAlreadySame =
                          question?.status === 'answered' && question?.answer === sug.option;
                        const isApplied = Boolean(sug.applied || isAlreadySame);

                        return (
                          <div key={`${sug.questionId}-${idx}`} className="briefbot-sug-card">
                            <span className="briefbot-sug-card__badge">
                              AI suggestion – needs your approval
                            </span>
                            {question && (
                              <p className="briefbot-sug-card__q">{question.text}</p>
                            )}
                            <div className="briefbot-sug-card__row">
                              <span className="briefbot-sug-card__opt">{sug.option}</span>
                              {activeBrief && question && (
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  disabled={isApplied}
                                  onClick={() => handleApplySuggestion(msg.id, idx, sug)}
                                >
                                  {isApplied ? 'Applied' : 'Apply'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))
            )}

            {isSending && (
              <div className="briefbot-msg briefbot-msg--bot" aria-label="BriefBot is typing">
                <div className="briefbot-bubble briefbot-typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="briefbot-chips" aria-label="Quick prompts">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                className="briefbot-chip"
                disabled={isSending}
                onClick={() => sendMessage(chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          <form className="briefbot-input-row" onSubmit={handleSubmit}>
            <label htmlFor="briefbot-input" className="sr-only">
              Ask BriefBot a question
            </label>
            <input
              ref={inputRef}
              id="briefbot-input"
              type="text"
              className="briefbot-input"
              placeholder="Ask about this brief or draft a client question..."
              value={input}
              maxLength={MAX_MESSAGE_LEN}
              disabled={isSending}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-primary briefbot-send-btn"
              disabled={!input.trim() || isSending}
              aria-label="Send message"
            >
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
