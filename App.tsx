
import React, { useState, useRef } from 'react';
import { SyncState, QuizResponse, SyncAnalysis } from './types';
import { QUESTIONS } from './constants';
import { analyzeMindBrainSync, generateAnalysisSpeech } from './services/geminiService';
import SyncGauge from './components/SyncGauge';

// Audio decoding utilities
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const buffer = ctx.createBuffer(1, dataInt16.length, sampleRate);
  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < dataInt16.length; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  return buffer;
}

const App: React.FC = () => {
  const [state, setState] = useState<SyncState>(SyncState.IDLE);
  const [responses, setResponses] = useState<QuizResponse>({});
  const [analysis, setAnalysis] = useState<SyncAnalysis | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  const startQuiz = () => {
    setResponses({});
    setCurrentQuestionIndex(0);
    setState(SyncState.QUIZ);
    setError(null);
  };

  const handleAnswer = (value: number) => {
    const questionId = QUESTIONS[currentQuestionIndex].id;
    const newResponses = { ...responses, [questionId]: value };
    setResponses(newResponses);

    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      performAnalysis(newResponses);
    }
  };

  const performAnalysis = async (finalResponses: QuizResponse) => {
    setState(SyncState.ANALYZING);
    try {
      const result = await analyzeMindBrainSync(finalResponses);
      setAnalysis(result);
      setState(SyncState.RESULT);
    } catch (err) {
      console.error(err);
      setError("Synchronization failed. Neural pathways blocked.");
      setState(SyncState.IDLE);
    }
  };

  const playAnalysisSpeech = async () => {
    if (!analysis || isSpeaking) return;
    setIsSpeaking(true);
    try {
      const speechText = `Your mind-brain sync is at ${analysis.syncPercentage} percent. ${analysis.status}. ${analysis.relationshipExplanation}. My recommendation: ${analysis.recoveryStrategies[0].action}`;
      const base64 = await generateAnalysisSpeech(speechText);
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      const audioData = decodeBase64(base64);
      const audioBuffer = await decodeAudioData(audioData, audioContextRef.current, 24000);
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => setIsSpeaking(false);
      source.start();
    } catch (err) {
      console.error(err);
      setIsSpeaking(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center relative overflow-hidden pb-12 bg-[#020617] text-slate-100 selection:bg-indigo-500/30">
      {/* Background Ambience */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
      <div className="absolute -top-48 -left-48 w-[500px] h-[500px] bg-indigo-900/10 rounded-full blur-[120px] animate-pulse-slow"></div>
      <div className="absolute top-1/2 -right-48 w-[400px] h-[400px] bg-purple-900/10 rounded-full blur-[120px] animate-pulse-slow"></div>

      {/* Navigation */}
      <nav className="w-full px-8 py-8 flex justify-between items-center z-20 max-w-6xl">
        <div className="flex items-center gap-4 group cursor-pointer" onClick={() => setState(SyncState.IDLE)}>
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.3)] group-hover:scale-105 transition-transform">
            <i className="fa-solid fa-microchip text-white text-xl"></i>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-display font-black tracking-tight leading-none">Mind-o-meter</span>
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mt-1">Neuro-Sync Diagnostic</span>
          </div>
        </div>
        <div className="hidden lg:flex items-center gap-8 text-xs font-bold uppercase tracking-widest text-slate-500">
          <button className="hover:text-indigo-400 transition-colors">Neural Basis</button>
          <button className="hover:text-indigo-400 transition-colors">Philosophy</button>
          <button className="bg-indigo-500/10 text-indigo-400 px-4 py-2 rounded-lg border border-indigo-500/20">v2.0 Beta</button>
        </div>
      </nav>

      <main className="flex-1 w-full max-w-5xl px-6 flex flex-col items-center z-10 py-8">
        
        {state === SyncState.IDLE && (
          <div className="w-full max-w-4xl animate-fadeIn space-y-24">
            <div className="text-center">
              <h1 className="text-6xl md:text-8xl font-display font-black mb-8 leading-[0.9] tracking-tighter">
                UNIFY YOUR <br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400">
                  CONSCIOUSNESS
                </span>
              </h1>
              <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed font-medium">
                The Mind is your software. The Brain is your hardware. 
                Are they running in harmony? Discover your synchronization index and recover your mental clarity.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <button 
                  onClick={startQuiz}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-5 rounded-2xl text-xl font-bold transition-all shadow-[0_0_40px_rgba(79,70,229,0.2)] hover:-translate-y-1 active:scale-95 group"
                >
                  Begin Neural Scan
                  <i className="fa-solid fa-wave-square ml-3 animate-pulse"></i>
                </button>
                <button className="glass px-10 py-5 rounded-2xl text-xl font-bold hover:bg-white/5 transition-all border border-white/5">
                  How it works
                </button>
              </div>
            </div>

            {/* Educational Section: The Relation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center border-t border-white/5 pt-24">
              <div>
                <h2 className="text-3xl font-display font-bold mb-6">The Mind-Brain Relation</h2>
                <div className="space-y-4 text-slate-400">
                  <p>
                    <strong className="text-indigo-400">The Brain (Hardware):</strong> The physical organ composed of roughly 86 billion neurons. It handles electrical signals, chemical releases, and biological survival.
                  </p>
                  <p>
                    <strong className="text-purple-400">The Mind (Software):</strong> The stream of consciousness, thoughts, feelings, and identity. It is the "User Interface" of your biological machine.
                  </p>
                  <p>
                    <strong className="text-white underline decoration-indigo-500/50">Synchronization:</strong> When the mind's intentions match the brain's physiological state, you experience flow, clarity, and vitality. Dissonance leads to "Brain Fog" and burnout.
                  </p>
                </div>
              </div>
              <div className="relative aspect-square glass rounded-[3rem] p-12 flex items-center justify-center group overflow-hidden">
                 <div className="absolute inset-0 bg-indigo-500/5 group-hover:bg-indigo-500/10 transition-colors"></div>
                 <i className="fa-solid fa-brain text-[120px] text-indigo-500/20 group-hover:scale-110 transition-transform duration-1000"></i>
                 <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-3/4 h-3/4 border border-indigo-500/20 rounded-full animate-[spin_10s_linear_infinite]"></div>
                    <div className="absolute w-2/3 h-2/3 border border-purple-500/20 rounded-full animate-[spin_15s_linear_infinite_reverse]"></div>
                 </div>
              </div>
            </div>
          </div>
        )}

        {state === SyncState.QUIZ && (
          <div className="w-full max-w-2xl glass p-10 md:p-14 rounded-[3rem] border-indigo-500/20 shadow-2xl relative">
             <div className="flex justify-between items-center mb-10">
                <span className="px-4 py-1.5 bg-indigo-500/10 text-indigo-400 rounded-full text-xs font-black uppercase tracking-[0.2em]">
                  Diagnostic Probe {currentQuestionIndex + 1}
                </span>
                <span className="text-xs font-mono text-slate-500">{Math.round(((currentQuestionIndex + 1) / QUESTIONS.length) * 100)}%</span>
             </div>
             
             <h2 className="text-3xl font-bold mb-10 leading-tight">
               {QUESTIONS[currentQuestionIndex].text}
             </h2>

             <div className="space-y-4">
               {QUESTIONS[currentQuestionIndex].options.map((option, idx) => (
                 <button
                   key={idx}
                   onClick={() => handleAnswer(option.value)}
                   className="w-full p-6 text-left glass hover:bg-indigo-500/10 hover:border-indigo-500/40 rounded-[1.5rem] transition-all flex items-center justify-between group"
                 >
                   <span className="font-semibold text-lg text-slate-300 group-hover:text-white transition-colors">{option.label}</span>
                   <div className="w-8 h-8 rounded-full border border-slate-700 flex items-center justify-center group-hover:bg-indigo-500 group-hover:border-indigo-500 transition-all">
                      <i className="fa-solid fa-arrow-right text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"></i>
                   </div>
                 </button>
               ))}
             </div>

             <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-12">
               <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${((currentQuestionIndex + 1) / QUESTIONS.length) * 100}%` }} />
             </div>
          </div>
        )}

        {state === SyncState.ANALYZING && (
          <div className="text-center py-20">
             <div className="w-32 h-32 relative mx-auto mb-10">
                <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-transparent border-t-indigo-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                   <i className="fa-solid fa-microchip text-indigo-400 text-3xl animate-pulse"></i>
                </div>
             </div>
             <h2 className="text-4xl font-display font-black mb-4">Neural Mapping...</h2>
             <p className="text-slate-500 font-mono text-sm tracking-widest uppercase">Cross-referencing hardware latency with conscious intent</p>
          </div>
        )}

        {state === SyncState.RESULT && analysis && (
          <div className="w-full animate-fadeIn max-w-5xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: The Dashboard */}
              <div className="lg:col-span-4 space-y-6">
                <div className="glass p-8 rounded-[2.5rem] text-center border-indigo-500/30 bg-indigo-500/5 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-4">
                      <button 
                        onClick={playAnalysisSpeech}
                        disabled={isSpeaking}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isSpeaking ? 'bg-indigo-500 text-white animate-pulse' : 'bg-white/10 text-white hover:bg-indigo-500'}`}
                        title="Listen to Consultation"
                      >
                        <i className={`fa-solid ${isSpeaking ? 'fa-volume-high' : 'fa-play'}`}></i>
                      </button>
                   </div>
                   <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-8">System Sync Score</h3>
                   <SyncGauge value={analysis.syncPercentage} />
                   <div className="mt-8">
                     <p className="text-3xl font-display font-black text-white">{analysis.status}</p>
                     <p className="text-xs text-slate-500 font-mono mt-4 uppercase tracking-widest">Latency Focus: {analysis.brainRegionFocus}</p>
                   </div>
                </div>

                <div className="glass p-8 rounded-[2rem] border-white/5">
                   <h3 className="text-sm font-bold mb-4 flex items-center gap-3 text-indigo-400 uppercase tracking-widest">
                     <i className="fa-solid fa-dna"></i>
                     Neural Context
                   </h3>
                   <p className="text-sm text-slate-400 leading-relaxed font-medium">
                     {analysis.scientificContext}
                   </p>
                </div>
              </div>

              {/* Right Column: Detailed Breakdown */}
              <div className="lg:col-span-8 space-y-6">
                <div className="glass p-10 rounded-[2.5rem] border-white/5">
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-display font-bold flex items-center gap-3">
                      <i className="fa-solid fa-network-wired text-purple-400"></i>
                      The Mind-Brain Synthesis
                    </h2>
                  </div>
                  
                  <div className="space-y-8">
                    <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                      <h4 className="text-xs font-black text-indigo-400 uppercase tracking-[0.2em] mb-3">Sync Relationship Analysis</h4>
                      <p className="text-slate-200 text-lg leading-relaxed">
                        {analysis.relationshipExplanation}
                      </p>
                    </div>

                    <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                      <h4 className="text-xs font-black text-purple-400 uppercase tracking-[0.2em] mb-3">Conscious Archetype</h4>
                      <p className="text-slate-300 italic">
                        "{analysis.cognitiveProfile}"
                      </p>
                    </div>
                  </div>
                </div>

                {/* Recovery Protocol Section */}
                <div className="glass p-10 rounded-[2.5rem] border-emerald-500/20 bg-emerald-500/5">
                  <h2 className="text-2xl font-display font-bold mb-8 flex items-center gap-3">
                    <i className="fa-solid fa-notes-medical text-emerald-400"></i>
                    Recovery Protocol
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {analysis.recoveryStrategies.map((item, idx) => (
                      <div key={idx} className="bg-[#020617]/50 p-6 rounded-3xl border border-white/5 group hover:border-emerald-500/30 transition-all">
                        <div className="flex items-center gap-4 mb-3">
                          <span className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-xs font-bold">
                            0{idx + 1}
                          </span>
                          <h4 className="font-bold text-white">{item.title}</h4>
                        </div>
                        <p className="text-xs text-slate-400 mb-4 leading-relaxed">{item.description}</p>
                        <div className="pt-4 border-t border-white/5">
                           <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Target Action:</p>
                           <p className="text-sm font-semibold text-slate-200 mt-1">{item.action}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button 
                    onClick={startQuiz}
                    className="mt-10 w-full bg-white text-slate-950 font-black py-5 rounded-2xl text-lg hover:bg-slate-200 transition-all uppercase tracking-widest shadow-xl"
                  >
                    Run Fresh Scan
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Futuristic Footer */}
      <footer className="w-full max-w-6xl px-8 pt-12 border-t border-white/5 mt-20 flex flex-col md:flex-row justify-between items-center gap-8 z-10">
        <div className="text-center md:text-left">
          <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.4em]">Mind-o-meter Neural Engine v2.4.1</p>
          <p className="text-[10px] text-slate-700 mt-1 italic uppercase tracking-widest">Mapping the ghost in the biological machine.</p>
        </div>
        <div className="flex gap-8">
          <a href="#" className="text-slate-600 hover:text-white transition-colors"><i className="fa-brands fa-discord"></i></a>
          <a href="#" className="text-slate-600 hover:text-white transition-colors"><i className="fa-brands fa-x-twitter"></i></a>
          <a href="#" className="text-slate-600 hover:text-white transition-colors"><i className="fa-solid fa-circle-nodes"></i></a>
        </div>
      </footer>
    </div>
  );
};

export default App;
