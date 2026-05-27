import OpenAI from 'openai';
import logger from './logger';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/** 과목 타입 */
export type Subject = '국어' | '영어' | '수학' | '과학' | '역사';

/** 생성된 문제 타입 */
export interface GeneratedProblem {
  number: number;
  question: string;
  options?: string[];
  answer: string;
  explanation: string;
}

/** 빈칸 문제 타입 */
export interface FillInBlankProblem {
  number: number;
  sentence: string;
  answer: string;
}

/** 분석 결과 타입 */
export interface AnalysisResult {
  subject: Subject;
  topic: string;
  analysis: string;
  keyConcepts: { term: string; description: string }[];
  generatedProblems: GeneratedProblem[];
  fillInBlank: FillInBlankProblem[];
}

/**
 * 이미지를 분석하고 유사 문제를 생성합니다.
 */
export async function analyzeAndGenerate(
  base64Image: string,
  subject: Subject,
  problemCount: number
): Promise<AnalysisResult> {
  logger.info(`이미지 분석 시작 - 과목: ${subject}, 문제 수: ${problemCount}`);

  const subjectGuide: Record<Subject, string> = {
    국어: '문학, 문법, 독해, 화법, 작문 등의 국어 영역',
    영어: '문법, 독해, 어휘, 회화 등의 영어 영역',
    수학: '수와 연산, 방정식, 함수, 도형, 통계 등의 수학 영역',
    과학: '물리, 화학, 생물, 지구과학 등의 과학 영역',
    역사: '한국사, 세계사 등의 역사 영역',
  };

  const prompt = `
당신은 중학교 ${subject} 전문 교사입니다. ${subjectGuide[subject]}에 정통합니다.

아래 이미지는 중학교 ${subject} 시험 문제입니다. 다음 작업을 JSON 형식으로 수행해주세요.

1. **문제 분석**: 이미지의 문제가 다루는 주제와 개념을 파악하세요.
2. **유사 문제 생성**: 동일 주제의 유사한 문제를 ${problemCount}개 생성하세요.
3. **핵심 개념 정리**: 관련 단원의 핵심 개념을 5~7개 정리하세요.
4. **빈칸 문제 생성**: 관련 개념을 다루는 빈칸 채우기 문제 10개를 생성하세요.

반드시 아래 JSON 구조로만 응답하세요 (추가 텍스트 없이):
{
  "topic": "문제의 주제/단원명",
  "analysis": "이 문제가 다루는 개념과 유형에 대한 설명 (2~3문장)",
  "keyConcepts": [
    { "term": "핵심 용어", "description": "개념 설명" }
  ],
  "generatedProblems": [
    {
      "number": 1,
      "question": "문제 내용",
      "options": ["①선택지1", "②선택지2", "③선택지3", "④선택지4", "⑤선택지5"],
      "answer": "정답 (예: ③)",
      "explanation": "해설"
    }
  ],
  "fillInBlank": [
    {
      "number": 1,
      "sentence": "( )에 해당하는 내용이 포함된 문장 형태",
      "answer": "정답"
    }
  ]
}

단답형이나 서술형 문제는 options를 빈 배열([])로 설정하세요.
모든 내용은 중학교 수준에 맞게 작성하세요.
`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: {
              url: `data:image/jpeg;base64,${base64Image}`,
              detail: 'high',
            },
          },
          {
            type: 'text',
            text: prompt,
          },
        ],
      },
    ],
    max_tokens: 4000,
    temperature: 0.7,
  });

  const content = response.choices[0].message.content ?? '';
  logger.info('OpenAI 응답 수신 완료');
  logger.debug('응답 원문:', content);

  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    logger.error('JSON 파싱 실패', content);
    throw new Error('AI 응답을 파싱하는 데 실패했습니다.');
  }

  const parsed = JSON.parse(jsonMatch[0]);

  return {
    subject,
    topic: parsed.topic,
    analysis: parsed.analysis,
    keyConcepts: parsed.keyConcepts ?? [],
    generatedProblems: parsed.generatedProblems ?? [],
    fillInBlank: parsed.fillInBlank ?? [],
  };
}
