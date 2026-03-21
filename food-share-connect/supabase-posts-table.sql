-- Create posts table for food sharing posts
-- This table stores food posts with image URLs

CREATE TABLE IF NOT EXISTS posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    food_name TEXT NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (Row Level Security)
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Policy to allow anyone to view posts
CREATE POLICY "Public can view posts"
ON posts
FOR SELECT
USING (true);

-- Policy to allow authenticated users to insert posts
CREATE POLICY "Authenticated users can insert posts"
ON posts
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Policy to allow users to update their own posts
CREATE POLICY "Users can update own posts"
ON posts
FOR UPDATE
USING (auth.uid() = user_id);

-- Policy to allow users to delete their own posts
CREATE POLICY "Users can delete own posts"
ON posts
FOR DELETE
USING (auth.uid() = user_id);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_posts_updated_at
BEFORE UPDATE ON posts
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

