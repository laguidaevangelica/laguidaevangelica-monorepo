-- Tabella per memorizzare i token FCM degli utenti
CREATE TABLE IF NOT EXISTS fcm_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  device_info JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indici per performance
CREATE INDEX IF NOT EXISTS idx_fcm_tokens_user_id ON fcm_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_fcm_tokens_token ON fcm_tokens(token);

-- Tabella per le notifiche
CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  image_url TEXT,
  link_url TEXT,
  target_audience TEXT NOT NULL CHECK (target_audience IN ('all', 'editor', 'admin', 'sadmin')),
  sent_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  sent_at TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'sending', 'sent', 'failed')),
  recipients_count INTEGER DEFAULT 0,
  success_count INTEGER DEFAULT 0,
  failure_count INTEGER DEFAULT 0,
  metadata JSONB
);

-- Indici per performance
CREATE INDEX IF NOT EXISTS idx_notifications_status ON notifications(status);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_sent_by ON notifications(sent_by);

-- Tabella per tracciare l'invio delle notifiche
CREATE TABLE IF NOT EXISTS notification_deliveries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  notification_id UUID REFERENCES notifications(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  fcm_token_id UUID REFERENCES fcm_tokens(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'read')),
  sent_at TIMESTAMP WITH TIME ZONE,
  read_at TIMESTAMP WITH TIME ZONE,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indici per performance
CREATE INDEX IF NOT EXISTS idx_notification_deliveries_notification_id ON notification_deliveries(notification_id);
CREATE INDEX IF NOT EXISTS idx_notification_deliveries_user_id ON notification_deliveries(user_id);
CREATE INDEX IF NOT EXISTS idx_notification_deliveries_status ON notification_deliveries(status);

-- Funzione per aggiornare updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger per aggiornare updated_at su fcm_tokens
DROP TRIGGER IF EXISTS update_fcm_tokens_updated_at ON fcm_tokens;
CREATE TRIGGER update_fcm_tokens_updated_at
  BEFORE UPDATE ON fcm_tokens
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Abilita RLS (Row Level Security)
ALTER TABLE fcm_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_deliveries ENABLE ROW LEVEL SECURITY;

-- Policy per fcm_tokens: gli utenti possono gestire solo i propri token
DROP POLICY IF EXISTS "Users can view their own fcm tokens" ON fcm_tokens;
CREATE POLICY "Users can view their own fcm tokens"
  ON fcm_tokens FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own fcm tokens" ON fcm_tokens;
CREATE POLICY "Users can insert their own fcm tokens"
  ON fcm_tokens FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own fcm tokens" ON fcm_tokens;
CREATE POLICY "Users can update their own fcm tokens"
  ON fcm_tokens FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own fcm tokens" ON fcm_tokens;
CREATE POLICY "Users can delete their own fcm tokens"
  ON fcm_tokens FOR DELETE
  USING (auth.uid() = user_id);

-- Policy per notifications: admin e sadmin possono vedere tutte le notifiche
DROP POLICY IF EXISTS "Admin can view all notifications" ON notifications;
CREATE POLICY "Admin can view all notifications"
  ON notifications FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_permissions
      WHERE "USER_ID" = auth.uid()
      AND "ACTIVE" = true
      AND "PERMISSION" IN ('ADMIN', 'SADMIN')
    )
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
      AND email = 'scarioti@gmail.com'
    )
  );

DROP POLICY IF EXISTS "Admin can insert notifications" ON notifications;
CREATE POLICY "Admin can insert notifications"
  ON notifications FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_permissions
      WHERE "USER_ID" = auth.uid()
      AND "ACTIVE" = true
      AND "PERMISSION" IN ('ADMIN', 'SADMIN')
    )
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
      AND email = 'scarioti@gmail.com'
    )
  );

DROP POLICY IF EXISTS "Admin can update notifications" ON notifications;
CREATE POLICY "Admin can update notifications"
  ON notifications FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.user_permissions
      WHERE "USER_ID" = auth.uid()
      AND "ACTIVE" = true
      AND "PERMISSION" IN ('ADMIN', 'SADMIN')
    )
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
      AND email = 'scarioti@gmail.com'
    )
  );

DROP POLICY IF EXISTS "Admin can delete notifications" ON notifications;
CREATE POLICY "Admin can delete notifications"
  ON notifications FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.user_permissions
      WHERE "USER_ID" = auth.uid()
      AND "ACTIVE" = true
      AND "PERMISSION" IN ('ADMIN', 'SADMIN')
    )
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
      AND email = 'scarioti@gmail.com'
    )
  );

-- Policy per notification_deliveries: gli utenti vedono solo le proprie
DROP POLICY IF EXISTS "Users can view their own deliveries" ON notification_deliveries;
CREATE POLICY "Users can view their own deliveries"
  ON notification_deliveries FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own deliveries" ON notification_deliveries;
CREATE POLICY "Users can update their own deliveries"
  ON notification_deliveries FOR UPDATE
  USING (auth.uid() = user_id);

-- Admin possono vedere tutte le deliveries
DROP POLICY IF EXISTS "Admin can view all deliveries" ON notification_deliveries;
CREATE POLICY "Admin can view all deliveries"
  ON notification_deliveries FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_permissions
      WHERE "USER_ID" = auth.uid()
      AND "ACTIVE" = true
      AND "PERMISSION" IN ('ADMIN', 'SADMIN')
    )
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
      AND email = 'scarioti@gmail.com'
    )
  );

-- Commenti per documentazione
COMMENT ON TABLE fcm_tokens IS 'Memorizza i token FCM per le push notifications';
COMMENT ON TABLE notifications IS 'Notifiche inviate agli utenti';
COMMENT ON TABLE notification_deliveries IS 'Traccia l''invio delle notifiche ai singoli utenti';
