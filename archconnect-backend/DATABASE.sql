-- ArchConnect — Supabase database bootstrap (run once in SQL Editor)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('client','designer','admin')) DEFAULT 'client',
  phone TEXT,
  avatar TEXT DEFAULT 'https://ui-avatars.com/api/?name=User&background=1dbf73&color=fff',
  bio TEXT,
  skills TEXT[],
  experience TEXT,
  education TEXT,
  hourly_rate DECIMAL,
  availability TEXT CHECK (availability IN ('available','busy','unavailable')) DEFAULT 'available',
  rating_average DECIMAL DEFAULT 0,
  rating_count INTEGER DEFAULT 0,
  completed_projects INTEGER DEFAULT 0,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "profiles_select_public" ON public.user_profiles;
CREATE POLICY "profiles_select_public" ON public.user_profiles FOR SELECT USING (true);
DROP POLICY IF EXISTS "profiles_update_own" ON public.user_profiles;
CREATE POLICY "profiles_update_own" ON public.user_profiles FOR UPDATE USING (auth.uid() = id);
REVOKE UPDATE ON public.user_profiles FROM PUBLIC, anon, authenticated;
GRANT UPDATE (name, phone, avatar, bio, skills, experience, education, hourly_rate, availability)
  ON public.user_profiles TO authenticated;

-- 2. PORTFOLIO -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.portfolio (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  image TEXT,
  project_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.portfolio ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "portfolio_select_public" ON public.portfolio;
CREATE POLICY "portfolio_select_public" ON public.portfolio FOR SELECT USING (true);
DROP POLICY IF EXISTS "portfolio_all_own" ON public.portfolio;
CREATE POLICY "portfolio_all_own" ON public.portfolio FOR ALL USING (auth.uid() = user_id);

-- 3. REQUESTS ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('residential','commercial','industrial','landscape','interior','other')),
  budget_min DECIMAL NOT NULL,
  budget_max DECIMAL NOT NULL,
  deadline TIMESTAMPTZ NOT NULL,
  location TEXT NOT NULL,
  requirements TEXT[],
  status TEXT NOT NULL CHECK (status IN ('open','in-progress','completed','cancelled')) DEFAULT 'open',
  client_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  selected_designer_id UUID REFERENCES public.user_profiles(id),
  project_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "requests_select_public" ON public.requests;
CREATE POLICY "requests_select_public" ON public.requests FOR SELECT USING (true);
DROP POLICY IF EXISTS "requests_insert_own" ON public.requests;
CREATE POLICY "requests_insert_own" ON public.requests FOR INSERT WITH CHECK (auth.uid() = client_id);
DROP POLICY IF EXISTS "requests_update_own" ON public.requests;
CREATE POLICY "requests_update_own" ON public.requests FOR UPDATE USING (auth.uid() = client_id);
DROP POLICY IF EXISTS "requests_delete_own" ON public.requests;
CREATE POLICY "requests_delete_own" ON public.requests FOR DELETE USING (auth.uid() = client_id);

-- 4. PROPOSALS -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.proposals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID REFERENCES public.requests(id) ON DELETE CASCADE,
  designer_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  message TEXT,
  proposed_budget DECIMAL,
  proposed_deadline TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN ('pending','accepted','rejected')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (request_id, designer_id)
);
ALTER TABLE public.proposals ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "proposals_select_involved" ON public.proposals;
CREATE POLICY "proposals_select_involved" ON public.proposals FOR SELECT USING (
  auth.uid() = designer_id OR
  auth.uid() IN (SELECT client_id FROM public.requests WHERE id = request_id)
);
DROP POLICY IF EXISTS "proposals_insert_own" ON public.proposals;
CREATE POLICY "proposals_insert_own" ON public.proposals FOR INSERT WITH CHECK (auth.uid() = designer_id);

-- 5. PROJECTS ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  client_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  designer_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  request_id UUID REFERENCES public.requests(id),
  budget_agreed DECIMAL,
  budget_paid DECIMAL DEFAULT 0,
  deadline TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN ('active','completed','cancelled','on-hold')) DEFAULT 'active',
  client_rating INTEGER CHECK (client_rating BETWEEN 1 AND 5),
  client_review TEXT,
  designer_rating INTEGER CHECK (designer_rating BETWEEN 1 AND 5),
  designer_review TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "projects_select_members" ON public.projects;
CREATE POLICY "projects_select_members" ON public.projects FOR SELECT USING (
  auth.uid() = client_id OR auth.uid() = designer_id
);

-- 6. MILESTONES & FILES --------------------------------------------------
CREATE TABLE IF NOT EXISTS public.project_milestones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  due_date TIMESTAMPTZ,
  payment DECIMAL,
  status TEXT NOT NULL CHECK (status IN ('pending','in-progress','completed')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.project_milestones ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "milestones_select_members" ON public.project_milestones;
CREATE POLICY "milestones_select_members" ON public.project_milestones FOR SELECT USING (
  auth.uid() IN (SELECT client_id FROM public.projects WHERE id = project_id) OR
  auth.uid() IN (SELECT designer_id FROM public.projects WHERE id = project_id)
);

CREATE TABLE IF NOT EXISTS public.project_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  url TEXT,
  uploaded_by UUID REFERENCES public.user_profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.project_files ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "files_select_members" ON public.project_files;
CREATE POLICY "files_select_members" ON public.project_files FOR SELECT USING (
  auth.uid() IN (SELECT client_id FROM public.projects WHERE id = project_id) OR
  auth.uid() IN (SELECT designer_id FROM public.projects WHERE id = project_id)
);

-- 7. MESSAGES (chat) ------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  type TEXT CHECK (type IN ('text','file','image')) DEFAULT 'text',
  file_url TEXT,
  file_name TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_messages_project ON public.messages(project_id, created_at DESC);
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "messages_select_members" ON public.messages;
CREATE POLICY "messages_select_members" ON public.messages FOR SELECT USING (
  auth.uid() IN (SELECT client_id FROM public.projects WHERE id = project_id) OR
  auth.uid() IN (SELECT designer_id FROM public.projects WHERE id = project_id)
);

-- 8. RATINGS --------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ratings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  rated_by UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  rated_user UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review TEXT,
  communication INTEGER CHECK (communication BETWEEN 1 AND 5),
  quality INTEGER CHECK (quality BETWEEN 1 AND 5),
  professionalism INTEGER CHECK (professionalism BETWEEN 1 AND 5),
  timeliness INTEGER CHECK (timeliness BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (project_id, rated_by)
);
ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "ratings_select_public" ON public.ratings;
CREATE POLICY "ratings_select_public" ON public.ratings FOR SELECT USING (true);

-- 9. SIGNUP TRIGGER (auth.users -> user_profiles) --------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
    NEW.email,
    CASE WHEN NEW.raw_user_meta_data->>'role' = 'designer' THEN 'designer' ELSE 'client' END
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 10. updated_at TRIGGERS --------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at ON public.user_profiles;
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
DROP TRIGGER IF EXISTS set_updated_at ON public.requests;
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.requests
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
DROP TRIGGER IF EXISTS set_updated_at ON public.projects;
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 11. REALTIME for chat messages -------------------------------------------
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- 12. STORAGE bucket for project files --------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-files', 'project-files', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload files
DROP POLICY IF EXISTS "project_files_upload" ON storage.objects;
CREATE POLICY "project_files_upload" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'project-files');

DROP POLICY IF EXISTS "project_files_public_read" ON storage.objects;
CREATE POLICY "project_files_public_read" ON storage.objects FOR SELECT
  USING (bucket_id = 'project-files');


-- 13. DESIGNER APPROVAL WORKFLOW -------------------------------------------
-- Clients and admins are approved instantly; designers stay 'pending' until an admin approves them.
ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS approval_status TEXT
    CHECK (approval_status IN ('pending','approved','rejected')) DEFAULT 'pending';
ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES public.user_profiles(id);
ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;

UPDATE public.user_profiles
SET approval_status = 'approved'
WHERE role IN ('client','admin') AND (approval_status IS NULL OR approval_status = 'pending');
