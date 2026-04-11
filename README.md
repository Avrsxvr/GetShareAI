# GetShareAI: The Collaborative AI Knowledge Hub

GetShareAI is a powerful platform designed to extract, refine, and organize insights from AI-driven conversations. By bridging the gap between fleeting chat histories and structured knowledge libraries, it enables engineers and creators to transform raw AI outputs into high-value technical assets.

> **Status:** Active Development. We are continuously enhancing our extraction engine and refinement pipelines.

## The Problem
Valuable technical insights, complex code blocks, and specialized prompts are often lost within individual chat histories across platforms like ChatGPT, Claude, and Gemini. This "trapped knowledge" is difficult to reference, share, or refine for reuse.

## The solution
GetShareAI provides a seamless workflow to capture and collaborate on AI-generated logic:

- **Intelligent Capture:** Instantly "fork" technical logic directly from your browser-based AI chats using our dedicated Chrome Extension.
- **Automated Refinement:** Leverage AI to scrub personal data (PII) and transform raw chat logs into polished, professional documentation.
- **Global Knowledge Hub:** Publish high-quality "Logic Chunks" to a centralized hub where they can be discovered, branched, and improved by the community.

## Core Architecture
The platform is built as a modular monorepo, ensuring strict separation of concerns and high maintainability.

### 1. Browser Extension (Manifest V3)
Developed with a focus on Clean Architecture, the extension handles:
- **DOM Extraction:** Precision scraping of AI responses without interfering with the host page.
- **In-Page Injection:** Seamless integration of "Fork Logic" buttons into the user interface of supported AI platforms.
- **Secure Communication:** Encrypted refinement requests sent directly to our API gateway.

### 2. Web Application (Next.js 16)
The dashboard and API layer serve as the central hub:
- **App Router & React 19:** Utilizing the latest frontend features for a smooth, responsive experience.
- **API Gateway:** Scalable route handlers for logic refinement, embedding generation, and semantic search.
- **Semantic Engine:** Integration with **Google Gemini** for vector embeddings and **OpenAI GPT-4o-mini** for content synthesis.

### 3. Database & Search (Supabase)
- **Vector Storage:** Utilizing `pgvector` for high-performance semantic search across logic chunks.
- **Row Level Security (RLS):** Ensuring strict data privacy and user-specific access control.

## Technology Stack
- **Framework:** Next.js 16 (React 19)
- **Styling:** Tailwind CSS v4
- **Database:** Supabase (PostgreSQL + pgvector)
- **AI Models:** OpenAI GPT-4o-mini, Google Gemini (embedding-001)
- **Language:** TypeScript
- **Extension:** Chrome Manifest V3

---
Developed for the future of collaborative engineering. For more details, refer to the [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md).
