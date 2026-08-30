import { GoogleGenerativeAI } from '@google/generative-ai';
import { Question } from '@/types';

const MODEL_NAMES = ['gemini-3.6-flash', 'gemini-3.7-flash', 'gemini-3.5-flash', 'gemini-flash-latest'];

export async function extractQuestions(pageImages: string[]): Promise<Question[]> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

  const imageParts = pageImages.map((img) => ({
    inlineData: {
      data: img.replace(/^data:image\/\w+;base64,/, ''),
      mimeType: 'image/jpeg' as const,
    },
  }));

  const prompt = `You are analyzing exam / question paper images. Extract EVERY question in the exact printed order.

RULES:
- Extract ALL questions visible across all pages
- Treat labelled sub-parts as SEPARATE questions (e.g., "11(a)" and "11(b)" are two separate entries)
- Preserve the original question numbering exactly as written
- Include marks/points if specified for each question
- Extract the COMPLETE question text
- If marks are not explicitly stated, estimate based on question complexity (default to 2 marks)
- Generate a unique id for each question: "q" + number + subpart (e.g., "q1", "q11a", "q11b")
- Look carefully for ALL sub-parts — they may be indented, lettered (a,b,c), or numbered (i,ii,iii)

Return JSON with this EXACT structure:
{
  "questions": [
    {
      "id": "q1",
      "number": "1",
      "subPart": null,
      "text": "Full question text here",
      "maxMarks": 2
    },
    {
      "id": "q11a",
      "number": "11",
      "subPart": "a",
      "text": "Question 11(a) full text here",
      "maxMarks": 3
    }
  ]
}`;

  let lastError: Error | null = null;

  for (const modelName of MODEL_NAMES) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      });

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const result = await model.generateContent([prompt, ...imageParts]);
          const response = result.response;
          const text = response.text();

          try {
            const parsed = JSON.parse(text);
            return parsed.questions || [];
          } catch {
            const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[1] || jsonMatch[0]);
              return parsed.questions || [];
            }
            throw new Error('Failed to parse questions from AI response');
          }
        } catch (err) {
          lastError = err instanceof Error ? err : new Error(String(err));
          if (attempt < 1 && !lastError.message.includes('404')) {
            await new Promise(resolve => setTimeout(resolve, 1500));
          } else {
            break;
          }
        }
      }
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      continue;
    }
  }

  throw lastError || new Error('Failed to extract questions after trying all models');
}

export async function mapAndGradeAnswers(
  answerSheetImages: string[],
  questions: Question[]
): Promise<{
  answers: Array<{
    questionId: string;
    questionNumber: string;
    questionSubPart: string | null;
    answerText: string;
    pageNumbers: number[];
    boundingBoxes: Array<{
      page: number;
      xMin: number;
      yMin: number;
      xMax: number;
      yMax: number;
    }>;
    status: 'answered' | 'unanswered' | 'unmatched';
    marksAwarded: number;
    maxMarks: number;
    isCorrect: boolean | null;
    feedback: string;
  }>;
  unmatchedContent: Array<{
    description: string;
    pageNumbers: number[];
    boundingBoxes: Array<{
      page: number;
      xMin: number;
      yMin: number;
      xMax: number;
      yMax: number;
    }>;
  }>;
  summary: {
    totalMarks: number;
    maxMarks: number;
    percentage: number;
    questionsAnswered: number;
    totalQuestions: number;
    overallFeedback: string;
  };
}> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

  const imageParts = answerSheetImages.map((img) => ({
    inlineData: {
      data: img.replace(/^data:image\/\w+;base64,/, ''),
      mimeType: 'image/jpeg' as const,
    },
  }));

  const prompt = `You are analyzing a student's handwritten answer sheet. The answer sheet has ${answerSheetImages.length} page(s). The pages are provided in order (page 1 first, page 2 second, etc.).

Here are the questions from the question paper:
${JSON.stringify(questions, null, 2)}

TASK: For each page image, analyze the handwritten content and:
1. Identify each answer written by the student
2. Map each answer to its corresponding question (answers may be written OUT OF ORDER)
3. Provide the bounding box region of each answer on the page
4. Grade each answer and award marks out of maxMarks
5. Write brief, constructive AI feedback for each answer

IMPORTANT RULES:
- Handle answers written OUT OF ORDER (student may answer Q5 before Q3)
- Include ALL questions, even unanswered ones (set status to "unanswered")
- Answers may SPAN multiple pages - combine the bounding boxes
- For bounding boxes: coordinates are 0-1000 where (0,0) is top-left and (1000,1000) is bottom-right
- Make bounding boxes TIGHT around the actual answer region
- Be fair but accurate in grading
- Provide encouraging, constructive feedback

Return JSON with this EXACT structure:
{
  "answers": [
    {
      "questionId": "q1",
      "questionNumber": "1",
      "questionSubPart": null,
      "answerText": "Brief transcription of the student's answer",
      "pageNumbers": [1],
      "boundingBoxes": [
        {
          "page": 1,
          "xMin": 30,
          "yMin": 50,
          "xMax": 950,
          "yMax": 350
        }
      ],
      "status": "answered",
      "marksAwarded": 2,
      "maxMarks": 2,
      "isCorrect": true,
      "feedback": "Excellent work! Your answer correctly covers all key points."
    },
    {
      "questionId": "q4",
      "questionNumber": "4",
      "questionSubPart": null,
      "answerText": "",
      "pageNumbers": [],
      "boundingBoxes": [],
      "status": "unanswered",
      "marksAwarded": 0,
      "maxMarks": 2,
      "isCorrect": false,
      "feedback": "This question was not attempted."
    }
  ],
  "unmatchedContent": [],
  "summary": {
    "totalMarks": 35,
    "maxMarks": 50,
    "percentage": 70,
    "questionsAnswered": 12,
    "totalQuestions": 15,
    "overallFeedback": "Good overall performance. Shows strong understanding of core concepts."
  }
}`;

  let lastError: Error | null = null;

  for (const modelName of MODEL_NAMES) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      });

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const result = await model.generateContent([prompt, ...imageParts]);
          const response = result.response;
          const text = response.text();

          try {
            return JSON.parse(text);
          } catch {
            const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              return JSON.parse(jsonMatch[1] || jsonMatch[0]);
            }
            throw new Error('Failed to parse answer mapping from AI response');
          }
        } catch (err) {
          lastError = err instanceof Error ? err : new Error(String(err));
          if (attempt < 1 && !lastError.message.includes('404')) {
            await new Promise(resolve => setTimeout(resolve, 1500));
          } else {
            break;
          }
        }
      }
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      continue;
    }
  }

  throw lastError || new Error('Failed to map answers after trying all models');
}
