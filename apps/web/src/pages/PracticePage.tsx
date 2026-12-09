import { useEffect, useState } from 'react';
import type { PracticeQuestion } from '@organic/shared-types';
import { webApi } from '../services/api';

export default function PracticePage() {
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    webApi
      .getQuestions()
      .then((d) => setQuestions(d.items))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="h-48 animate-pulse rounded-xl bg-slate-200" />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-[#0F2557]">JEE &amp; NEET Practice Questions</h1>
      {questions.map((q, idx) => {
        const picked = answers[q.questionId];
        return (
          <div key={q.questionId} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-blue-700">
              <span>Q{idx + 1} • {q.questionType.replace(/_/g, ' ')}</span>
              <span>{q.examType} • {q.difficulty}</span>
            </div>
            <p className="mt-2 whitespace-pre-line font-medium text-slate-900">{q.question}</p>
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              {q.options.map((opt, optIdx) => {
                const isSelected = picked === optIdx;
                const isCorrect = optIdx === q.correctAnswer;
                let cls = 'border-slate-200 bg-slate-50 hover:bg-slate-100';
                if (picked !== undefined) {
                  if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                  else if (isSelected) cls = 'border-red-500 bg-red-50 text-red-900';
                }
                return (
                  <button
                    key={optIdx}
                    onClick={() => setAnswers((p) => ({ ...p, [q.questionId]: optIdx }))}
                    className={`rounded-lg border px-3 py-2 text-left text-sm font-medium ${cls}`}
                  >
                    {String.fromCharCode(65 + optIdx)}. {opt}
                  </button>
                );
              })}
            </div>
            {picked !== undefined && (
              <p className="mt-3 rounded-lg bg-slate-100 p-3 text-xs text-slate-700">
                <span className="font-bold">Explanation:</span> {q.explanation}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
