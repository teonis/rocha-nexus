import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabaseClient';

export interface Role {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  is_system: boolean;
  created_at?: string;
  updated_at?: string;
}

export const useRoles = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      const { data: userData } = await supabase
        .from('users')
        .select('organization_id')
        .eq('id', user.id)
        .maybeSingle();
      
      if (!userData?.organization_id) {
          setRoles([]);
          return;
      }
      
      const { data, error: fetchError } = await supabase
        .from('roles')
        .select('*')
        .eq('organization_id', userData.organization_id)
        .order('name', { ascending: true });
      
      if (fetchError) throw fetchError;
      setRoles(data || []);
    } catch (err: any) {
      console.error('Erro ao buscar roles:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createRole = async (roleData: Omit<Role, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      setLoading(true);
      setError(null);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');
      
      const { data: userData } = await supabase
        .from('users')
        .select('organization_id')
        .eq('id', user.id)
        .maybeSingle();
      
      if (!userData?.organization_id) throw new Error('Usuário sem organização vinculada');
      
      const { data, error: insertError } = await supabase
        .from('roles')
        .insert([{
          ...roleData,
          organization_id: userData.organization_id
        }])
        .select()
        .single();
      
      if (insertError) throw insertError;
      await fetchRoles();
      return data;
    } catch (err: any) {
      console.error('Erro ao criar role:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  return {
    roles,
    loading,
    error,
    fetchRoles,
    createRole
  };
};