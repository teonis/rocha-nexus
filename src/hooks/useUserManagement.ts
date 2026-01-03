import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabaseClient';
import { User } from '@/types';

export const useUserManagement = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchApprovedUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) return;
      
      const { data: userData } = await supabase
        .from('users')
        .select('organization_id')
        .eq('id', currentUser.id)
        .maybeSingle();
      
      if (!userData?.organization_id) {
          setUsers([]);
          return;
      }
      
      const { data, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('organization_id', userData.organization_id)
        .eq('status', 'approved')
        .order('name', { ascending: true });
      
      if (fetchError) throw fetchError;
      setUsers(data || []);
    } catch (err: any) {
      console.error('Erro ao buscar usuários:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId: string, roleId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const { error: updateError } = await supabase
        .from('users')
        .update({ role_id: roleId })
        .eq('id', userId);
      
      if (updateError) throw updateError;
      await fetchApprovedUsers();
    } catch (err: any) {
      console.error('Erro ao atualizar role:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateUserInfo = async (userId: string, updates: Partial<User>) => {
    try {
      setLoading(true);
      setError(null);
      
      const { error: updateError } = await supabase
        .from('users')
        .update(updates)
        .eq('id', userId);
      
      if (updateError) throw updateError;
      await fetchApprovedUsers();
    } catch (err: any) {
      console.error('Erro ao atualizar usuário:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const { error: deleteError } = await supabase
        .from('users')
        .delete()
        .eq('id', userId);
      
      if (deleteError) throw deleteError;
      await fetchApprovedUsers();
    } catch (err: any) {
      console.error('Erro ao deletar usuário:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovedUsers();
  }, []);

  return {
    users,
    loading,
    error,
    fetchApprovedUsers,
    updateUserRole,
    updateUserInfo,
    deleteUser
  };
};