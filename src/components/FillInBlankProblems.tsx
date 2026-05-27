'use client';

import { useState } from 'react';
import { FillInBlankProblem } from '@/utils/openai';

interface FillInBlankProblemsProps {
  problems: FillInBlankProblem[];
}

/**
 * 빈칸 채우기 문제 컴포넌트 (직접 입력 후 채점)
 */
export default function FillInBlankProblems({ problems }: FillInBlankProblemsProps) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);

  if (!problems.length) return null;

  /** 입력값 업데이트 */
  const handleChange = (number: number, value: string) => {
    setAnswers((prev) => ({ ...prev, [number]: value }));
    setChecked(false);
  };

  /** 채점 실행 */
  const checkAnswers = () => {
    const correct = problems.filter(
      (p) => answers[p.number]?.trim() === p.answer.trim()
    ).length;
    setScore(correct);
    setChecked(true);
  };

  /** 다시 풀기 */
  const resetAnswers = () => {
    setAnswers({});
    setChecked(false);
    setScore(0);
  };

  return (
    <div className="card">
      <div className="card-title">
        <span className="card-icon">✏️</span>
        빈칸 채우기 — {problems.length}문항
      </div>
      <div className="space-y-4">
        {problems.map((p) => {
          const userAnswer = answers[p.number] ?? '';
          const isCorrect = checked && userAnswer.trim() === p.answer.trim();
          const isWrong = checked && userAnswer.trim() !== p.answer.trim();
          return (
            <div key={p.number} className="fill-item">
              <span className="fill-number">{p.number}.</span>
              <div className="fill-content">
                <p className="fill-sentence">{p.sentence}</p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <input
                    type="text"
                    value={userAnswer}
                    onChange={(e) => handleChange(p.number, e.target.value)}
                    placeholder="정답 입력"
                    disabled={checked}
                    className={`fill-input ${isCorrect ? 'fill-correct' : ''} ${isWrong ? 'fill-wrong' : ''}`}
                  />
                  {isCorrect && <span className="result-correct">✓ 정답</span>}
                  {isWrong && (
                    <span className="result-wrong">✗ 오답 (정답: {p.answer})</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="fill-actions">
        {!checked ? (
          <button onClick={checkAnswers} className="check-btn">
            채점하기
          </button>
        ) : (
          <div className="flex items-center gap-4 flex-wrap">
            <div className="score-display">
              <span className="score-number">{score}</span>
              <span className="score-total"> / {problems.length}</span>
              <span className="score-label"> 정답</span>
            </div>
            <button onClick={resetAnswers} className="retry-btn">
              다시 풀기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
