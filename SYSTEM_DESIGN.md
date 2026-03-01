# System Design: GetShareAI

## Architecture Overview
GetShareAI strictly separates concerns via a Monorepo containing a Next.js Web App and a Chrome Extension.
The primary flow involves extracting conversational data from LLM interfaces (like ChatGPT), processing/refining that data via the Next.js backend (using OpenAI), and storing the results in Supabase.

## 1. Extension Architecture (Clean Architecture)
The Chrome Extension operates on Manifest V3. It adheres to Clean Architecture principles to maintain modularity.

### Core Services:
- **ScraperService (`content_script`)**: Uses DOM walking to extract AI generated logic from the user's active ChatGPT/Claude session. Strictly isolated from networking logic.
- **RefinementService (`background_worker`)**: Takes the raw scraped content and communicates securely with the Next.js backend API (`/api/refine`). 
- **InjectionService (`content_script`)**: Responsible for mutating the host page DOM to offer "Fork" buttons or visual indicators on AI responses.

## 2. Web Application (Next.js 15 App Router)
Next.js acts as both the landing/dashboard platform and the API gateway for the extension.

### Features Directory (`/src/features`)
- **`/features/library`**: Displays saved `logic_chunks` leveraging server components for performant data fetching.
- **`/features/fork-engine`**: Detailed view and branching of logic.

### Server Config
- Uses standard Route Handlers for the API. High performance and easily scalable.
- Connects to Supabase on the server side to maintain security.

## 3. Database & Infrastructure (Supabase)
- **PostgreSQL + pgvector**: Stores complex logic mapped to embedding vectors, enabling semantic similarity searches across saved chunks.
- **Row Level Security (RLS)**: Strictly enforced. Users can only read/write their own `logic_chunks` and `threads`.
- **Storage**: Standard Supabase Storage for any related media.

## Data Flow: DOM Scraping to Logic Forking
1. User clicks "Fork Logic" injected by `InjectionService`.
2. `ScraperService` extracts context and node structure from the chat.
3. Extension passes message to the `background_worker`.
4. `RefinementService` calls `POST https://getshareai.com/api/refine`.
5. Next.js (`RefineAPI`) authenticates the request, processes the text using OpenAI (GPT-4o-mini), and generates vector embeddings.
6. Refined data is saved to Supabase `logic_chunks` table.
7. Next.js responds with success and the new chunk ID.
8. Extension displays a success toast to the user.
