'use client';

import { useState } from 'react';
import { GeneratedProblem, Subject } from '@/utils/openai';

interface GeneratedProblemsProps {
  problems: GeneratedProblem[];
  subject: Subject;
}

/**
 * 생성된 유사 문제 목록 컴포넌트
 */
export default function GeneratedProblems({ problems, subject }: GeneratedProblemsProps) {
  const [revealed, setRevealed] = useState<Set<number>>(new Set());

  /** 정답/해설 토글 */
  const toggleReveal = (number: number) => {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(number)) next.delete(number);
      else next.add(number);
      return next;
    });
  };

  if (!problems.length) return null;

  return (
    <div className="card">
      <div className="card-title">
        <span className="card-icon">📝</span>
        유사 문제 ({subject}) — {problems.length}문항
      </div>
      <div className="space-y-5">
        {problems.map((p) => (
          <div key={p.number} className="problem-item">
            <div className="problem-number">문제 {p.number}</div>
            <p className="problem-text">{p.question}</p>
            {p.options && p.options.length > 0 && (
              <ul className="options-list">
                {p.options.map((opt, i) => (
                  <li key={i} className="option-item">{opt}</li>
                ))}
              </ul>
            )}
            <button
              onClick={() => toggleReveal(p.number)}
              className="answer-toggle-btn"
            >
              {revealed.has(p.number) ? '정답 숨기기 ▲' : '정답 보기 ▼'}
            </button>
            {revealed.has(p.number) && (
              <div className="answer-box animate-fadeIn">
                <p className="answer-label">정답: <span className="answer-value">{p.answer}</span></p>
                <p className="explanation-text">{p.explanation}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
