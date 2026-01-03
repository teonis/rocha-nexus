import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/services/supabaseClient';
import { User } from '@/types';

export const useUserApprovals = (currentUserEmail?: string) => {
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  // Checks if current user is the specific admin
  const isAdmin = currentUserEmail === 'teonisr@gmail.com';

  const fetchPendingUsers = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      // Assuming 'get_pending_users' RPC exists as per prompt
      // Alternatively, fetch directly from table if RPC fails or isn't set up yet
      const { data, error } = await supabase
        .rpc('get_pending_users');

      if (error) {
         // Fallback to direct select if RPC not found
         const { data: tableData, error: tableError } = await supabase
           .from('users')
           .select('*')
           .eq('status', 'pending');
         
         if (!tableError && tableData) {
            setPendingUsers(tableData as User[]);
         }
      } else if (data) {
        setPendingUsers(data as User[]);
      }
    } catch (error) {
      console.error("Error fetching pending users:", error);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  const approveUser = async (userId: string, adminId: string) => {
    try {
      const { error } = await supabase.rpc('approve_user', {
        user_id: userId,
        approved_by: adminId
      });

      if (error) {
         // Fallback manual update
         await supabase.from('users').update({
             status: 'approved',
             approved_by: adminId,
             approved_at: new Date().toISOString()
         }).eq('id', userId);
      }
      
      // Refresh list
      await fetchPendingUsers();
      return true;
    } catch (error) {
      console.error("Error approving user:", error);
      return false;
    }
  };

  const rejectUser = async (userId: string, adminId: string, reason: string) => {
    try {
      const { error } = await supabase.rpc('reject_user', {
        user_id: userId,
        rejected_by: adminId,
        reason: reason
      });

       if (error) {
         // Fallback manual update
         await supabase.from('users').update({
             status: 'rejected',
             rejection_reason: reason,
             rejected_at: new Date().toISOString()
         }).eq('id', userId);
      }

      // Refresh list
      await fetchPendingUsers();
      return true;
    } catch (error) {
      console.error("Error rejecting user:", error);
      return false;
    }
  };

  useEffect(() => {
    fetchPendingUsers();
  }, [fetchPendingUsers]);

  return {
    pendingUsers,
    loading,
    approveUser,
    rejectUser,
    refresh: fetchPendingUsers,
    isAdmin
  };
};
