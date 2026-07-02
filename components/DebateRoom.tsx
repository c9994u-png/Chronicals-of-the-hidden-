'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, Pause, RotateCcw, Volume2, VolumeX, 
  Shield, Zap, Database, Search, Activity, Key, Landmark, Eye, Clock, HelpCircle, Compass
} from 'lucide-react';
import { PERSONAS, DEBATE_TOPICS, Persona } from '@/lib/debate';

interface Message {
  id: string;
  personaId: string;
  name: string;
  text: string;
  timestamp: number;
  commentaryType?: string;
  focusPivot?: string | null;
  discoveryLog?: string;
  deepSearchFindings?: {
    targetHiddenSociety: string;
    revealedTruthImpact: string;
    revelationTargetTimeline: string;
    simulatedEvidenceCoordinates: string;
  };
}

type DebatePhase = 'Opening' | 'Rebuttal' | 'Evidence' | 'Closing';

export default function DebateRoom() {
  const [topics, setTopics] = useState(DEBATE_TOPICS);
  const [topic, setTopic] = useState(DEBATE_TOPICS[0]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [mounted, setMounted] = useState(false);
  const [isDebating, setIsDebating] = useState(false);
  const [activePersonaIdx, setActivePersonaIdx] = useState(0);
  const [currentPhase, setCurrentPhase] = useState<DebatePhase>('Opening');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [errorCount, setErrorCount] = useState(0);
  const [analysisLog, setAnalysisLog] = useState<string[]>([]);
  const [nominatedNext, setNominatedNext] = useState<string | null>(null);
  const [activeFocusPivot, setActiveFocusPivot] = useState<string | null>(null);
  const [selectedDossier, setSelectedDossier] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioEndRef = useRef<boolean>(true);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSpeaking, isLoading]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const advanceDebate = () => {
    if (isDebating) {
      let nextIdx = (activePersonaIdx + 1) % PERSONAS.length;
      
      // Follow the AI speaker's nomination if valid
      if (nominatedNext) {
        const query = nominatedNext.toLowerCase();
        const nominatedIdx = PERSONAS.findIndex(p => {
          return p.role.toLowerCase().includes(query) || 
                 p.name.toLowerCase().includes(query) || 
                 p.id.toLowerCase().includes(query) ||
                 query.includes(p.id.toLowerCase()) ||
                 query.includes(p.name.toLowerCase()) ||
                 query.includes(p.role.toLowerCase().replace("the ", ""));
        });
        if (nominatedIdx !== -1) {
          nextIdx = nominatedIdx;
        }
        setNominatedNext(null);
      }

      if (nextIdx === 0) {
        setCurrentPhase(prev => {
          if (prev === 'Opening') return 'Rebuttal';
          if (prev === 'Rebuttal') return 'Evidence';
          if (prev === 'Evidence') return 'Closing';
          return 'Opening';
        });
      }
      setActivePersonaIdx(nextIdx);
    }
  };

  const speakText = (text: string, persona: Persona) => {
    if (isMuted || typeof window === 'undefined' || !window.speechSynthesis) {
      setTimeout(() => {
        setIsSpeaking(false);
        advanceDebate();
      }, 3500); 
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    utterance.pitch = persona.voicePitch;
    utterance.rate = persona.voiceRate;
    utterance.onstart = () => {
      setIsSpeaking(true);
      audioEndRef.current = false;
    };
    utterance.onend = () => {
      setIsSpeaking(false);
      audioEndRef.current = true;
      advanceDebate();
    };
    
    window.speechSynthesis.speak(utterance);
  };

  const nextTurn = async () => {
    if (!isDebating || isLoading || errorCount > 5) return;

    const currentPersona = PERSONAS[activePersonaIdx];
    setIsLoading(true);
    setErrorStatus(null);

    // Deep Search Visualization
    setAnalysisLog(prev => [
      `DECRYPTING CORE: Sector-${currentPersona.name.toUpperCase()}`,
      `DETERMINING STAGE: Executing ${currentPhase} variables...`,
      `PULLING INTEGRITY: EXP ${currentPersona.experienceLevel} | COSMIC ${currentPersona.knowledgeOfUniverse}`,
      ...prev
    ].slice(0, 15));
    
    try {
      const response = await fetch('/api/debate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.title,
          topicDescription: topic.description,
          topicQuestions: topic.questions,
          investigationMarkers: topic.investigationMarkers,
          speaker: currentPersona.name,
          speakerRole: currentPersona.role,
          speakerKnowledge: currentPersona.knowledge,
          experienceLevel: currentPersona.experienceLevel,
          knowledgeOfUniverse: currentPersona.knowledgeOfUniverse,
          specializedKnowledge: currentPersona.specializedKnowledge,
          phase: currentPhase,
          history: messages.slice(-8),
          allPersonasInfo: PERSONAS.map(p => ({
            name: p.name,
            role: p.role,
            experience: p.experienceLevel,
            universeScore: p.knowledgeOfUniverse,
            specialities: p.specializedKnowledge
          }))
        }),
      });

      if (!response.ok) {
        let errorMessage = "ARCHIVE TIMEOUT";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          if (response.status === 429) errorMessage = "QUOTA EXHAUSTED - DEBATE PAUSED";
          else if (response.status === 503) errorMessage = "CHAMBER INSTABILITY - RETRYING";
          else errorMessage = `SERVER ERROR (${response.status})`;
        }
        throw new Error(errorMessage);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("UNRECOGNIZED QUANTUM DATA STRUCTURE");
      }

      const data = await response.json();
      if (data.text) {
        setErrorCount(0);
        
        if (data.discoveryLog) {
          setAnalysisLog(prev => [
            `SEARCH CORRELATION: ${data.discoveryLog}`, 
            `EXTRACTED SOCIETY: ${data.deepSearchFindings?.targetHiddenSociety || 'Unspecified'}`,
            ...prev
          ].slice(0, 15));
        }

        if (data.nominatedSpeaker) {
          setNominatedNext(data.nominatedSpeaker);
          setAnalysisLog(prev => [`VOTE: Nominating next node -> "${data.nominatedSpeaker}"`, ...prev].slice(0, 15));
        }

        if (data.focusPivot) {
          setActiveFocusPivot(data.focusPivot);
          setAnalysisLog(prev => [`INQUIRY SHIFT: Dynamic sub-topic pivot: "${data.focusPivot}"`, ...prev].slice(0, 15));
        }

        const newMessage: Message = {
          id: Math.random().toString(36).substr(2, 9),
          personaId: currentPersona.id,
          name: currentPersona.name,
          text: data.text,
          timestamp: Date.now(),
          commentaryType: data.commentaryType,
          focusPivot: data.focusPivot,
          discoveryLog: data.discoveryLog,
          deepSearchFindings: data.deepSearchFindings
        };
        
        setMessages(prev => [...prev, newMessage]);
        speakText(data.text, currentPersona);
      }
    } catch (error: any) {
      console.error("Debate generation error:", error);
      setErrorStatus(error.message || "COGNITIVE DRIFT DETECTED");
      setErrorCount(prev => prev + 1);
      setIsDebating(false);
      if (error.message.includes("QUOTA")) {
        setTimeout(() => {
          setErrorStatus("RECONNECTING CHAMBER COGNITION...");
          setIsDebating(true);
        }, 60000);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isDebating && !isSpeaking && !isLoading) {
      const timer = setTimeout(async () => {
        await nextTurn();
      }, 1500);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDebating, activePersonaIdx, isSpeaking, isLoading]);

  // Read voice lists on desktop
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const generateNewInquiry = async () => {
    if (isDebating || isLoading) return;
    setIsLoading(true);
    setAnalysisLog(prev => ["SYNTHESIZING NEW INQUIRY VECTORS...", ...prev].slice(0, 15));
    try {
      const response = await fetch('/api/topic', { method: 'POST' });
      if (!response.ok) throw new Error("Failed to synthesize new logic");
      const newTopic = await response.json();
      setTopics(prev => [newTopic, ...prev]);
      setTopic(newTopic);
      resetDebate();
      setAnalysisLog(prev => [`INQUIRY GENERATED: "${newTopic.title}"`, ...prev].slice(0, 15));
    } catch (e: any) {
      console.error(e);
      setErrorStatus("INQUIRY SYNTHESIS FAILED");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleDebate = () => {
    setIsDebating(!isDebating);
    if (isDebating) {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    }
  };

  const resetDebate = () => {
    setIsDebating(false);
    setMessages([]);
    setActivePersonaIdx(0);
    setCurrentPhase('Opening');
    setErrorStatus(null);
    setErrorCount(0);
    setActiveFocusPivot(null);
    setSelectedDossier(null);
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setAnalysisLog([`CHAMBER RE-INITIALIZED: Cache flushed.`]);
  };

  // Compile global secrets found throughout the active session
  const collectedSecrets = messages
    .filter(m => m.deepSearchFindings)
    .map(m => m.deepSearchFindings!);

  if (!mounted) {
    return (
      <div className="flex flex-col h-[100dvh] w-full bg-[#FDFCF8] text-[#1A1A1A] font-sans items-center justify-center">
        <div className="text-center font-serif italic text-lg opacity-80 animate-pulse">
          Synchronizing Chambers...
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-[#FDFCF8] text-[#1A1A1A] font-sans overflow-hidden select-none">
      {/* Header Deck */}
      <header className="border-b border-[#1A1A1A] px-4 md:px-8 py-3 flex justify-between items-center md:items-end z-30 bg-[#FDFCF8] shrink-0">
        <div className="flex flex-col text-[#1A1A1A]">
          <span className="text-[8px] md:text-[9px] font-bold tracking-[0.25em] uppercase opacity-60">Chamber: Synthesis & Dialogue</span>
          <h1 className="text-xl md:text-3xl lg:text-4xl font-serif italic leading-none tracking-tight">Chronicle of the Hidden</h1>
        </div>
        
        <div className="flex items-center md:flex-col md:items-end gap-3 text-[#1A1A1A]">
          <div className="flex gap-2 md:gap-4 items-center">
            <select 
              value={topic.title} 
              onChange={(e) => {
                const selected = topics.find(t => t.title === e.target.value);
                if (selected) {
                  setTopic(selected);
                  resetDebate();
                }
              }}
              className="bg-transparent border-b border-[#1A1A1A] text-[9px] md:text-[10px] font-bold uppercase tracking-widest px-1 py-1 focus:outline-none max-w-[140px] md:max-w-xs truncate"
              disabled={isDebating}
            >
              {topics.map(t => (
                <option key={t.title} value={t.title}>{t.title}</option>
              ))}
            </select>
            
            <button
              onClick={generateNewInquiry}
              disabled={isDebating || isLoading}
              className="px-2 py-1 border border-[#1A1A1A] text-[8px] font-bold uppercase tracking-wider hover:bg-[#1A1A1A] hover:text-white transition-colors disabled:opacity-50"
            >
              Synthesize New
            </button>
            
            <button 
              onClick={() => setIsMuted(!isMuted)}
              aria-label="Toggle Volume"
              className="p-1 hover:opacity-100 opacity-60 transition-opacity"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4 text-[#1A1A1A]" />}
            </button>

            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              aria-label="Toggle Sidebar"
              className="md:hidden p-1 hover:opacity-100 opacity-60 transition-opacity"
            >
              <Database className="w-5 h-5" />
            </button>
          </div>

          <div className="hidden md:flex gap-1 items-end h-5">
            {[0.3, 0.8, 0.4, 0.95, 0.6, 0.25, 0.5].map((h, i) => (
              <motion.div 
                key={i}
                animate={isSpeaking ? { height: [h*100 + "%", (h*1.3)*100 + "%", (h*0.7)*100 + "%"] } : { height: "15%" }}
                transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.08 }}
                className={`w-0.5 ${isSpeaking ? 'bg-red-600' : 'bg-zinc-400'}`} 
              />
            ))}
          </div>
        </div>
      </header>

      {/* Main split work canvas */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* Left Drawer / Sidebar: Contains AI dossiers with experience levels and scores */}
        <aside className={`${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 transition-transform duration-300 ease-in-out absolute md:relative inset-y-0 left-0 w-80 md:w-80 border-r border-[#1A1A1A] flex flex-col bg-[#F7F5F0] z-20 shadow-2xl md:shadow-none`}>
          <div className="p-3 border-b border-[#1A1A1A] bg-[#1A1A1A] text-white flex justify-between items-center shrink-0">
            <h2 className="text-[10px] font-bold tracking-widest uppercase flex items-center gap-2">
              <Compass className="w-3.5 h-3.5" /> Synthetic Intelligence List
            </h2>
            <button onClick={() => setIsSidebarOpen(false)} aria-label="Close Sidebar" className="md:hidden text-zinc-400 hover:text-white">✕</button>
          </div>

          {/* AI Profiles Grid with parameters */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
            <div className="text-[9px] font-bold uppercase opacity-40 mb-2 border-b border-zinc-300 pb-1 flex justify-between">
              <span>Chamber Participants</span>
              <span>Click for Dossier</span>
            </div>

            {PERSONAS.map((p, idx) => {
              const isSpeakerActive = activePersonaIdx === idx && (isSpeaking || isLoading);
              const isSelected = selectedDossier === p.id;
              
              return (
                <div key={p.id} className="relative">
                  <div 
                    onClick={() => setSelectedDossier(isSelected ? null : p.id)}
                    className={`p-3 border rounded border-[#1A1A1A] transition-all bg-[#FDFCF8] cursor-pointer hover:shadow-sm ${
                      isSpeakerActive ? 'ring-1 ring-red-600 border-red-600' : 'bg-opacity-50'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-base font-serif font-bold text-[#1A1A1A] flex items-center gap-1.5">
                          {p.name}
                          {isSpeakerActive && (
                            <span className="flex h-1.5 w-1.5 relative">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-600"></span>
                            </span>
                          )}
                        </h3>
                        <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-tight">{p.role}</p>
                      </div>
                      
                      {/* Technical Scores Display */}
                      <div className="text-right flex flex-col items-end gap-0.5">
                        <div className="text-[8px] font-mono leading-none">
                          <span className="opacity-60">EXP:</span> <span className="font-bold">{p.experienceLevel}</span>
                        </div>
                        <div className="text-[8px] font-mono leading-none">
                          <span className="opacity-60">UNIV:</span> <span className="font-bold text-red-700">{p.knowledgeOfUniverse}</span>
                        </div>
                      </div>
                    </div>

                    {/* Progress Bars for visual polish */}
                    <div className="mt-2 grid grid-cols-2 gap-1 bg-zinc-100 p-1 rounded text-[7px] font-mono">
                      <div>
                        <div className="flex justify-between opacity-75 text-[6px]">
                          <span>EXPERIENCE</span>
                          <span>{p.experienceLevel}%</span>
                        </div>
                        <div className="h-1 bg-zinc-200 rounded-full overflow-hidden mt-0.5">
                          <div className="h-full bg-[#1A1A1A]" style={{ width: `${p.experienceLevel}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between opacity-75 text-[6px]">
                          <span>UNIVERSE SECRETS</span>
                          <span>{p.knowledgeOfUniverse}%</span>
                        </div>
                        <div className="h-1 bg-zinc-200 rounded-full overflow-hidden mt-0.5">
                          <div className="h-full bg-red-600" style={{ width: `${p.knowledgeOfUniverse}%` }} />
                        </div>
                      </div>
                    </div>

                    {/* Mini Collapsible Dossier details */}
                    <AnimatePresence>
                      {isSelected && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-3 pt-3 border-t border-zinc-200 text-[9px] leading-relaxed space-y-2 text-[#333] overflow-hidden"
                        >
                          <div>
                            <span className="font-bold text-[#1A1A1A] block uppercase tracking-tight flex items-center gap-1">
                              <Eye className="w-2.5 h-2.5 text-zinc-500" /> Universal History:
                            </span>
                            <p className="pl-3 italic">{p.specializedKnowledge.universalHistory}</p>
                          </div>
                          <div>
                            <span className="font-bold text-[#1A1A1A] block uppercase tracking-tight flex items-center gap-1">
                              <Landmark className="w-2.5 h-2.5 text-zinc-500" /> Bloodline Power Dynamics:
                            </span>
                            <p className="pl-3 italic">{p.specializedKnowledge.bloodlinePowerDynamics}</p>
                          </div>
                          <div>
                            <span className="font-bold text-[#1A1A1A] block uppercase tracking-tight flex items-center gap-1">
                              <Shield className="w-2.5 h-2.5 text-zinc-500" /> Hidden Societies:
                            </span>
                            <p className="pl-3 italic">{p.specializedKnowledge.hiddenSocieties}</p>
                          </div>
                          <div>
                            <span className="font-bold text-[#1A1A1A] block uppercase tracking-tight flex items-center gap-1">
                              <Clock className="w-2.5 h-2.5 text-zinc-500" /> Timelines & Revelations:
                            </span>
                            <p className="pl-3 italic">{p.specializedKnowledge.timelinesAndRevelations}</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}

            {/* Collected Secrets database scoreboard */}
            <div className="mt-4 pt-3 border-t border-zinc-400">
              <span className="text-[9px] font-bold uppercase opacity-50 block mb-2 flex items-center gap-1">
                <Shield className="w-2.5 h-2.5" /> Synchronized Secrets Ledger
              </span>
              
              {collectedSecrets.length === 0 ? (
                <div className="text-[8px] font-serif italic opacity-45 px-2 py-3 border border-dashed border-zinc-300 text-center rounded">
                  Awaiting dynamic search extractions...
                </div>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {collectedSecrets.map((secret, sIdx) => (
                    <div key={sIdx} className="p-2 border border-zinc-300 rounded bg-white text-[8px] font-mono leading-tight space-y-1 shadow-sm">
                      <div className="flex justify-between items-center text-red-600 font-bold border-b border-zinc-100 pb-0.5">
                        <span className="truncate max-w-[120px]">{secret.targetHiddenSociety}</span>
                        <span>{secret.revelationTargetTimeline}</span>
                      </div>
                      <div>
                        <span className="font-bold opacity-60">Impact: </span>
                        <span className="italic">{secret.revealedTruthImpact}</span>
                      </div>
                      <div className="text-[7px] text-zinc-400 flex items-center gap-1">
                        <Database className="w-2 h-2" /> {secret.simulatedEvidenceCoordinates}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {/* Realtime dynamic reasoning engine status log */}
          <div className="p-3 border-t border-[#1A1A1A] space-y-3 bg-zinc-50 flex-none h-44 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[8px] uppercase font-bold opacity-50 text-[#1A1A1A] flex items-center gap-1">
                <Search className="w-2 h-2" /> Live Synthetic Trace Log
              </span>
              <Activity className={`w-3 h-3 ${isLoading ? 'text-red-500 animate-pulse' : 'text-zinc-300'}`} />
            </div>
            <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
              <AnimatePresence initial={false}>
                {analysisLog.map((log, i) => (
                  <motion.div 
                    key={log + i}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-[8px] font-mono leading-tight border-l border-red-600 pl-1.5 py-0.5 opacity-60 hover:opacity-100 transition-opacity break-all text-[#1A1A1A]"
                  >
                    {log}
                  </motion.div>
                ))}
                {analysisLog.length === 0 && (
                  <div className="text-[8px] font-mono opacity-25 italic">Initiate Chamber to trigger cognitive synthesis...</div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </aside>

        {/* Backdrop for mobile drawer toggle */}
        {isSidebarOpen && (
          <div 
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden absolute inset-0 bg-black/10 backdrop-blur-sm z-10"
          />
        )}

        {/* Primary discourse feed and canvas area */}
        <section className="flex-1 flex flex-col p-4 md:p-6 lg:p-7 bg-[#FDFCF8] relative overflow-hidden">
          <div className="border-b border-zinc-200 pb-3 mb-4 shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className={`text-[8px] md:text-[9px] font-mono font-bold tracking-[0.15em] uppercase px-1.5 py-0.5 border rounded-sm ${isDebating ? 'bg-red-50 text-red-600 border-red-400 animate-pulse' : 'text-zinc-500 border-zinc-300'}`}>
                {isDebating ? `${currentPhase}: Dynamic Dialogue Active` : 'Discourse Interrupted — Waiting for Trigger'}
              </div>
              
              {activeFocusPivot && (
                <div className="text-[8px] md:text-[9px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded-sm flex items-center gap-1">
                  <Zap className="w-2 h-2 text-emerald-600 animate-bounce" /> Current Sub-Focus: &ldquo;{activeFocusPivot}&rdquo;
                </div>
              )}
            </div>

            <h2 className="text-xl md:text-2xl font-serif text-[#1A1A1A] leading-snug mt-2 italic font-semibold">
              Inquiry: {topic.title}
            </h2>
            <p className="text-[10px] md:text-xs text-[#333] opacity-70 mt-1 max-w-3xl leading-relaxed">
              {topic.description}
            </p>
          </div>

          {/* Dialogue Slate Corridor */}
          <div className="flex-1 relative py-4 flex flex-col gap-6 overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {messages.length === 0 && !isLoading && !isSpeaking && (
                <div className="h-full flex flex-col items-center justify-center opacity-10 pointer-events-none text-center">
                  <Shield className="w-20 h-20 text-[#1A1A1A] stroke-[0.75] mb-2" />
                  <h3 className="text-3xl md:text-5xl font-serif italic">Chamber Locked</h3>
                  <p className="text-[10px] font-mono uppercase tracking-widest mt-1">Unlock using primary action below</p>
                </div>
              )}
              
              {messages.map((m, idx) => {
                const persona = PERSONAS.find(p => p.id === m.personaId)!;
                const turnTypeColor = 
                  m.commentaryType === 'REBUTTAL' ? 'text-rose-700 bg-rose-50 border-rose-200' :
                  m.commentaryType === 'EVIDENCE' ? 'text-emerald-700 bg-emerald-50 border-emerald-200' :
                  m.commentaryType === 'INITIATION' ? 'text-amber-700 bg-amber-50 border-amber-200' :
                  'text-zinc-700 bg-zinc-50 border-zinc-200';

                return (
                  <motion.div 
                    key={m.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="flex gap-4 items-start border-l-2 border-zinc-200 hover:border-[#1A1A1A] pl-3 py-1 transition-colors"
                  >
                    <div className="flex-1">
                      {/* Message Metadata Header */}
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-tight text-[#1A1A1A]">
                          {persona.name} ({persona.role})
                        </span>
                        
                        <span className="text-[8px] font-mono opacity-50">
                          {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>

                        {m.commentaryType && (
                          <span className={`text-[7px] font-mono font-bold tracking-widest px-1 py-0.2 border rounded-sm uppercase ${turnTypeColor}`}>
                            {m.commentaryType}
                          </span>
                        )}

                        <div className="text-[7.5px] font-mono text-zinc-400 bg-zinc-100 px-1 py-0.2 rounded">
                          EXP: {persona.experienceLevel} | UNIV: {persona.knowledgeOfUniverse}
                        </div>
                      </div>

                      {/* Speaking quote block */}
                      <p className="text-[15px] md:text-[18px] leading-relaxed font-serif text-[#1A1A1A] italic whitespace-pre-line select-text">
                        &ldquo;{m.text}&rdquo;
                      </p>

                      {/* Display of deep-search intelligence findings generated inside the turn */}
                      {m.deepSearchFindings && (
                        <div className="mt-3 p-3 bg-zinc-50 border border-zinc-200 rounded text-[9px] font-mono space-y-1.5 max-w-2xl shadow-xs">
                          <div className="font-bold uppercase tracking-widest text-[#1a1a1a] flex items-center justify-between text-[8px] border-b border-zinc-200 pb-1 mb-1">
                            <span className="flex items-center gap-1 text-red-600">
                              <Search className="w-2.5 h-2.5" /> Synthesized Deep-Search Findings
                            </span>
                            <span className="text-zinc-400">{m.deepSearchFindings.simulatedEvidenceCoordinates}</span>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#333]">
                            <div>
                              <span className="font-bold uppercase tracking-tighter block text-[7.5px] text-zinc-500">Target Controller/Hidden Society</span>
                              <span className="text-[10px] text-[#1a1a1a] font-serif italic font-bold">{m.deepSearchFindings.targetHiddenSociety}</span>
                            </div>
                            <div>
                              <span className="font-bold uppercase tracking-tighter block text-[7.5px] text-zinc-500">Estimated Core Revelation timeline</span>
                              <span className="text-[10px] text-red-700 font-bold">{m.deepSearchFindings.revelationTargetTimeline}</span>
                            </div>
                          </div>
                          
                          <div>
                            <span className="font-bold uppercase tracking-tighter block text-[7.5px] text-zinc-500">Systemic Impact of Direct Disclosure</span>
                            <p className="text-[9.5px] leading-normal text-[#1a1a1a] italic">{m.deepSearchFindings.revealedTruthImpact}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Speaking/generating placeholder element */}
            {(isLoading || isSpeaking) && (
              <div className="flex gap-4 items-start opacity-75 border-l-2 border-dashed border-zinc-300 pl-3 py-1">
                <div className="flex-1 space-y-2">
                  <div className="text-[8px] md:text-[9.5px] font-bold uppercase tracking-widest flex items-center gap-2 text-[#1A1A1A]">
                    {isLoading ? (
                      <span className="flex items-center gap-1">
                        Synthesizing Archives <span className="flex gap-1 ml-1"><span className="w-0.5 h-0.5 bg-[#1A1A1A] animate-bounce" /><span className="w-0.5 h-0.5 bg-[#1A1A1A] animate-bounce [animation-delay:0.2s]" /><span className="w-0.5 h-0.5 bg-[#1A1A1A] animate-bounce [animation-delay:0.4s]" /></span>
                      </span>
                    ) : (
                      <>Active: {PERSONAS[activePersonaIdx].name} ({PERSONAS[activePersonaIdx].role}) Vocalizing...</>
                    )}
                  </div>
                  <div className="h-0.5 w-36 bg-zinc-200 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-[#1A1A1A]" 
                      animate={{ x: ["-100%", "100%"] }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Control Deck */}
          <div className="mt-4 pt-4 border-t border-zinc-200 flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0">
            <div className="flex gap-3 w-full sm:w-auto">
              <button 
                onClick={toggleDebate}
                className={`flex-1 sm:flex-none px-8 py-3 font-bold text-[9px] md:text-[10px] uppercase tracking-[0.25em] transition-all shadow-sm active:scale-95 ${
                  isDebating 
                    ? 'border border-[#1A1A1A] text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white bg-transparent' 
                    : 'bg-[#1A1A1A] text-white hover:bg-neutral-800'
                }`}
              >
                {isDebating ? 'TERMINATE TRANSCODER' : 'INITIATE DEBATE'}
              </button>
              
              <button 
                onClick={resetDebate}
                className="flex-1 sm:flex-none px-6 py-3 border border-[#1A1A1A] text-[9.5px] font-bold uppercase tracking-[0.2em] opacity-45 hover:opacity-100 transition-opacity bg-transparent"
              >
                FLUSH CHAMBER
              </button>
            </div>

            <div className="text-right w-full sm:w-auto flex sm:flex-col justify-between items-center sm:items-end">
              <span className="text-[8px] uppercase font-bold opacity-50 block tracking-wider">Historical Revelation Level</span>
              <div className="text-lg md:text-2xl font-serif italic tracking-tighter">
                {Math.min(100, Math.floor(messages.length * 7.5))}% Unveiled
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Operational footer info */}
      <footer className="h-9 border-t border-[#1A1A1A] bg-white px-4 md:px-8 flex items-center justify-between text-[8px] md:text-[9.5px] font-bold tracking-[0.1em] uppercase z-20 shrink-0">
        <div className="flex gap-4 md:gap-8">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
            <span>Operational Integrity: </span>Stable
          </div>
          <span className="hidden sm:inline">Feed Type: Multi-Agent Sandbox</span>
          <span className="hidden md:inline text-zinc-400">Knowledge Matrices: Live Connected</span>
        </div>
        <div className="text-red-600 flex items-center gap-2">
          <motion.span 
            animate={{ opacity: [1, 0.5, 1] }} 
            transition={{ repeat: Infinity, duration: 2.2 }}
            className="text-[7.5px] md:text-[9px]"
          >
            {errorStatus || "CONCURRENT COGNITION ESTABLISHED (5 SYNTHS ACTIVE)"}
          </motion.span>
        </div>
      </footer>
    </div>
  );
}
