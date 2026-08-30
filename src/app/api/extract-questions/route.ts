import { NextRequest, NextResponse } from 'next/server';
import { extractQuestions } from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { images } = body as { images: string[] };

    if (!images || !Array.isArray(images) || images.length === 0) {
      return NextResponse.json(
        { error: 'No images provided. Please upload a question paper.' },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Gemini API key not configured. Please set GEMINI_API_KEY environment variable.' },
        { status: 500 }
      );
    }

    const questions = await extractQuestions(images);

    if (!questions || questions.length === 0) {
      return NextResponse.json(
        { error: 'No questions could be extracted from the uploaded document. Please check the file.' },
        { status: 422 }
      );
    }

    return NextResponse.json({ questions });
  } catch (error) {
    console.error('Error in extract-questions API:', error);
    const message = error instanceof Error ? error.message : 'Failed to extract questions';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
