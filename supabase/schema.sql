-- ============================================
-- BARBERKING - Schema do Banco de Dados
-- Execute este SQL no SQL Editor do Supabase
-- ============================================

-- 0. Desabilitar Row Level Security para uso com anon key
ALTER TABLE IF EXISTS barbers DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS services DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS appointments DISABLE ROW LEVEL SECURITY;

-- 0.1 Migração (se a tabela já existir com schema antigo - client_phone)
ALTER TABLE IF EXISTS appointments ADD COLUMN IF NOT EXISTS client_telegram TEXT DEFAULT '';
ALTER TABLE IF EXISTS appointments ADD COLUMN IF NOT EXISTS client_telegram_chat_id TEXT DEFAULT '';
ALTER TABLE IF EXISTS appointments ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'unpaid';
ALTER TABLE IF EXISTS appointments ADD COLUMN IF NOT EXISTS payment_pix_copy_paste TEXT DEFAULT '';
ALTER TABLE IF EXISTS appointments ALTER COLUMN client_phone DROP NOT NULL;

-- 1. Criar tabela de barbeiros
CREATE TABLE IF NOT EXISTS barbers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  photo TEXT NOT NULL,
  bio TEXT NOT NULL,
  specialties TEXT[] NOT NULL DEFAULT '{}',
  rating DECIMAL(3,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Criar tabela de serviços
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  duration INT NOT NULL,
  image TEXT NOT NULL,
  category TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Criar tabela de agendamentos
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  barber_id TEXT NOT NULL REFERENCES barbers(id) ON DELETE CASCADE,
  barber_name TEXT NOT NULL,
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  service_name TEXT NOT NULL,
  service_price DECIMAL(10,2) NOT NULL,
  service_duration INT NOT NULL,
  client_name TEXT NOT NULL,
  client_telegram TEXT DEFAULT '',
  client_telegram_chat_id TEXT DEFAULT '',
  client_email TEXT NOT NULL DEFAULT '',
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'completed')),
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'pending', 'paid')),
  payment_pix_copy_paste TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Índices para performance
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(date);
CREATE INDEX IF NOT EXISTS idx_appointments_barber ON appointments(barber_id);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);

-- 5. Seed - Barbeiros
INSERT INTO barbers (id, name, photo, bio, specialties, rating) VALUES
  ('b1', 'Ricardo Silva', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face', 'Mestre barbeiro com 15 anos de experiência, especializado em cortes clássicos e degradê.', ARRAY['Degradê', 'Barba Tradicional', 'Corte Clássico'], 4.9),
  ('b2', 'Thiago Santos', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face', 'Especialista em cortes modernos e estilização de barba. Referência em degradê americano.', ARRAY['Degradê Americano', 'Corte Moderno', 'Barba Desenhada'], 4.8),
  ('b3', 'Lucas Oliveira', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face', 'Barbeiro jovem com técnicas inovadoras. Expert em cortes undercut e pompadour.', ARRAY['Undercut', 'Pompadour', 'Hidratação Capilar'], 4.7),
  ('b4', 'Felipe Costa', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&crop=face', 'Especialista em barboterapia e cortes infantis. Atendimento paciente e dedicado.', ARRAY['Barboterapia', 'Corte Infantil', 'Hot Towel Shave'], 4.9)
ON CONFLICT (id) DO NOTHING;

-- 6. Seed - Serviços
INSERT INTO services (id, name, description, price, duration, image, category) VALUES
  ('s1', 'Corte Degradê', 'Corte degradê moderno com máquina e tesoura, finalização com produtos profissionais.', 55, 40, 'https://images.unsplash.com/photo-1599351431202-1e0f5e07a2a0?w=600&h=400&fit=crop', 'cortes'),
  ('s2', 'Corte Tradicional', 'Corte clássico com tesoura e máquina, estilo social ou executivo.', 45, 30, 'https://images.unsplash.com/photo-1596728325488-58c87691e1af?w=600&h=400&fit=crop', 'cortes'),
  ('s3', 'Barba Completa', 'Aparação e modelagem de barba com navalha, toalha quente e balm hidratante.', 35, 25, 'https://images.unsplash.com/photo-1621607512214-68297480165e?w=600&h=400&fit=crop', 'barba'),
  ('s4', 'Barba Desenhada', 'Barba com design personalizado, linhas definidas e acabamento com navalha.', 40, 30, 'https://images.unsplash.com/photo-1621607512214-68297480165e?w=600&h=400&fit=crop', 'barba'),
  ('s5', 'Corte + Barba', 'Combo completo: corte personalizado + barba completa com toalha quente.', 75, 60, 'https://images.unsplash.com/photo-1596728325488-58c87691e1af?w=600&h=400&fit=crop', 'combos'),
  ('s6', 'Hot Towel Shave', 'Barbear clássico com navalha, toalhas quentes e pós-barba premium.', 65, 45, 'https://images.unsplash.com/photo-1585747861115-7f2b89a6c183?w=600&h=400&fit=crop', 'barba'),
  ('s7', 'Hidratação Capilar', 'Tratamento hidratante para cabelo e couro cabeludo com produtos importados.', 50, 35, 'https://images.unsplash.com/photo-1560869713-7d0a29430803?w=600&h=400&fit=crop', 'tratamentos'),
  ('s8', 'Corte Infantil', 'Corte infantil com atendimento lúdico e paciente, deixando a criança à vontade.', 40, 30, 'https://images.unsplash.com/photo-1596728325488-58c87691e1af?w=600&h=400&fit=crop', 'cortes'),
  ('s9', 'Sobrancelha', 'Design de sobrancelha masculina com pinça e navalha para um visual mais alinhado.', 20, 15, 'https://images.unsplash.com/photo-1621607512214-68297480165e?w=600&h=400&fit=crop', 'extras'),
  ('s10', 'Combo Premium', 'Corte + Barba + Hidratação + Sobrancelha. Experiência completa de cuidado masculino.', 120, 90, 'https://images.unsplash.com/photo-1596728325488-58c87691e1af?w=600&h=400&fit=crop', 'combos')
ON CONFLICT (id) DO NOTHING;

-- 7. Seed - Agendamentos de exemplo
INSERT INTO appointments (id, barber_id, barber_name, service_id, service_name, service_price, service_duration, client_name, client_telegram, client_email, date, time, status, notes)
VALUES
  ('apt_sample_1', 'b1', 'Ricardo Silva', 's1', 'Corte Degradê', 55, 40, 'Carlos Almeida', '@carlos_alm', 'carlos@email.com', TO_CHAR(NOW() + INTERVAL '1 day', 'YYYY-MM-DD'), '09:00', 'confirmed', ''),
  ('apt_sample_2', 'b2', 'Thiago Santos', 's5', 'Corte + Barba', 75, 60, 'Pedro Mendes', '@pedro_m', 'pedro@email.com', TO_CHAR(NOW() + INTERVAL '1 day', 'YYYY-MM-DD'), '10:00', 'confirmed', ''),
  ('apt_sample_3', 'b3', 'Lucas Oliveira', 's2', 'Corte Tradicional', 45, 30, 'Marcos Paulo', '@marcos_p', 'marcos@email.com', TO_CHAR(NOW() + INTERVAL '2 days', 'YYYY-MM-DD'), '14:00', 'confirmed', '')
ON CONFLICT (id) DO NOTHING;
