-- Create news table for mini blog
CREATE TABLE IF NOT EXISTS news (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  featured_image VARCHAR(500),
  published BOOLEAN DEFAULT false,
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_news_published ON news(published);
CREATE INDEX IF NOT EXISTS idx_news_created_at ON news(created_at DESC);

-- Enable Row Level Security
ALTER TABLE news ENABLE ROW LEVEL SECURITY;

-- Policy: Allow all authenticated users to read published news
CREATE POLICY "Allow read published news" ON news
  FOR SELECT
  USING (published = true OR auth.role() = 'authenticated');

-- Policy: Allow admins to insert news
CREATE POLICY "Allow admins to insert news" ON news
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_permissions
      WHERE "USER_ID" = auth.uid()
      AND "PERMISSION" IN ('ADMIN', 'SADMIN', 'NAZIONALE')
      AND "ACTIVE" = true
    )
  );

-- Policy: Allow admins to update news
CREATE POLICY "Allow admins to update news" ON news
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_permissions
      WHERE "USER_ID" = auth.uid()
      AND "PERMISSION" IN ('ADMIN', 'SADMIN', 'NAZIONALE')
      AND "ACTIVE" = true
    )
  );

-- Policy: Allow admins to delete news
CREATE POLICY "Allow admins to delete news" ON news
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM user_permissions
      WHERE "USER_ID" = auth.uid()
      AND "PERMISSION" IN ('ADMIN', 'SADMIN', 'NAZIONALE')
      AND "ACTIVE" = true
    )
  );

-- Create storage bucket for news images
INSERT INTO storage.buckets (id, name, public)
VALUES ('newsimages', 'newsimages', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policy: Allow authenticated users to read
CREATE POLICY "Allow public read news images" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'newsimages');

-- Storage policy: Allow admins to upload
CREATE POLICY "Allow admins to upload news images" ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'newsimages' AND
    EXISTS (
      SELECT 1 FROM user_permissions
      WHERE "USER_ID" = auth.uid()
      AND "PERMISSION" IN ('ADMIN', 'SADMIN', 'NAZIONALE')
      AND "ACTIVE" = true
    )
  );

-- Storage policy: Allow admins to update
CREATE POLICY "Allow admins to update news images" ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'newsimages' AND
    EXISTS (
      SELECT 1 FROM user_permissions
      WHERE "USER_ID" = auth.uid()
      AND "PERMISSION" IN ('ADMIN', 'SADMIN', 'NAZIONALE')
      AND "ACTIVE" = true
    )
  );

-- Storage policy: Allow admins to delete
CREATE POLICY "Allow admins to delete news images" ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'newsimages' AND
    EXISTS (
      SELECT 1 FROM user_permissions
      WHERE "USER_ID" = auth.uid()
      AND "PERMISSION" IN ('ADMIN', 'SADMIN', 'NAZIONALE')
      AND "ACTIVE" = true
    )
  );
