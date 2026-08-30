import { NextRequest, NextResponse } from 'next/server';
import { mapAndGradeAnswers } from '@/lib/gemini';
import { Question } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { images, questions } = body as { images: string[]; questions: Question[] };

    if (!images || !Array.isArray(images) || images.length === 0) {
      return NextResponse.json(
        { error: 'No answer sheet images provided.' },
        { status: 400 }
      );
    }

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json(
        { error: 'No questions provided for mapping.' },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Gemini API key not configured.' },
        { status: 500 }
      );
    }

    const result = await mapAndGradeAnswers(images, questions);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in map-answers API:', error);
    const message = error instanceof Error ? error.message : 'Failed to map answers';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
