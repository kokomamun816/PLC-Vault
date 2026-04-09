import React, { useState } from 'react';
import { BookOpen, CheckCircle2, XCircle, ChevronRight, RotateCcw, Trophy, Target, HelpCircle } from 'lucide-react';

const QUESTIONS = [
  {
    id: 1,
    question: "In Delta PLC (DVP Series), which address prefix is used for external inputs?",
    options: ["I", "X", "DI", "IN"],
    correct: 1,
    explanation: "Delta PLC uses 'X' for external physical inputs (e.g., X0, X1)."
  },
  {
    id: 2,
    question: "What is the result of the instruction 'TMR T0 K100' if the time base is 100ms?",
    options: ["1 second", "10 seconds", "100 seconds", "1 minute"],
    correct: 1,
    explanation: "100 * 100ms = 10,000ms = 10 seconds."
  },
  {
    id: 3,
    question: "Which special auxiliary relay is 'Always ON' in Delta PLCs?",
    options: ["M1000", "M1001", "M1002", "M1013"],
    correct: 0,
    explanation: "M1000 is the 'Always ON' monitor bit. M1001 is Always OFF, M1002 is Initial Pulse, and M1013 is 1s Clock."
  },
  {
    id: 4,
    question: "To latch an output Y0 in Delta logic, which instruction pair is commonly used?",
    options: ["LATCH/UNLATCH", "SET/RST", "KEEP/RESET", "ON/OFF"],
    correct: 1,
    explanation: "SET Y0 turns the output ON permanently until a RST Y0 instruction is executed."
  },
  {
    id: 5,
    question: "What is the numbering system used for Delta X and Y addresses?",
    options: ["Decimal", "Hexadecimal", "Octal", "Binary"],
    correct: 2,
    explanation: "X and Y addresses in Delta DVP series use the Octal system (0-7, 10-17, etc.)."
  }
];

export const PracticeMode: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = QUESTIONS[currentIdx];

  const handleAnswer = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    setShowResult(true);
    if (idx === current.correct) setScore(s => s + 1);
  };

  const next = () => {
    if (currentIdx < QUESTIONS.length - 1) {
      setCurrentIdx(c => c + 1);
      setSelected(null);
      setShowResult(false);
    } else {
      setFinished(true);
    }
  };

  const reset = () => {
    setCurrentIdx(0);
    setSelected(null);
    setShowResult(false);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const percentage = (score / QUESTIONS.length) * 100;
    return (
      <div className="p-12 text-center space-y-8 font-mono animate-in zoom-in duration-300">
        <div className="w-32 h-32 bg-[#141414] text-[#FF6321] rounded-full flex items-center justify-center mx-auto shadow-[8px_8px_0px_0px_rgba(255,99,33,0.2)]">
          <Trophy className="w-16 h-16" />
        </div>
        <div className="space-y-2">
          <h2 className="font-serif italic text-5xl text-[#141414]">Quiz Complete</h2>
          <p className="text-xl font-bold text-[#141414]/60">Performance: {percentage}%</p>
        </div>
        
        <div className="max-w-md mx-auto grid grid-cols-2 gap-4">
          <div className="p-6 bg-white border-2 border-[#141414] flex flex-col items-center">
            <span className="text-[10px] uppercase text-[#141414]/40">Correct</span>
            <span className="text-3xl font-bold text-green-600">{score}</span>
          </div>
          <div className="p-6 bg-white border-2 border-[#141414] flex flex-col items-center">
            <span className="text-[10px] uppercase text-[#141414]/40">Total</span>
            <span className="text-3xl font-bold">{QUESTIONS.length}</span>
          </div>
        </div>

        <button 
          onClick={reset}
          className="flex items-center gap-3 mx-auto bg-[#141414] text-white px-10 py-5 text-xs uppercase tracking-[0.2em] font-bold hover:bg-[#FF6321] transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
        >
          <RotateCcw className="w-4 h-4" /> Restart Training
        </button>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-12 font-mono">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-[#141414] text-white">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-serif italic text-3xl text-[#141414] font-bold">Delta Logic Quiz</h2>
            <p className="text-xs text-[#141414]/70 uppercase tracking-widest font-semibold">Knowledge Assessment Module</p>
          </div>
        </div>
        <div className="px-6 py-3 bg-white border-2 border-[#141414] text-sm font-bold shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
          Q: {currentIdx + 1} / {QUESTIONS.length}
        </div>
      </div>

      <div className="w-full h-2 bg-[#141414]/5 rounded-full overflow-hidden border border-[#141414]/10">
        <div 
          className="h-full bg-[#FF6321] transition-all duration-700 ease-out"
          style={{ width: `${((currentIdx + 1) / QUESTIONS.length) * 100}%` }}
        ></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-4">
            <span className="text-xs uppercase tracking-widest text-[#FF6321] font-bold">Question {currentIdx + 1}</span>
            <h3 className="font-serif italic text-3xl leading-tight text-[#141414] font-bold">{current.question}</h3>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {current.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleAnswer(i)}
                disabled={selected !== null}
                className={`p-6 text-left border-2 transition-all text-sm flex items-center justify-between group ${
                  selected === null ? 'border-[#141414] hover:bg-[#141414]/5 hover:translate-x-2' :
                  i === current.correct ? 'border-green-600 bg-green-50 text-green-700' :
                  selected === i ? 'border-red-500 bg-red-50 text-red-700' : 'border-[#141414]/20 opacity-50'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className={`w-6 h-6 border-2 flex items-center justify-center text-[10px] font-bold ${selected === i ? 'bg-current text-white' : 'border-[#141414]'}`}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="font-bold text-base">{opt}</span>
                </div>
                {selected !== null && i === current.correct && <CheckCircle2 className="w-5 h-5" />}
                {selected === i && i !== current.correct && <XCircle className="w-5 h-5" />}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          {showResult ? (
            <div className="bg-[#141414] text-white p-8 space-y-6 shadow-[12px_12px_0px_0px_rgba(255,99,33,1)] animate-in slide-in-from-right duration-500">
              <div className="flex items-center gap-3 text-[#FF6321]">
                <HelpCircle className="w-5 h-5" />
                <h4 className="text-xs uppercase tracking-widest font-bold">Logic Explanation</h4>
              </div>
              <p className="text-sm leading-relaxed opacity-100 font-medium">{current.explanation}</p>
              <button 
                onClick={next}
                className="w-full flex items-center justify-center gap-3 bg-white text-[#141414] py-5 text-xs uppercase font-bold tracking-[0.2em] hover:bg-[#FF6321] hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
              >
                {currentIdx < QUESTIONS.length - 1 ? 'Next Challenge' : 'Finish Quiz'} <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="h-full border-2 border-dashed border-[#141414]/20 flex flex-col items-center justify-center p-12 text-center space-y-4">
              <HelpCircle className="w-12 h-12 text-[#141414]/10" />
              <p className="text-[10px] uppercase tracking-widest text-[#141414]/40">Select an answer to see the explanation</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
