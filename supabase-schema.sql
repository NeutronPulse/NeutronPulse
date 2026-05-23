-- 在 Supabase SQL Editor 中执行以下 SQL

-- 1. 创建 memories 表
CREATE TABLE memories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  event_date DATE NOT NULL,
  content JSONB NOT NULL DEFAULT '{}',
  author_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_memories_event_date ON memories(event_date DESC);

-- 2. 公开可读
CREATE POLICY "Anyone can read memories" ON memories
  FOR SELECT USING (true);

-- 3. Storage bucket (在 Supabase Dashboard → Storage 手动创建名为 "memories" 的公开 bucket)
-- 然后执行以下 storage 策略:

-- CREATE POLICY "Anyone can read storage" ON storage.objects
--   FOR SELECT USING (bucket_id = 'memories');

-- CREATE POLICY "Anyone can insert storage" ON storage.objects
--   FOR INSERT WITH CHECK (bucket_id = 'memories');
