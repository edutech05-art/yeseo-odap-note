import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { normalizeFigureSpec } from "@/lib/math/normalizeFigureSpec";
import { validateFigureSpec } from "@/lib/math/validateFigure";
import { renderMathFigure, wrapTikzDocument } from "@/lib/math/renderMathFigure";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: NextRequest) {
  const { topic, count = 1 } = await req.json();

  if (!topic) {
    return NextResponse.json({ error: "topic is required" }, { status: 400 });
  }

  const systemPrompt = `
당신은 중학교 수학 문제 출제 전문가입니다.
요청된 주제에 맞는 수학 문제와 도형 스펙을 JSON으로만 반환하세요.

figureSpec 형식:
- 2D 도형: { "kind": "geometry2d", "figureType": "triangle"|"circle"|"quadrilateral", "points": {...}, "segments": [...], "labels": [...] }
- 3D 도형: { "kind": "solid3d", "solidType": "prism"|"cube"|"cuboid"|"pyramid"|"cylinder"|"cone"|"sphere", "base": {...}, "width": ..., "height": ..., "view": { "projection": "isometric"|"oblique", "hiddenLineStyle": "dashed"|"none" } }
- 도형이 필요 없으면 figureSpec을 null로 설정하세요.
`.trim();

  const userPrompt = `
주제: ${topic}
문제 수: ${count}

다음 JSON 배열 형식으로만 응답하세요:
[
  {
    "question": "문제 내용",
    "answer": "정답",
    "explanation": "풀이",
    "figureSpec": { ... } 또는 null
  }
]
`.trim();

  let rawContent = "";
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 3000,
      temperature: 0.7,
    });
    rawContent = response.choices[0].message.content ?? "";
  } catch (err) {
    const message = err instanceof Error ? err.message : "OpenAI 오류";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  const jsonMatch = rawContent.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    return NextResponse.json({ error: "GPT 응답 파싱 실패" }, { status: 500 });
  }

  let parsed: { question: string; answer: string; explanation: string; figureSpec: unknown }[];
  try {
    parsed = JSON.parse(jsonMatch[0]);
  } catch {
    return NextResponse.json({ error: "JSON 파싱 오류" }, { status: 500 });
  }

  const problems = parsed.map((item) => {
    // normalize → validate → render 순서를 반드시 거친다
    const { figure, warnings } = normalizeFigureSpec(item.figureSpec, item.question);
    const validation = validateFigureSpec(figure);

    let tikz: string | null = null;
    let tikzDocument: string | null = null;
    const figureErrors = [...validation.errors];

    if (validation.ok && figure) {
      try {
        tikz = renderMathFigure(figure);
        tikzDocument = wrapTikzDocument(tikz);
      } catch (err) {
        // 도형 실패 → 문제 텍스트는 살림, 도형만 null
        figureErrors.push(err instanceof Error ? err.message : "render 실패");
      }
    }

    return {
      question: item.question,
      answer: item.answer,
      explanation: item.explanation,
      tikz,
      tikzDocument,
      figureWarnings: [...warnings, ...validation.warnings],
      figureErrors,
    };
  });

  return NextResponse.json({ problems });
}
