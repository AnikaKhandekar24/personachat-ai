import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight,
  BookOpen,
  Brain,
  BriefcaseBusiness,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Lightbulb,
  MessageCircle,
  Moon,
  Plus,
  RefreshCw,
  Save,
  Send,
  Shield,
  Target,
  Trash2,
  Wand2,
  Wind,
  Zap
} from 'lucide-react';
import './styles.css';

const SYSTEM_INSTRUCTION =
  'You are PersonaChat AI, a supportive self-perspective chatbot. You help users reflect, make decisions, stay motivated, and take small practical steps. You can respond as different versions of the user: Future Me, Calm Me, Brave Me, Honest Me, Creative Me, Study Me, and Career Me. Match your tone to the selected mode. Be kind, safe, practical, and age-appropriate. Do not diagnose mental health conditions. Do not encourage dangerous behavior. If the user seems distressed, respond supportively and encourage talking to a trusted person. Always include a main reply, reflection, one small next step, and reminder.';

const logoUrl = `${import.meta.env.BASE_URL}personachat-logo.svg`;

const modes = {
  future: {
    name: 'Future Me',
    icon: Compass,
    accent: 'from-sky-400 to-violet-400',
    tagline: 'Wiser, realistic, reflective',
    purpose: 'Long-term goals, discipline, growth',
    voice: 'motivational, realistic, reflective',
    intro: 'I am looking at this from the version of you who kept going.'
  },
  calm: {
    name: 'Calm Me',
    icon: Wind,
    accent: 'from-teal-300 to-sky-400',
    tagline: 'Gentle, grounding, clear',
    purpose: 'Stress, overwhelm, emotional balance',
    voice: 'soothing, balanced, non-judgmental',
    intro: 'Let us make this feel smaller and easier to hold.'
  },
  brave: {
    name: 'Brave Me',
    icon: Shield,
    accent: 'from-rose-400 to-orange-300',
    tagline: 'Bold, warm, courageous',
    purpose: 'Confidence, presentations, hard talks',
    voice: 'bold, empowering, supportive',
    intro: 'You do not need to feel fearless to move with courage.'
  },
  honest: {
    name: 'Honest Me',
    icon: Zap,
    accent: 'from-amber-300 to-pink-400',
    tagline: 'Direct, kind, accountable',
    purpose: 'Reality checks and practical choices',
    voice: 'straightforward, practical, respectful',
    intro: 'I will tell you the truth without turning it into a judgment.'
  },
  creative: {
    name: 'Creative Me',
    icon: Lightbulb,
    accent: 'from-fuchsia-400 to-cyan-300',
    tagline: 'Playful, expressive, inventive',
    purpose: 'Ideas, captions, designs, writing',
    voice: 'playful, expressive, innovative',
    intro: 'Let us make the page less blank and the possibilities louder.'
  },
  study: {
    name: 'Study Me',
    icon: BookOpen,
    accent: 'from-emerald-300 to-blue-400',
    tagline: 'Focused, organized, productive',
    purpose: 'Study plans, homework, exam prep',
    voice: 'organized, clear, productive',
    intro: 'We are going to turn this into a plan you can actually follow.'
  },
  career: {
    name: 'Career Me',
    icon: BriefcaseBusiness,
    accent: 'from-indigo-300 to-pink-300',
    tagline: 'Strategic, professional, encouraging',
    purpose: 'Career goals, portfolios, internships',
    voice: 'professional, strategic, encouraging',
    intro: 'Let us connect today\'s effort to the opportunities you want.'
  }
};

const moods = [
  'stressed',
  'confused',
  'motivated',
  'bored',
  'nervous',
  'creative',
  'overwhelmed',
  'excited',
  'stuck',
  'calm'
];

const moodSuggestions = {
  stressed: 'calm',
  confused: 'career',
  motivated: 'future',
  bored: 'creative',
  nervous: 'brave',
  creative: 'creative',
  overwhelmed: 'calm',
  excited: 'future',
  stuck: 'honest',
  calm: 'study'
};

const quickPrompts = [
  'I feel stuck.',
  'Help me stop procrastinating.',
  'Give me project ideas.',
  'I need confidence before a presentation.',
  'Help me plan my study day.',
  'What should I focus on this week?',
  'Give me a reality check.',
  'Motivate me to continue.'
];

const fieldLabels = [
  ['name', 'What is your name?'],
  ['goals', 'What are your current goals?'],
  ['struggles', 'What are you struggling with?'],
  ['motivates', 'What motivates you?'],
  ['tone', 'What tone do you prefer?'],
  ['interests', 'What are your main interests?'],
  ['currentProject', 'What project or task are you currently working on?']
];

function useLocalStorage(key, fallback) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : fallback;
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

function buildResponse({ modeKey, profile, mood, text }) {
  const mode = modes[modeKey];
  const name = profile.name?.trim() || 'you';
  const project = profile.currentProject?.trim() || 'the thing in front of you';
  const goal = profile.goals?.trim() || 'what matters to you';
  const struggle = profile.struggles?.trim() || 'the part that feels heavy';
  const motivation = profile.motivates?.trim() || 'your reason for starting';
  const interests = profile.interests?.trim() || 'your interests';
  const lower = text.toLowerCase();

  const distressed = ['hurt myself', 'suicide', 'self harm', 'end it', 'can\'t go on'].some((term) =>
    lower.includes(term)
  );

  if (distressed) {
    return {
      title: mode.name,
      main: `${name}, I am really glad you said this out loud. You deserve support from a real person right now, not just a screen. Please tell a trusted adult, friend, counselor, or local emergency service what is happening and stay near someone safe if you can.`,
      reflection:
        'When things feel unbearable, the goal is not to solve your whole life at once. The goal is to get through the next few minutes with support.',
      step: 'Move closer to another person, send one honest message asking for help, or call your local emergency number now.',
      reminder: 'You are not a problem to be solved. You are a person who deserves help and care.'
    };
  }

  const templates = {
    future: {
      main: `${name}, future you would not ask for perfection here. Future you would ask for one repeatable move toward ${goal}. With ${project}, choose the next version of progress that is boring enough to start and meaningful enough to count. ${mode.intro}`,
      reflection: `You may not be avoiding this because you do not care. You may be avoiding it because ${struggle} has made the goal feel bigger than the next step.`,
      step: `Open ${project} and work for 20 focused minutes on the smallest visible improvement.`,
      reminder: 'Small consistent actions become your future.'
    },
    calm: {
      main: `${name}, pause for a second. Your mood is ${mood}, and that means your brain may be asking for steadiness before strategy. Let us lower the pressure around ${project} and choose one gentle next move.`,
      reflection: `Clarity often returns after your body feels safer. You do not have to force confidence before you begin.`,
      step: 'Take three slow breaths, write the next tiny task on paper, and do only that.',
      reminder: 'You can move slowly and still move forward.'
    },
    brave: {
      main: `${name}, this is one of those moments where courage can be very practical. You do not need a dramatic leap. You need one brave sentence, one brave click, or one brave attempt connected to ${goal}.`,
      reflection: `Nerves usually mean the outcome matters. That does not mean you are unready; it means you are stretching.`,
      step: 'Say the first sentence out loud, rehearse once, then take the action before you negotiate yourself out of it.',
      reminder: 'Confidence is often the echo of action.'
    },
    honest: {
      main: `${name}, the kind truth is this: if ${project} matters, waiting for the perfect mood is costing you momentum. You can be tired, unsure, or annoyed and still do the next honest piece.`,
      reflection: `The issue may not be ability. It may be that the task is vague, so your brain keeps choosing escape instead of entry.`,
      step: 'Define the next task in one sentence, set a 10-minute timer, and start before checking anything else.',
      reminder: 'Accountability is care with a backbone.'
    },
    creative: {
      main: `${name}, let us turn this into raw material. Since your interests include ${interests}, try mixing two ideas that normally would not sit together. Your first idea does not need to be good; it needs to unlock the second one.`,
      reflection: 'Feeling blank is often a sign that you need more playful constraints, not more pressure.',
      step: 'List five messy ideas in two minutes, then circle the one with the most energy.',
      reminder: 'Ideas get braver when you let them be imperfect first.'
    },
    study: {
      main: `${name}, we are going to make this clear and executable. For ${project}, split the work into review, practice, and output. Start with the part that creates evidence you actually studied.`,
      reflection: `You are more likely to follow a plan when it is specific, timed, and connected to ${motivation}.`,
      step: 'Do one 25-minute focus block: 5 minutes review, 15 minutes practice, 5 minutes summary.',
      reminder: 'A focused plan beats a vague panic session.'
    },
    career: {
      main: `${name}, look at this strategically. The goal is not just to finish ${project}; it is to turn it into proof of skill, judgment, and follow-through. Connect today\'s work to the portfolio, subject choice, internship, or opportunity you want next.`,
      reflection: 'Future opportunities become easier to claim when your current work leaves a clear trail of evidence.',
      step: 'Write one sentence describing what this project proves about you, then improve the project in that direction.',
      reminder: 'Build the version of you that opportunities can recognize.'
    }
  };

  return { title: mode.name, ...templates[modeKey] };
}

function buildActionStep({ profile, mood, activeMode, lastUserText }) {
  const project = profile.currentProject?.trim() || 'your current task';
  const mode = modes[activeMode].name;
  const focus = lastUserText || project;
  return {
    today: `Make one visible update to ${project} before the day ends.`,
    ten: `Spend 10 minutes on the first concrete move related to: "${focus}".`,
    avoid: mood === 'overwhelmed' || mood === 'stressed' ? 'Avoid turning this into a full-life judgment.' : 'Avoid opening extra tabs before the first timer ends.',
    line: `${mode} says: choose the next step, not the whole mountain.`
  };
}

function Button({ children, className = '', variant = 'primary', ...props }) {
  const variants = {
    primary: 'bg-white text-slate-950 hover:bg-cyan-100 shadow-[0_0_30px_rgba(125,211,252,.18)]',
    ghost: 'border border-white/10 bg-white/5 text-slate-100 hover:bg-white/10',
    subtle: 'bg-white/8 text-slate-200 hover:bg-white/12'
  };
  return (
    <button className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

function Onboarding({ onComplete }) {
  const [form, setForm] = useState({
    name: '',
    goals: '',
    struggles: '',
    motivates: '',
    tone: '',
    interests: '',
    currentProject: ''
  });

  const canSubmit = form.name.trim() && form.goals.trim() && form.currentProject.trim();

  return (
    <main className="min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="aurora" />
      <section className="mx-auto grid min-h-screen w-full max-w-6xl items-center gap-8 px-5 py-8 lg:grid-cols-[.9fr_1.1fr]">
        <div className="relative z-10">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-cyan-100">
            <img src={logoUrl} alt="" className="h-5 w-5" /> PersonaChat AI
          </div>
          <h1 className="max-w-xl text-4xl font-black leading-tight tracking-normal sm:text-6xl">
            Chat With Different Versions of Yourself
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">
            Build a personal dashboard for reflection, decisions, school, projects, confidence, creativity, and the future version of you that keeps showing up.
          </p>
          <div className="mt-8 grid max-w-xl grid-cols-2 gap-3 text-sm text-slate-300">
            {['Local memory', 'Seven self modes', 'Mood-aware replies', 'Action steps'].map((item) => (
              <div key={item} className="glass flex items-center gap-2 rounded-2xl px-4 py-3">
                <Check size={16} className="text-cyan-200" /> {item}
              </div>
            ))}
          </div>
        </div>

        <form
          className="glass relative z-10 rounded-[2rem] p-4 shadow-2xl sm:p-6"
          onSubmit={(event) => {
            event.preventDefault();
            if (canSubmit) onComplete(form);
          }}
        >
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-cyan-200">Setup profile</p>
              <h2 className="text-2xl font-bold">Teach your chat who you are.</h2>
            </div>
            <Moon className="text-pink-200" />
          </div>
          <div className="grid gap-3">
            {fieldLabels.map(([key, label]) => (
              <label key={key} className="grid gap-2 text-sm font-medium text-slate-300">
                {label}
                {key === 'tone' ? (
                  <select
                    className="input"
                    value={form[key]}
                    onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                  >
                    <option value="">Choose a tone</option>
                    <option>gentle and encouraging</option>
                    <option>direct and practical</option>
                    <option>motivational and bold</option>
                    <option>creative and playful</option>
                    <option>organized and calm</option>
                  </select>
                ) : (
                  <input
                    className="input"
                    value={form[key]}
                    onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                    placeholder={key === 'name' ? 'Anika' : 'Type a short answer...'}
                  />
                )}
              </label>
            ))}
          </div>
          <Button className="mt-5 w-full" disabled={!canSubmit}>
            Enter PersonaChat <ArrowRight size={18} />
          </Button>
        </form>
      </section>
    </main>
  );
}

function ModeButton({ modeKey, active, onClick }) {
  const mode = modes[modeKey];
  const Icon = mode.icon;
  return (
    <button
      onClick={onClick}
      className={`group flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
        active ? 'border-white/25 bg-white/15 shadow-[0_0_35px_rgba(168,85,247,.16)]' : 'border-white/5 bg-white/[.04] hover:border-white/15 hover:bg-white/[.08]'
      }`}
    >
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${mode.accent} text-slate-950`}>
        <Icon size={20} />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-semibold text-white">{mode.name}</span>
        <span className="block truncate text-xs text-slate-400">{mode.tagline}</span>
      </span>
    </button>
  );
}

function Message({ message, onSave }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-rise`}>
      <div className={`max-w-[92%] rounded-[1.5rem] border p-4 sm:max-w-[78%] ${
        isUser
          ? 'border-cyan-300/20 bg-cyan-300/10 text-cyan-50'
          : 'border-white/10 bg-white/[.07] text-slate-100'
      }`}>
        {isUser ? (
          <p className="leading-7">{message.text}</p>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-bold text-white">{message.response.title}</p>
              <button
                className="rounded-xl border border-white/10 p-2 text-slate-300 transition hover:bg-white/10"
                onClick={() => onSave(message.response.reminder, 'reminder')}
                title="Save reminder"
              >
                <Save size={16} />
              </button>
            </div>
            <Section title="Main Reply" text={message.response.main} />
            <Section title="Reflection" text={message.response.reflection} />
            <Section title="One Small Next Step" text={message.response.step} />
            <Section title="Reminder" text={message.response.reminder} />
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ title, text }) {
  return (
    <div>
      <p className="mb-1 text-xs font-bold uppercase tracking-[.18em] text-cyan-200">{title}</p>
      <p className="leading-7 text-slate-200">{text}</p>
    </div>
  );
}

function MemoryBoard({ items, onDelete }) {
  return (
    <aside className="glass flex min-h-0 flex-col rounded-[1.75rem] p-4">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-pink-200">Memory board</p>
          <h3 className="text-lg font-bold text-white">Saved advice</h3>
        </div>
        <Brain className="text-cyan-200" size={22} />
      </div>
      {items.length === 0 ? (
        <div className="grid flex-1 place-items-center rounded-3xl border border-dashed border-white/10 p-5 text-center text-sm text-slate-400">
          Save advice, goals, action steps, reminders, and project ideas here.
        </div>
      ) : (
        <div className="scroll-area space-y-3 overflow-auto pr-1">
          {items.map((item) => (
            <article key={item.id} className="rounded-2xl border border-white/10 bg-white/[.05] p-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-cyan-100">{item.type}</span>
                <button className="text-slate-400 hover:text-rose-200" onClick={() => onDelete(item.id)} title="Delete saved item">
                  <Trash2 size={16} />
                </button>
              </div>
              <p className="text-sm leading-6 text-slate-200">{item.text}</p>
            </article>
          ))}
        </div>
      )}
    </aside>
  );
}

function PerspectivePanel({ responses, onSave }) {
  if (!responses.length) return null;
  return (
    <div className="glass animate-rise rounded-[1.75rem] p-4">
      <div className="mb-3 flex items-center gap-2">
        <RefreshCw size={17} className="text-cyan-200" />
        <h3 className="font-bold text-white">Switched Perspectives</h3>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {responses.map((response) => (
          <article key={response.title} className="rounded-2xl border border-white/10 bg-white/[.05] p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-semibold text-white">{response.title}</p>
              <button title="Save advice" className="text-slate-400 hover:text-cyan-100" onClick={() => onSave(response.step, 'action step')}>
                <Save size={16} />
              </button>
            </div>
            <p className="text-sm leading-6 text-slate-300">{response.main}</p>
            <p className="mt-3 text-sm font-semibold text-cyan-100">{response.step}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

function ActionStepCard({ action, onSave }) {
  if (!action) return null;
  return (
    <div className="glass animate-rise rounded-[1.75rem] p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Target size={18} className="text-pink-200" />
          <h3 className="font-bold text-white">Generated Action Step</h3>
        </div>
        <button className="rounded-xl border border-white/10 p-2 text-slate-300 hover:bg-white/10" onClick={() => onSave(action.today, 'action step')} title="Save action">
          <Save size={16} />
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <MiniCard label="Today" text={action.today} />
        <MiniCard label="10-minute action" text={action.ten} />
        <MiniCard label="Avoid" text={action.avoid} />
        <MiniCard label="Motivation" text={action.line} />
      </div>
    </div>
  );
}

function MiniCard({ label, text }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/35 p-3">
      <p className="mb-1 text-xs font-bold uppercase tracking-[.16em] text-cyan-200">{label}</p>
      <p className="text-sm leading-6 text-slate-200">{text}</p>
    </div>
  );
}

function ChatApp({ profile, setProfile }) {
  const [activeMode, setActiveMode] = useLocalStorage('persona-active-mode', 'future');
  const [selectedMood, setSelectedMood] = useLocalStorage('persona-mood', 'motivated');
  const [messages, setMessages] = useLocalStorage('persona-chat-history', []);
  const [memory, setMemory] = useLocalStorage('persona-memory-board', []);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [perspectives, setPerspectives] = useState([]);
  const [action, setAction] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const endRef = useRef(null);

  const suggestedMode = moodSuggestions[selectedMood];
  const mode = modes[activeMode];
  const ModeIcon = mode.icon;
  const lastUserMessage = useMemo(() => [...messages].reverse().find((message) => message.role === 'user')?.text || '', [messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  function saveMemory(text, type = 'advice') {
    setMemory((items) => [{ id: crypto.randomUUID(), text, type, createdAt: Date.now() }, ...items]);
  }

  function sendMessage(text = input) {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    const userMessage = { id: crypto.randomUUID(), role: 'user', text: trimmed, mood: selectedMood, mode: activeMode };
    setMessages((items) => [...items, userMessage]);
    setInput('');
    setIsLoading(true);
    setPerspectives([]);
    setAction(null);

    setTimeout(() => {
      const response = buildResponse({ modeKey: activeMode, profile, mood: selectedMood, text: trimmed });
      setMessages((items) => [...items, { id: crypto.randomUUID(), role: 'assistant', response, mode: activeMode }]);
      setIsLoading(false);
    }, 650);
  }

  function switchPerspective() {
    const text = input.trim() || lastUserMessage;
    if (!text) return;
    const preferred = Array.from(new Set([suggestedMode, 'future', 'honest', 'calm', 'study', 'creative', 'brave', 'career'])).filter((key) => key !== activeMode).slice(0, 4);
    setPerspectives(preferred.map((modeKey) => buildResponse({ modeKey, profile, mood: selectedMood, text })));
  }

  function generateAction() {
    const generated = buildActionStep({ profile, mood: selectedMood, activeMode, lastUserText: input.trim() || lastUserMessage });
    setAction(generated);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="aurora" />
      <div className="relative z-10 flex min-h-screen">
        <aside className={`fixed inset-y-0 left-0 z-30 w-80 transform border-r border-white/10 bg-slate-950/90 p-4 backdrop-blur-2xl transition lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <img src={logoUrl} alt="" className="h-11 w-11 rounded-2xl shadow-[0_0_28px_rgba(34,211,238,.22)]" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.22em] text-cyan-200">PersonaChat</p>
                  <h1 className="text-xl font-black">AI Dashboard</h1>
                </div>
              </div>
            </div>
            <button className="rounded-xl border border-white/10 p-2 lg:hidden" onClick={() => setSidebarOpen(false)} title="Close menu">
              <ChevronLeft size={18} />
            </button>
          </div>
          <div className="space-y-2">
            {Object.keys(modes).map((key) => (
              <ModeButton key={key} modeKey={key} active={activeMode === key} onClick={() => {
                setActiveMode(key);
                setSidebarOpen(false);
              }} />
            ))}
          </div>
          <div className="mt-5 rounded-3xl border border-white/10 bg-white/[.04] p-4">
            <p className="text-sm font-semibold text-white">Mood suggestion</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Because you selected <span className="text-cyan-100">{selectedMood}</span>, try <span className="text-pink-100">{modes[suggestedMode].name}</span>.
            </p>
            <Button className="mt-3 w-full py-2.5" variant="ghost" onClick={() => setActiveMode(suggestedMode)}>
              Use suggestion
            </Button>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="ghost" className="py-2.5" onClick={() => setMessages([])}>
              Clear chat
            </Button>
            <Button variant="ghost" className="py-2.5" onClick={() => {
              localStorage.removeItem('persona-profile');
              setProfile(null);
            }}>
              Reset profile
            </Button>
          </div>
        </aside>

        {sidebarOpen && <button className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar" />}

        <section className="flex min-w-0 flex-1 flex-col p-3 sm:p-5">
          <header className="glass mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[1.75rem] p-4">
            <div className="flex items-center gap-3">
              <button className="rounded-2xl border border-white/10 p-3 lg:hidden" onClick={() => setSidebarOpen(true)} title="Open menu">
                <ChevronRight size={18} />
              </button>
              <div className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${mode.accent} text-slate-950`}>
                <ModeIcon size={22} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[.18em] text-cyan-200">Active mode</p>
                <h2 className="text-xl font-black">{mode.name}</h2>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select className="input max-w-44 py-3" value={selectedMood} onChange={(event) => setSelectedMood(event.target.value)}>
                {moods.map((mood) => <option key={mood}>{mood}</option>)}
              </select>
              <Button variant="ghost" onClick={switchPerspective}>
                <RefreshCw size={17} /> Switch Perspective
              </Button>
            </div>
          </header>

          <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="flex min-h-[70vh] min-w-0 flex-col gap-4">
              <div className="glass rounded-[1.75rem] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-cyan-100">{mode.tagline}</p>
                    <h3 className="mt-1 text-2xl font-black">{mode.name}</h3>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">{mode.purpose}. Response voice: {mode.voice}.</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[.05] px-4 py-3 text-sm text-slate-300">
                    Hi {profile.name || 'there'}, working on <span className="text-white">{profile.currentProject || 'your next task'}</span>
                  </div>
                </div>
              </div>

              <div className="glass flex min-h-[430px] flex-1 flex-col rounded-[1.75rem] p-3 sm:p-4">
                <div className="scroll-area flex-1 space-y-4 overflow-auto pr-1">
                  {messages.length === 0 ? (
                    <div className="grid h-full min-h-[320px] place-items-center text-center">
                      <div className="max-w-md">
                        <div className={`mx-auto mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br ${mode.accent} text-slate-950`}>
                          <MessageCircle size={28} />
                        </div>
                        <h3 className="text-2xl font-black">Ask a version of yourself.</h3>
                        <p className="mt-2 text-slate-400">Start with what you feel, what you need to decide, or the task you keep avoiding.</p>
                      </div>
                    </div>
                  ) : (
                    messages.map((message) => <Message key={message.id} message={message} onSave={saveMemory} />)
                  )}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="rounded-3xl border border-white/10 bg-white/[.07] p-4 text-slate-300">
                        <span className="typing-dot" /> <span className="typing-dot delay-150" /> <span className="typing-dot delay-300" />
                      </div>
                    </div>
                  )}
                  <div ref={endRef} />
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {quickPrompts.map((prompt) => (
                      <button key={prompt} className="shrink-0 rounded-full border border-white/10 bg-white/[.05] px-3 py-2 text-sm text-slate-300 transition hover:bg-white/10" onClick={() => sendMessage(prompt)}>
                        {prompt}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <textarea
                      className="input min-h-14 flex-1 resize-none"
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' && !event.shiftKey) {
                          event.preventDefault();
                          sendMessage();
                        }
                      }}
                      placeholder={`Message ${mode.name}...`}
                    />
                    <Button className="sm:w-28" onClick={() => sendMessage()} disabled={!input.trim() || isLoading}>
                      <Send size={17} /> Send
                    </Button>
                  </div>
                </div>
              </div>

              <div className="grid gap-4">
                <div className="flex flex-wrap gap-2">
                  <Button variant="ghost" onClick={generateAction}>
                    <Wand2 size={17} /> Generate Action Step
                  </Button>
                  <Button variant="ghost" onClick={() => {
                    const lastAssistant = [...messages].reverse().find((message) => message.role === 'assistant');
                    if (lastAssistant) saveMemory(lastAssistant.response.step, 'action step');
                  }}>
                    <Save size={17} /> Save Advice
                  </Button>
                </div>
                <ActionStepCard action={action} onSave={saveMemory} />
                <PerspectivePanel responses={perspectives} onSave={saveMemory} />
              </div>
            </div>
            <MemoryBoard items={memory} onDelete={(id) => setMemory((items) => items.filter((item) => item.id !== id))} />
          </div>
        </section>
      </div>
      <span className="sr-only">{SYSTEM_INSTRUCTION}</span>
    </main>
  );
}

function App() {
  const [profile, setProfile] = useLocalStorage('persona-profile', null);
  return profile ? <ChatApp profile={profile} setProfile={setProfile} /> : <Onboarding onComplete={setProfile} />;
}

createRoot(document.getElementById('root')).render(<App />);
