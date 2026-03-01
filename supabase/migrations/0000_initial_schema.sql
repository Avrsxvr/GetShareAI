-- Enable the pgvector extension to work with embedding vectors
CREATE EXTENSION IF NOT EXISTS vector;

-- Create user profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone."
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile."
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile."
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- Create threads table for conversations
CREATE TABLE threads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  source_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE threads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only view their own threads."
  ON threads FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own threads."
  ON threads FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own threads."
  ON threads FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own threads."
  ON threads FOR DELETE USING (auth.uid() = user_id);

-- Create logic chunks table
-- Stores the refined content extracted from AI responses
CREATE TABLE logic_chunks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  thread_id UUID REFERENCES threads ON DELETE CASCADE,
  content TEXT NOT NULL,
  embedding VECTOR(1536), -- Default embedding size for OpenAI text-embedding-ada-002 or text-embedding-3-small
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE logic_chunks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own logic chunks."
  ON logic_chunks FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own logic chunks."
  ON logic_chunks FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own logic chunks."
  ON logic_chunks FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own logic chunks."
  ON logic_chunks FOR DELETE USING (auth.uid() = user_id);

-- Create tags table
CREATE TABLE tags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Note: Tags can be global but let's keep it simple
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Tags are viewable by everyone." ON tags FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create tags." ON tags FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Create join table mapping chunks to tags
CREATE TABLE logic_chunk_tags (
  chunk_id UUID REFERENCES logic_chunks ON DELETE CASCADE NOT NULL,
  tag_id UUID REFERENCES tags ON DELETE CASCADE NOT NULL,
  PRIMARY KEY (chunk_id, tag_id)
);

-- Enable RLS
ALTER TABLE logic_chunk_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view tags of their own chunks." 
  ON logic_chunk_tags FOR SELECT 
  USING (EXISTS (SELECT 1 FROM logic_chunks WHERE id = logic_chunk_tags.chunk_id AND user_id = auth.uid()));

CREATE POLICY "Users can tag their own chunks." 
  ON logic_chunk_tags FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM logic_chunks WHERE id = logic_chunk_tags.chunk_id AND user_id = auth.uid()));

CREATE POLICY "Users can delete tags from their own chunks." 
  ON logic_chunk_tags FOR DELETE 
  USING (EXISTS (SELECT 1 FROM logic_chunks WHERE id = logic_chunk_tags.chunk_id AND user_id = auth.uid()));

-- Add semantic search function
CREATE OR REPLACE FUNCTION match_logic_chunks (
  query_embedding VECTOR(1536),
  match_threshold FLOAT,
  match_count INT
)
RETURNS TABLE (
  id UUID,
  content TEXT,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    logic_chunks.id,
    logic_chunks.content,
    1 - (logic_chunks.embedding <=> query_embedding) AS similarity
  FROM logic_chunks
  WHERE auth.uid() = logic_chunks.user_id 
    AND 1 - (logic_chunks.embedding <=> query_embedding) > match_threshold
  ORDER BY logic_chunks.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
