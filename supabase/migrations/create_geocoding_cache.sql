-- Create geocoding cache table to store city coordinates
-- This reduces API calls to OpenStreetMap by caching results

CREATE TABLE IF NOT EXISTS geocoding_cache (
  id SERIAL PRIMARY KEY,
  city_key VARCHAR(255) UNIQUE NOT NULL, -- e.g., "Rome, RM, Italy"
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_geocoding_cache_city_key ON geocoding_cache(city_key);

-- Add comment
COMMENT ON TABLE geocoding_cache IS 'Cache for geocoded city coordinates to reduce external API calls';
COMMENT ON COLUMN geocoding_cache.city_key IS 'Unique identifier for the city (e.g., "Rome, RM, Italy")';
COMMENT ON COLUMN geocoding_cache.latitude IS 'Latitude coordinate';
COMMENT ON COLUMN geocoding_cache.longitude IS 'Longitude coordinate';

-- Enable RLS (Row Level Security)
ALTER TABLE geocoding_cache ENABLE ROW LEVEL SECURITY;

-- Policy to allow all users to read cached geocoding data
CREATE POLICY "Allow public read access to geocoding cache"
  ON geocoding_cache
  FOR SELECT
  TO public
  USING (true);

-- Policy to allow authenticated users to insert new geocoding cache entries
CREATE POLICY "Allow authenticated users to insert geocoding cache"
  ON geocoding_cache
  FOR INSERT
  TO authenticated
  WITH CHECK (true);
