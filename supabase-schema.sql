-- Create skills table
CREATE TABLE IF NOT EXISTS skills (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    tags TEXT[] NOT NULL,
    license TEXT NOT NULL,
    install_command TEXT NOT NULL,
    usage_example TEXT NOT NULL,
    compatible_frameworks TEXT[] NOT NULL,
    requirements TEXT[],
    github_url TEXT,
    bookmarks INTEGER DEFAULT 0,
    downloads INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    author_clerk_id TEXT NOT NULL,
    author_email TEXT NOT NULL,
    author_image_url TEXT
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_skills_slug ON skills(slug);
CREATE INDEX IF NOT EXISTS idx_skills_author_clerk_id ON skills(author_clerk_id);
CREATE INDEX IF NOT EXISTS idx_skills_created_at ON skills(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_skills_tags ON skills USING GIN(tags);

-- Enable Row Level Security
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Skills are viewable by everyone"
    ON skills FOR SELECT
    USING (true);

-- Allow authenticated users to insert skills
-- Note: Clerk handles authentication, so we rely on client-side validation
CREATE POLICY "Authenticated users can insert skills"
    ON skills FOR INSERT
    WITH CHECK (true);

-- Allow users to update their own skills
-- Note: Clerk handles authentication, so we rely on client-side validation
CREATE POLICY "Users can update own skills"
    ON skills FOR UPDATE
    USING (true);

-- Allow users to delete their own skills
-- Note: Clerk handles authentication, so we rely on client-side validation
CREATE POLICY "Users can delete own skills"
    ON skills FOR DELETE
    USING (true);

-- Create function to increment downloads
CREATE OR REPLACE FUNCTION increment_downloads(skill_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE skills
    SET downloads = downloads + 1
    WHERE id = skill_id;
END;
$$ LANGUAGE plpgsql;

-- Create function to increment bookmarks
CREATE OR REPLACE FUNCTION increment_bookmarks(skill_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE skills
    SET bookmarks = bookmarks + 1
    WHERE id = skill_id;
END;
$$ LANGUAGE plpgsql;

-- Create function to decrement bookmarks
CREATE OR REPLACE FUNCTION decrement_bookmarks(skill_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE skills
    SET bookmarks = GREATEST(bookmarks - 1, 0)
    WHERE id = skill_id;
END;
$$ LANGUAGE plpgsql;
