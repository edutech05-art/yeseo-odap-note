'use client';

import { Subject } from '@/utils/openai';

interface SubjectSelectorProps {
  selected: Subject | null;
  onSelect: (subject: Subject) => void;
}

const SUBJECTS: { value: Subject; emoji: string; color: string }[] = [
  { value: '국어', emoji: '📖', color: 'subject-korean' },
  { value: '영어', emoji: '🌐', color: 'subject-english' },
  { value: '수학', emoji: '📐', color: 'subject-math' },
  { value: '과학', emoji: '🔬', color: 'subject-science' },
  { value: '역사', emoji: '🏛️', color: 'subject-history' },
];

/**
 * 과목 선택 버튼 컴포넌트
 */
export default function SubjectSelector({ selected, onSelect }: SubjectSelectorProps) {
  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {SUBJECTS.map(({ value, emoji }) => (
        <button
          key={value}
          onClick={() => onSelect(value)}
          className={`subject-btn ${selected === value ? 'subject-btn-active' : 'subject-btn-inactive'}`}
        >
          <span className="text-xl">{emoji}</span>
          <span className="font-semibold tracking-wide">{value}</span>
        </button>
      ))}
    </div>
  );
}
