# VedaAI — AI Assessment Extraction & Answer Mapping

An AI-powered web application that allows teachers to upload question papers and student answer sheets, then automatically extracts questions, maps answers, grades them, and provides interactive visual feedback.

![VedaAI](https://img.shields.io/badge/VedaAI-Assessment%20Tool-F26522)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![Gemini](https://img.shields.io/badge/Google%20Gemini-2.0%20Flash-blue)

## 🚀 Live Demo

**Deployed URL:** _[Add after deployment]_

## 📋 Features

### Core Functionality
- **Upload** question papers and student answer sheets (PDF or images)
- **AI-powered extraction** of questions in correct printed order
- **Intelligent answer mapping** — handles out-of-order answers
- **Visual highlighting** — colored bounding boxes on the answer sheet
- **AI grading** with marks, correctness evaluation, and per-question feedback
- **Interactive UI** — click a question to see its corresponding answer highlighted

### Edge Cases Handled
- ✅ Sub-parts treated as separate questions (e.g., 11a, 11b)
- ✅ Original question numbering preserved
- ✅ Out-of-order answers detected and mapped correctly
- ✅ Unanswered questions identified (marked with 0 marks)
- ✅ Unmatched answers flagged
- ✅ Multi-page answers supported
- ✅ Both PDF and image uploads supported

### UI/UX
- Closely follows the provided Figma design
- Responsive layout (desktop & mobile)
- Real-time processing progress indicators
- Expandable question cards with AI feedback
- Zoom and page navigation for answer sheet viewer
- Color-coded score badges and answer highlights

## 🛠 Tech Stack

| Technology | Purpose |
|-----------|---------|
| **Next.js 14** (App Router) | Full-stack React framework |
| **TypeScript** | Type safety |
| **Tailwind CSS** | Styling (matching Figma design) |
| **Google Gemini 2.0 Flash** | AI model for extraction, mapping & grading |
| **pdfjs-dist** | Client-side PDF rendering & conversion |
| **Lucide React** | Icons |
| **Netlify** | Deployment |

## 🏗 Architecture

```
Client                          Server (API Routes)
──────                          ──────────────────
Upload files                    
  ↓
Convert PDF → page images       
(pdfjs-dist, client-side)       
  ↓
POST /api/extract-questions  →  Gemini AI: Extract questions
  ↓                             from question paper images
Receive questions               
  ↓
POST /api/map-answers        →  Gemini AI: Map answers to
  ↓                             questions, grade, get bounding
Receive results                 boxes from answer sheet images
  ↓
Display interactive results
(question list + highlighted
 answer sheet viewer)
```

## 🔧 Setup & Run Locally

### Prerequisites
- Node.js 18+
- A Google Gemini API key ([Get one free](https://aistudio.google.com/apikey))

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd veda-ai-assessment

# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local
# Edit .env.local and add your GEMINI_API_KEY

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## 🤖 AI Model & Approach

### Model: Google Gemini 2.0 Flash

**Why Gemini Flash?**
- Free tier with generous limits
- Multimodal (vision + text) — processes images natively
- Fast inference (~5-10 seconds per call)
- Structured JSON output support
- Accurate at handwriting recognition and document analysis

### Processing Pipeline

1. **Question Extraction**: All question paper page images are sent to Gemini with a structured prompt requesting JSON output. The model identifies questions, sub-parts, marks, and preserves original numbering.

2. **Answer Mapping & Grading**: Answer sheet images are sent along with extracted questions. Gemini identifies handwritten answers, maps them to questions (handling out-of-order writing), provides bounding box coordinates for highlighting, awards marks, and generates constructive feedback.

3. **Bounding Box Highlighting**: Gemini returns normalized coordinates (0-1000 scale) for each answer region. These are rendered as colored overlays on the answer sheet:
   - 🟢 Green = Full marks
   - 🟡 Yellow = Partial marks  
   - 🔴 Red = Zero marks

## ⚠️ Assumptions & Limitations

### Assumptions
- Question papers are printed/typed (not handwritten)
- Answer sheets contain handwritten responses
- Files are under 10MB each
- Questions have identifiable numbering

### Limitations
- Bounding box accuracy depends on Gemini's vision capabilities — may not be pixel-perfect
- Processing time varies by document complexity (~10-30 seconds total)
- Grading accuracy is best for factual/short-answer questions
- Very complex diagrams or equations may have reduced recognition accuracy
- API rate limits apply per Google's free tier policies

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout with AppProvider
│   ├── page.tsx                # Upload page
│   ├── globals.css             # Global styles + Tailwind
│   ├── results/
│   │   └── page.tsx            # Results/mapping page
│   └── api/
│       ├── extract-questions/
│       │   └── route.ts        # Question extraction API
│       └── map-answers/
│           └── route.ts        # Answer mapping & grading API
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx         # Navigation sidebar
│   │   └── TopBar.tsx          # Top navigation bar
│   ├── upload/
│   │   └── FileUploadZone.tsx  # Drag-and-drop upload component
│   ├── processing/
│   │   └── ProcessingOverlay.tsx # Loading animation
│   └── results/
│       ├── QuestionList.tsx     # Extracted questions panel
│       └── AnswerSheetViewer.tsx # Answer sheet with highlights
├── context/
│   └── AppContext.tsx           # Global state management
├── lib/
│   ├── gemini.ts               # Gemini API integration
│   └── pdf-utils.ts            # PDF processing utilities
└── types/
    └── index.ts                # TypeScript interfaces
```

## 📜 License

MIT
