import React, { useState } from 'react';
import { 
  Code, Copy, Check, Sparkles, Send, 
  Cpu, ListChecks, Info, AlertCircle, Loader2
} from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import { cn } from '../../lib/utils';

interface GeneratedLogic {
  ladderIdea: string;
  pseudoLogic: string[];
  ioSuggestions: {
    type: 'Input' | 'Output';
    address: string;
    tag: string;
    description: string;
  }[];
  beginnerTip: string;
}

export const CodeGenerator: React.FC = () => {
  const [requirement, setRequirement] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GeneratedLogic | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generateLogic = async () => {
    if (!requirement.trim()) return;

    setIsGenerating(true);
    setError(null);

    try {
      const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      const response = await genAI.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{
          role: 'user',
          parts: [{
            text: `Generate Delta PLC (DVP series) logic for this requirement: "${requirement}". 
            Use Delta PLC conventions:
            - Inputs: X0, X1, etc.
            - Outputs: Y0, Y1, etc.
            - Auxiliary Relays: M0, M1, etc.
            - Timers: TMR T0 K100 (100ms base)
            - Counters: CNT C0 K10
            - Instructions: LD, LDI, AND, ANI, OR, ORI, OUT, SET, RST, etc.
            Provide a ladder logic visual idea (ASCII style), step-by-step pseudo logic, I/O suggestions, and a beginner-friendly tip specific to Delta PLC.`
          }]
        }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              ladderIdea: { type: Type.STRING, description: "ASCII-style ladder logic representation" },
              pseudoLogic: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Step-by-step logic description"
              },
              ioSuggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, enum: ["Input", "Output"] },
                    address: { type: Type.STRING },
                    tag: { type: Type.STRING },
                    description: { type: Type.STRING }
                  },
                  required: ["type", "address", "tag", "description"]
                }
              },
              beginnerTip: { type: Type.STRING, description: "A helpful tip for beginners" }
            },
            required: ["ladderIdea", "pseudoLogic", "ioSuggestions", "beginnerTip"]
          }
        }
      });

      const text = response.text;
      if (!text || typeof text !== 'string') {
        throw new Error("No valid response text received from AI.");
      }

      let data: GeneratedLogic;
      try {
        // Clean the text in case it has markdown blocks
        const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
        data = JSON.parse(cleanText);
      } catch (parseErr) {
        console.error("JSON Parse Error:", parseErr, "Raw text:", text);
        throw new Error("The AI returned an invalid response format. Please try again.");
      }
      
      setResult(data);
    } catch (err) {
      console.error("Generation error:", err);
      setError("Failed to generate logic. Please check your connection and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const textToCopy = `
Requirement: ${requirement}

Ladder Logic Idea:
${result.ladderIdea}

Pseudo Logic:
${result.pseudoLogic.map((step, i) => `${i + 1}. ${step}`).join('\n')}

I/O Suggestions:
${result.ioSuggestions.map(io => `${io.type} | ${io.address} | ${io.tag} | ${io.description}`).join('\n')}
    `.trim();

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full min-h-[600px] bg-[#E4E3E0]">
      {/* Header */}
      <div className="p-6 border-b border-[#141414] bg-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif italic text-3xl text-[#141414] font-bold">AI Code Generator</h2>
          <p className="text-xs text-[#141414]/70 uppercase tracking-widest mt-1 font-semibold">Natural Language to PLC Logic</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 border border-green-200 font-mono text-[10px] uppercase tracking-widest">
          <Sparkles className="w-3 h-3" /> Powered by Gemini
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 lg:p-10">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Input Section */}
          <div className="bg-white border-2 border-[#141414] p-6 shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] space-y-4">
            <div className="flex items-center gap-3 border-b-2 border-[#141414]/10 pb-2">
              <Code size={18} className="text-[#141414]/70" />
              <h3 className="font-mono text-xs uppercase tracking-widest font-bold text-[#141414]">Automation Requirement</h3>
            </div>
            <textarea 
              placeholder="e.g., A motor should start when START is pressed and stop when STOP is pressed or if an overload occurs. Use a latching circuit."
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              className="w-full h-32 p-4 bg-[#141414]/5 border-2 border-[#141414] font-mono text-sm font-medium focus:outline-none focus:ring-1 focus:ring-[#FF6321] resize-none placeholder:text-[#141414]/30"
            />
            <div className="flex justify-between items-center">
              <p className="font-mono text-[10px] text-[#141414]/60 uppercase font-bold">Try to be specific about inputs and outputs</p>
              <button 
                onClick={generateLogic}
                disabled={isGenerating || !requirement.trim()}
                className="flex items-center gap-2 px-6 py-3 bg-[#141414] text-white font-mono text-[10px] uppercase tracking-widest hover:bg-[#FF6321] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]"
              >
                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {isGenerating ? 'Generating...' : 'Generate Logic'}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 flex items-center gap-3 font-mono text-xs">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {/* Results Section */}
          {result && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-between items-center">
                <h3 className="font-serif italic text-2xl font-bold text-[#141414]">Generated Logic Solution</h3>
                <button 
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-4 py-2 border-2 border-[#141414] font-mono text-xs uppercase tracking-widest font-bold hover:bg-[#141414] hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied' : 'Copy Solution'}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Ladder Idea */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3 border-b-2 border-[#141414] pb-2">
                    <Cpu size={18} className="text-[#141414]/70" />
                    <h4 className="font-mono text-xs uppercase tracking-widest font-bold text-[#141414]">Ladder Logic Idea</h4>
                  </div>
                  <pre className="p-6 bg-[#141414] text-[#E4E3E0] font-mono text-sm leading-relaxed overflow-x-auto border-4 border-[#141414]/20 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)]">
                    <code className="font-bold">{result.ladderIdea}</code>
                  </pre>
                </div>

                {/* Pseudo Logic */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3 border-b-2 border-[#141414] pb-2">
                    <ListChecks size={18} className="text-[#141414]/70" />
                    <h4 className="font-mono text-xs uppercase tracking-widest font-bold text-[#141414]">Pseudo Logic Steps</h4>
                  </div>
                  <div className="space-y-3">
                    {result.pseudoLogic.map((step, i) => (
                      <div key={i} className="flex gap-4 p-4 bg-white border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]">
                        <span className="font-mono text-sm font-bold text-[#FF6321]">{i + 1}.</span>
                        <p className="font-mono text-sm leading-relaxed font-medium text-[#141414]">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* I/O Suggestions */}
              <div className="space-y-4">
                <div className="flex items-center gap-3 border-b-2 border-[#141414] pb-2">
                  <ListChecks size={18} className="text-[#141414]/70" />
                  <h4 className="font-mono text-xs uppercase tracking-widest font-bold text-[#141414]">I/O Mapping Suggestions</h4>
                </div>
                <div className="bg-white border-2 border-[#141414] overflow-hidden shadow-[8px_8px_0px_0px_rgba(20,20,20,0.1)]">
                  <table className="w-full border-collapse font-mono text-xs">
                    <thead>
                      <tr className="bg-[#141414] text-white uppercase tracking-widest">
                        <th className="p-4 text-left">Type</th>
                        <th className="p-4 text-left">Address</th>
                        <th className="p-4 text-left">Tag Name</th>
                        <th className="p-4 text-left">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-[#141414]/10">
                      {result.ioSuggestions.map((io, i) => (
                        <tr key={i} className="hover:bg-[#141414]/5 transition-colors">
                          <td className="p-4">
                            <span className={cn(
                              "px-3 py-1 rounded-full text-[10px] uppercase font-bold shadow-sm",
                              io.type === 'Input' ? "bg-blue-100 text-blue-800" : "bg-orange-100 text-orange-800"
                            )}>
                              {io.type}
                            </span>
                          </td>
                          <td className="p-4 font-bold text-[#141414]">{io.address}</td>
                          <td className="p-4 text-blue-700 font-bold">{io.tag}</td>
                          <td className="p-4 text-[#141414] font-medium">{io.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Beginner Tip */}
              <div className="p-6 bg-blue-50 border border-blue-200 flex gap-4 items-start">
                <Info className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div className="space-y-2">
                  <h5 className="font-mono text-[10px] uppercase tracking-widest font-bold text-blue-800">Beginner Engineering Tip</h5>
                  <p className="font-mono text-xs leading-relaxed text-blue-700 italic">
                    "{result.beginnerTip}"
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 bg-white border-t border-[#141414] flex items-center justify-center gap-2 font-mono text-[9px] uppercase tracking-widest text-[#141414]/40">
        <AlertCircle size={12} />
        <span>Generated logic should be verified by a qualified engineer before field implementation.</span>
      </div>
    </div>
  );
};
