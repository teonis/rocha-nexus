import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabaseClient';
import { Branch } from '@/types';

export const useBranches = () => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatError = (err: any): string => {
    if (typeof err === 'string') return err;
    if (err?.message) return err.message;
    return JSON.stringify(err);
  };

  const checkRecursionError = (err: any): boolean => {
    const msg = formatError(err).toLowerCase();
    return msg.includes('infinite recursion') || msg.includes('policy');
  };

  const getRecursionFixMessage = () => {
    return `ERRO CRÍTICO DE SISTEMA (RLS Loop):
    
    Execute este SQL no Supabase para corrigir:
    
    DROP POLICY IF EXISTS "Users can view their own data" ON users;
    CREATE POLICY "Users can view their own data" ON users 
    FOR SELECT USING (auth.uid() = id);
    
    DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON users;
    CREATE POLICY "Enable insert for authenticated users only" ON users 
    FOR INSERT WITH CHECK (auth.uid() = id);`;
  };

  const fetchBranches = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      // Attempt to get user profile
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('organization_id')
        .eq('id', user.id)
        .maybeSingle();
      
      // Silent fail on recursion during fetch to avoid blocking the UI completely
      if (userError) {
        if (checkRecursionError(userError)) {
           console.warn("Recursion detected in fetchBranches. Returning empty list.");
           setBranches([]);
           return;
        }
        throw userError;
      }
      
      if (!userData?.organization_id) {
        setBranches([]);
        return;
      }
      
      const { data, error: fetchError } = await supabase
        .from('branches')
        .select('*')
        .eq('organization_id', userData.organization_id)
        .order('name', { ascending: true });
      
      if (fetchError) throw fetchError;
      setBranches(data || []);
    } catch (err: any) {
      console.error('Erro ao buscar sedes:', err);
      setError(formatError(err));
    } finally {
      setLoading(false);
    }
  };

  const createBranch = async (branchData: Omit<Branch, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      setLoading(true);
      setError(null);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');
      
      // STEP 1: Bootstrap User Record
      let userData: any = null;
      
      // Try fetching first
      const { data: existingUser, error: fetchUserError } = await supabase
        .from('users')
        .select('organization_id')
        .eq('id', user.id)
        .maybeSingle();

      if (fetchUserError) {
         if (checkRecursionError(fetchUserError)) {
             throw new Error(getRecursionFixMessage());
         }
         console.warn("Error fetching user for branch creation:", fetchUserError);
      }

      userData = existingUser;

      // Ensure user exists in public table via upsert
      if (!userData) {
         const { error: upsertError } = await supabase
            .from('users')
            .upsert({ 
                id: user.id, 
                email: user.email, 
                name: user.user_metadata?.full_name || 'Admin',
                status: 'approved', 
                role: 'admin'
            }, { onConflict: 'id' });
         
         if (upsertError) {
             if (checkRecursionError(upsertError)) {
                 throw new Error(getRecursionFixMessage());
             }
             console.warn("User upsert warning:", upsertError);
         }
         
         // Refetch after upsert
         const { data: refetched, error: refetchError } = await supabase
            .from('users')
            .select('organization_id')
            .eq('id', user.id)
            .maybeSingle();
            
         if (refetchError && checkRecursionError(refetchError)) {
             throw new Error(getRecursionFixMessage());
         }
         
         userData = refetched;
      }
      
      // STEP 2: Bootstrap Organization if missing
      if (!userData?.organization_id) {
          // 1. Try to find an existing organization to attach to
          const { data: existingOrg } = await supabase
              .from('organizations')
              .select('id')
              .limit(1)
              .maybeSingle();
          
          let orgId = existingOrg?.id;

          // 2. If no organization exists, create one
          if (!orgId) {
             const { data: newOrg, error: createOrgError } = await supabase
                 .from('organizations')
                 .insert([{ name: 'Organização Principal' }])
                 .select('id')
                 .single();
                 
             if (createOrgError) {
                 if (checkRecursionError(createOrgError)) {
                     throw new Error(getRecursionFixMessage());
                 }
                 const msg = formatError(createOrgError);
                 throw new Error(`Erro ao criar organização: ${msg}`);
             }
             if (newOrg) orgId = newOrg.id;
          }

          // 3. Update user with the orgId
          if (orgId) {
              const { error: updateError } = await supabase
                  .from('users')
                  .update({ organization_id: orgId })
                  .eq('id', user.id);
              
              if (updateError) {
                  const msg = formatError(updateError);
                  throw new Error(`Erro ao vincular usuário: ${msg}`);
              }
              
              userData = { organization_id: orgId };
          }
      }
      
      if (!userData?.organization_id) throw new Error('Falha crítica: Usuário sem organização vinculada.');
      
      // STEP 3: Create Branch
      if (!branchData.name || !branchData.code) {
        throw new Error('Nome e código são obrigatórios');
      }
      
      const { data, error: insertError } = await supabase
        .from('branches')
        .insert([{
          ...branchData,
          organization_id: userData.organization_id,
          is_active: true
        }])
        .select()
        .single();
      
      if (insertError) throw insertError;
      await fetchBranches();
      return data;

    } catch (err: any) {
      console.error('Erro ao criar sede:', err);
      const displayError = formatError(err);
      setError(displayError);
      throw new Error(displayError);
    } finally {
      setLoading(false);
    }
  };

  const updateBranch = async (id: string, branchData: Partial<Branch>) => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error: updateError } = await supabase
        .from('branches')
        .update(branchData)
        .eq('id', id)
        .select()
        .single();
      
      if (updateError) throw updateError;
      await fetchBranches();
      return data;
    } catch (err: any) {
      console.error('Erro ao atualizar sede:', err);
      setError(formatError(err));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteBranch = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const { error: deleteError } = await supabase
        .from('branches')
        .delete()
        .eq('id', id);
      
      if (deleteError) throw deleteError;
      await fetchBranches();
    } catch (err: any) {
      console.error('Erro ao deletar sede:', err);
      setError(formatError(err));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  return {
    branches,
    loading,
    error,
    fetchBranches,
    createBranch,
    updateBranch,
    deleteBranch
  };
};