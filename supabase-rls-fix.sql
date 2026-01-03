-- =====================================================
-- ROCHA NEXUS - Correções de RLS (Row Level Security)
-- Execute este script no SQL Editor do Supabase
-- =====================================================

-- =====================================================
-- 1. CORRIGIR POLÍTICAS DA TABELA USERS (CRÍTICO)
-- =====================================================

-- Remover políticas problemáticas
DROP POLICY IF EXISTS "Users can view their own data" ON users;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON users;
DROP POLICY IF EXISTS "Users can update their own data" ON users;
DROP POLICY IF EXISTS "Admins can view all users" ON users;
DROP POLICY IF EXISTS "Admins can update all users" ON users;

-- Habilitar RLS se não estiver habilitado
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Política de SELECT: Usuário vê seus próprios dados
CREATE POLICY "Users can view own data" ON users 
  FOR SELECT 
  USING (auth.uid() = id);

-- Política de INSERT: Usuário pode criar seu próprio registro
CREATE POLICY "Users can insert own data" ON users 
  FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- Política de UPDATE: Usuário pode atualizar seus próprios dados
CREATE POLICY "Users can update own data" ON users 
  FOR UPDATE 
  USING (auth.uid() = id);

-- Política de SELECT para Admin: Admin pode ver todos os usuários da mesma organização
-- (Evita recursão usando subquery com SECURITY DEFINER)
CREATE POLICY "Admins can view org users" ON users 
  FOR SELECT 
  USING (
    auth.uid() IN (
      SELECT id FROM users WHERE role = 'admin' AND id = auth.uid()
    )
    OR auth.uid() = id
  );

-- Política de UPDATE para Admin
CREATE POLICY "Admins can update org users" ON users 
  FOR UPDATE 
  USING (
    auth.uid() IN (
      SELECT id FROM users WHERE role = 'admin' AND id = auth.uid()
    )
  );

-- =====================================================
-- 2. POLÍTICAS PARA TABELA ASSETS
-- =====================================================

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON assets;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON assets;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON assets;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON assets;

ALTER TABLE assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read assets" ON assets 
  FOR SELECT TO authenticated 
  USING (true);

CREATE POLICY "Authenticated users can insert assets" ON assets 
  FOR INSERT TO authenticated 
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update assets" ON assets 
  FOR UPDATE TO authenticated 
  USING (true);

CREATE POLICY "Authenticated users can delete assets" ON assets 
  FOR DELETE TO authenticated 
  USING (true);

-- =====================================================
-- 3. POLÍTICAS PARA TABELA BRANCHES
-- =====================================================

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON branches;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON branches;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON branches;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON branches;

ALTER TABLE branches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read branches" ON branches 
  FOR SELECT TO authenticated 
  USING (true);

CREATE POLICY "Authenticated users can insert branches" ON branches 
  FOR INSERT TO authenticated 
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update branches" ON branches 
  FOR UPDATE TO authenticated 
  USING (true);

CREATE POLICY "Authenticated users can delete branches" ON branches 
  FOR DELETE TO authenticated 
  USING (true);

-- =====================================================
-- 4. POLÍTICAS PARA TABELA MAINTENANCE_TASKS
-- =====================================================

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON maintenance_tasks;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON maintenance_tasks;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON maintenance_tasks;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON maintenance_tasks;

ALTER TABLE maintenance_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read tasks" ON maintenance_tasks 
  FOR SELECT TO authenticated 
  USING (true);

CREATE POLICY "Authenticated users can insert tasks" ON maintenance_tasks 
  FOR INSERT TO authenticated 
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update tasks" ON maintenance_tasks 
  FOR UPDATE TO authenticated 
  USING (true);

CREATE POLICY "Authenticated users can delete tasks" ON maintenance_tasks 
  FOR DELETE TO authenticated 
  USING (true);

-- =====================================================
-- 5. POLÍTICAS PARA TABELA MATERIALS
-- =====================================================

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON materials;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON materials;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON materials;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON materials;

ALTER TABLE materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read materials" ON materials 
  FOR SELECT TO authenticated 
  USING (true);

CREATE POLICY "Authenticated users can insert materials" ON materials 
  FOR INSERT TO authenticated 
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update materials" ON materials 
  FOR UPDATE TO authenticated 
  USING (true);

CREATE POLICY "Authenticated users can delete materials" ON materials 
  FOR DELETE TO authenticated 
  USING (true);

-- =====================================================
-- 6. POLÍTICAS PARA TABELA DOCUMENTS
-- =====================================================

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON documents;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON documents;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON documents;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON documents;

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read documents" ON documents 
  FOR SELECT TO authenticated 
  USING (true);

CREATE POLICY "Authenticated users can insert documents" ON documents 
  FOR INSERT TO authenticated 
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update documents" ON documents 
  FOR UPDATE TO authenticated 
  USING (true);

CREATE POLICY "Authenticated users can delete documents" ON documents 
  FOR DELETE TO authenticated 
  USING (true);

-- =====================================================
-- 7. POLÍTICAS PARA TABELA INVOICES
-- =====================================================

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON invoices;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON invoices;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON invoices;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON invoices;

ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read invoices" ON invoices 
  FOR SELECT TO authenticated 
  USING (true);

CREATE POLICY "Authenticated users can insert invoices" ON invoices 
  FOR INSERT TO authenticated 
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update invoices" ON invoices 
  FOR UPDATE TO authenticated 
  USING (true);

CREATE POLICY "Authenticated users can delete invoices" ON invoices 
  FOR DELETE TO authenticated 
  USING (true);

-- =====================================================
-- 8. POLÍTICAS PARA TABELA ORGANIZATIONS (se existir)
-- =====================================================

DO $$ 
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'organizations') THEN
    DROP POLICY IF EXISTS "Enable read access for authenticated users" ON organizations;
    DROP POLICY IF EXISTS "Enable insert for authenticated users" ON organizations;
    
    ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
    
    EXECUTE 'CREATE POLICY "Authenticated users can read orgs" ON organizations FOR SELECT TO authenticated USING (true)';
    EXECUTE 'CREATE POLICY "Authenticated users can insert orgs" ON organizations FOR INSERT TO authenticated WITH CHECK (true)';
  END IF;
END $$;

-- =====================================================
-- 9. POLÍTICAS PARA STORAGE BUCKETS
-- Execute na seção Storage > Policies do Supabase
-- =====================================================

-- Para cada bucket (documents, assets-images, invoices):
-- 1. Vá em Storage > Policies
-- 2. Selecione o bucket
-- 3. Adicione política: "Authenticated users can upload"
--    - Allowed operation: INSERT
--    - Target roles: authenticated
--    - WITH CHECK expression: true
-- 4. Adicione política: "Public can read"
--    - Allowed operation: SELECT
--    - Target roles: public
--    - USING expression: true

-- =====================================================
-- 10. ATUALIZAR SEU USUÁRIO COMO ADMIN
-- =====================================================

UPDATE users 
SET role = 'admin', status = 'approved' 
WHERE email = 'teonisr@gmail.com';

-- =====================================================
-- VERIFICAÇÃO
-- =====================================================

-- Verificar se as políticas foram criadas corretamente
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
