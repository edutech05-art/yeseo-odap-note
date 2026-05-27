import { NextRequest, NextResponse } from 'next/server';
import { analyzeAndGenerate, Subject } from '@/utils/openai';
import logger from '@/utils/logger';

/**
 * 문제 이미지 분석 및 유사 문제 생성 API
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get('image') as File | null;
    const subject = formData.get('subject') as Subject | null;
    const countStr = formData.get('count') as string | null;

    if (!imageFile || !subject || !countStr) {
      return NextResponse.json(
        { error: '이미지, 과목, 문제 수는 필수 입력값입니다.' },
        { status: 400 }
      );
    }

    const problemCount = parseInt(countStr, 10);
    if (isNaN(problemCount) || problemCount < 1 || problemCount > 20) {
      return NextResponse.json(
        { error: '문제 수는 1~20 사이여야 합니다.' },
        { status: 400 }
      );
    }

    logger.info(`분석 요청 수신 - 과목: ${subject}, 파일: ${imageFile.name}, 크기: ${imageFile.size}bytes`);

    const arrayBuffer = await imageFile.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');

    const result = await analyzeAndGenerate(base64, subject, problemCount);

    logger.info('분석 및 문제 생성 완료');
    return NextResponse.json(result);
  } catch (error) {
    logger.error('분석 API 오류', error);
    const message = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
