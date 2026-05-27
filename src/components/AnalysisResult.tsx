'use client';

import { AnalysisResult as AnalysisResultType } from '@/utils/openai';
import ConceptSummary from './ConceptSummary';
import GeneratedProblems from './GeneratedProblems';
import FillInBlankProblems from './FillInBlankProblems';

interface AnalysisResultProps {
  result: AnalysisResultType;
  onReset: () => void;
}

/**
 * AI 분석 결과 전체 컴포넌트
 */
export default function AnalysisResult({ result, onReset }: AnalysisResultProps) {
  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 헤더 */}
      <div className="result-header">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="subject-badge">{result.subject}</span>
              <span className="text-blue-300">|</span>
              <span className="text-blue-100 text-sm">{result.topic}</span>
            </div>
            <h2 className="text-2xl font-bold text-white font-serif">문제 분석 결과</h2>
          </div>
          <button onClick={onReset} className="reset-btn">
            새 문제 분석
          </button>
        </div>
        <p className="mt-3 text-blue-100 text-sm leading-relaxed">{result.analysis}</p>
      </div>

      {/* 핵심 개념 */}
      <ConceptSummary concepts={result.keyConcepts} />

      {/* 생성된 유사 문제 */}
      <GeneratedProblems problems={result.generatedProblems} subject={result.subject} />

      {/* 빈칸 채우기 */}
      <FillInBlankProblems problems={result.fillInBlank} />
    </div>
  );
}
