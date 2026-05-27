'use client';

interface ProblemCountSelectorProps {
  count: number;
  onChange: (count: number) => void;
}

const COUNT_OPTIONS = [1, 2, 3];

/**
 * 생성할 문제 개수 선택 컴포넌트
 */
export default function ProblemCountSelector({ count, onChange }: ProblemCountSelectorProps) {
  return (
    <div className="flex items-center gap-3 flex-wrap justify-center">
      <span className="text-blue-800 font-semibold whitespace-nowrap">문제 개수</span>
      <div className="flex gap-2 flex-wrap justify-center">
        {COUNT_OPTIONS.map((option) => (
          <button
            key={option}
            onClick={() => onChange(option)}
            className={`count-btn ${count === option ? 'count-btn-active' : 'count-btn-inactive'}`}
          >
            {option}개
          </button>
        ))}
      </div>
    </div>
  );
}
