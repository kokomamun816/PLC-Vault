import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Save, 
  HelpCircle, 
  CheckCircle2,
  X,
  ChevronDown
} from 'lucide-react';
import { useApp } from '../../AppContext';
import { QuizQuestion, PublicTopic } from '../../types';
import { cn } from '../../lib/utils';
import { ToolService } from '../../services/toolService';

export const QuizManager: React.FC = () => {
  const { topics } = useApp();
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newQuestion, setNewQuestion] = useState<Partial<QuizQuestion>>({
    question: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
    explanation: ''
  });

  useEffect(() => {
    if (selectedTopic) {
      const unsubscribe = ToolService.subscribeToQuizQuestions(selectedTopic, setQuestions);
      return () => unsubscribe();
    }
  }, [selectedTopic]);

  const handleAddQuestion = async () => {
    if (!selectedTopic || !newQuestion.question) return;
    await ToolService.addQuizQuestion({
      topicId: selectedTopic,
      question: newQuestion.question!,
      options: newQuestion.options!,
      correctAnswer: newQuestion.correctAnswer!,
      explanation: newQuestion.explanation!
    });
    setIsAdding(false);
    setNewQuestion({
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      explanation: ''
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="font-serif italic text-xl text-[#141414]">Quiz Management</h3>
        <div className="relative w-full md:w-64">
          <select 
            value={selectedTopic || ''} 
            onChange={e => setSelectedTopic(e.target.value)}
            className="w-full appearance-none bg-white border border-[#141414]/10 px-4 py-2 pr-10 font-mono text-xs focus:outline-none focus:border-[#141414]"
          >
            <option value="">Select a Topic</option>
            {topics.map(topic => (
              <option key={topic.id} value={topic.id}>{topic.title}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#141414]/40 pointer-events-none" />
        </div>
      </div>

      {!selectedTopic ? (
        <div className="p-12 bg-white border border-[#141414]/10 text-center text-[#141414]/20">
          <HelpCircle size={48} className="mx-auto mb-4" />
          <p className="font-mono text-xs uppercase tracking-widest">Select a topic to manage its quiz questions</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h4 className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">
              Questions for: {topics.find(t => t.id === selectedTopic)?.title}
            </h4>
            <button 
              onClick={() => setIsAdding(true)}
              className="flex items-center gap-2 px-3 py-1.5 bg-[#141414] text-[#E4E3E0] font-mono text-[10px] uppercase tracking-wider hover:bg-[#141414]/90 transition-colors"
            >
              <Plus size={12} />
              Add Question
            </button>
          </div>

          {isAdding && (
            <div className="p-6 bg-[#141414]/5 border border-[#141414]/10 space-y-4">
              <div className="space-y-2">
                <label className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/60">Question Text</label>
                <textarea 
                  value={newQuestion.question}
                  onChange={e => setNewQuestion({ ...newQuestion, question: e.target.value })}
                  className="w-full px-3 py-2 border border-[#141414]/10 font-mono text-xs focus:outline-none focus:border-[#141414] h-20"
                  placeholder="Enter the question..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {newQuestion.options?.map((option, idx) => (
                  <div key={idx} className="space-y-2">
                    <label className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/60 flex items-center justify-between">
                      Option {idx + 1}
                      <input 
                        type="radio" 
                        name="correctAnswer" 
                        checked={newQuestion.correctAnswer === idx}
                        onChange={() => setNewQuestion({ ...newQuestion, correctAnswer: idx })}
                        className="accent-[#141414]"
                      />
                    </label>
                    <input 
                      type="text" 
                      value={option}
                      onChange={e => {
                        const newOptions = [...newQuestion.options!];
                        newOptions[idx] = e.target.value;
                        setNewQuestion({ ...newQuestion, options: newOptions });
                      }}
                      className="w-full px-3 py-2 border border-[#141414]/10 font-mono text-xs focus:outline-none focus:border-[#141414]"
                      placeholder={`Option ${idx + 1}`}
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <label className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/60">Explanation (Optional)</label>
                <textarea 
                  value={newQuestion.explanation}
                  onChange={e => setNewQuestion({ ...newQuestion, explanation: e.target.value })}
                  className="w-full px-3 py-2 border border-[#141414]/10 font-mono text-xs focus:outline-none focus:border-[#141414] h-16"
                  placeholder="Explain why the answer is correct..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button 
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 border border-[#141414]/10 font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414]/5 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddQuestion}
                  className="px-4 py-2 bg-[#141414] text-[#E4E3E0] font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414]/90 transition-colors"
                >
                  Save Question
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {questions.map((q, idx) => (
              <div key={q.id} className="p-4 bg-white border border-[#141414]/10 group hover:border-[#141414]/30 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[#141414] mb-4">
                      <span className="font-mono text-xs text-[#141414]/40 mr-2">{idx + 1}.</span>
                      {q.question}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className={cn(
                          "px-3 py-2 border font-mono text-[10px] flex items-center justify-between",
                          oIdx === q.correctAnswer ? "bg-green-50 border-green-200 text-green-700" : "bg-white border-[#141414]/5 text-[#141414]/60"
                        )}>
                          {opt}
                          {oIdx === q.correctAnswer && <CheckCircle2 size={12} />}
                        </div>
                      ))}
                    </div>
                  </div>
                  <button className="p-2 text-[#141414]/20 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
