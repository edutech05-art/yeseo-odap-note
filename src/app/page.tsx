'use client';

import { useState, useCallback } from 'react';
import SubjectSelector from '@/components/SubjectSelector';
import ImageUpload from '@/components/ImageUpload';
import ProblemCountSelector from '@/components/ProblemCountSelector';
import AnalysisResult from '@/components/AnalysisResult';
import { Subject, AnalysisResult as AnalysisResultType } from '@/utils/openai';
import BlueRoseSVG from '@/components/BlueRoseSVG';

export default function HomePage() {
  const [subject, setSubject] = useState<Subject | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [problemCount, setProblemCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResultType | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = useCallback((file: File) => {
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
    setError(null);
    setResult(null);
  }, []);

  const handleGenerate = async () => {
    if (!subject) { setError('과목을 선택해주세요.'); return; }
    if (!imageFile) { setError('문제 사진을 업로드해주세요.'); return; }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('subject', subject);
      formData.append('count', String(problemCount));

      const res = await fetch('/api/analyze', { method: 'POST', body: formData });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? '오류가 발생했습니다.');
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setImageFile(null);
    setImagePreview(null);
    setSubject(null);
    setError(null);
  };

  const canGenerate = !!subject && !!imageFile && !loading;

  return (
    <div className="relative min-h-screen">
      {/* 배경 장미 이미지 */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <img src="/blue-rose.webp" alt="" className="w-full h-full object-cover opacity-15" />
      </div>

      {/* 헤더 */}
      <header className="text-center pt-10 pb-6 px-4 relative z-10">
        <div className="text-3xl mb-1">🌹</div>
        <h1 className="site-title">김은아의 오답노트</h1>
        <div className="gold-divider" />
        <p className="site-subtitle">문제 사진을 올리면 AI가 유사 문제를 만들어드립니다</p>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="relative z-10 max-w-3xl mx-auto px-4 pb-16">
        {result ? (
          <AnalysisResult result={result} onReset={handleReset} />
        ) : (
          <>
            {/* 과목 선택 */}
            <div className="section-card">
              <div className="section-label">과목 선택</div>
              <SubjectSelector selected={subject} onSelect={setSubject} />
            </div>

            {/* 문제 사진 업로드 */}
            <div className="section-card">
              <div className="section-label">문제 사진 업로드</div>
              <ImageUpload onImageSelect={handleImageSelect} preview={imagePreview} />
            </div>

            {/* 문제 개수 선택 */}
            <div className="section-card">
              <div className="section-label">생성할 문제 개수</div>
              <ProblemCountSelector count={problemCount} onChange={setProblemCount} />
            </div>

            {/* 에러 메시지 */}
            {error && (
              <div className="error-box mb-4">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* 생성 버튼 */}
            {loading ? (
              <div className="section-card">
                <div className="flex flex-col items-center gap-4 py-6">
                  <div className="spinner" />
                  <p className="text-blue-700 font-semibold">AI가 문제를 분석하고 생성 중입니다…</p>
                  <p className="text-blue-400 text-sm">약 30~60초 소요될 수 있습니다</p>
                </div>
              </div>
            ) : (
              <button onClick={handleGenerate} disabled={!canGenerate} className="generate-btn">
                <span>🌸</span>
                문제 생성하기
                <span>🌸</span>
              </button>
            )}
          </>
        )}
      </main>

      {/* 푸터 */}
      <footer className="relative z-10 text-center text-xs text-blue-300 pb-8 tracking-widest">
        김은아의 오답노트 · Powered by GPT-4o Vision
      </footer>
    </div>
  );
}
