'use client';

interface Concept {
  term: string;
  description: string;
}

interface ConceptSummaryProps {
  concepts: Concept[];
}

/**
 * 단원 핵심 개념 요약 카드 컴포넌트
 */
export default function ConceptSummary({ concepts }: ConceptSummaryProps) {
  if (!concepts.length) return null;

  return (
    <div className="card">
      <div className="card-title">
        <span className="card-icon">💡</span>
        핵심 개념 정리
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {concepts.map((concept, idx) => (
          <div key={idx} className="concept-item">
            <span className="concept-term">{concept.term}</span>
            <p className="concept-desc">{concept.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
