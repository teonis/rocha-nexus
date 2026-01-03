
import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabaseClient';
import { Asset } from '@/types';

export const useAssets = (branchId?: string | null, showAll: boolean = false) => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAssets = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('assets')
        .select('*')
        .order('created_at', { ascending: false });
      
      // Filter by branch if not showing all and a branch is selected
      if (!showAll && branchId) {
        query = query.eq('branch_id', branchId);
      }
      
      const { data, error } = await query;
      
      if (error) throw error;
      setAssets(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();

    // Setup realtime listener (filtered by logic in callback or refresh)
    const channel = supabase
      .channel('assets_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'assets' }, () => {
        fetchAssets();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [branchId, showAll]);

  const createAsset = async (asset: Partial<Asset>) => {
    // Inject selected branch if not present
    const payload = { ...asset };
    if (!payload.branch_id && branchId && !showAll) {
        payload.branch_id = branchId;
    }

    const { error } = await supabase.from('assets').insert([payload]);
    if (error) throw error;
    fetchAssets();
  };

  const updateAsset = async (id: string, updates: Partial<Asset>) => {
    const { error } = await supabase.from('assets').update(updates).eq('id', id);
    if (error) throw error;
    fetchAssets();
  };

  const deleteAsset = async (id: string) => {
    const { error } = await supabase.from('assets').delete().eq('id', id);
    if (error) throw error;
    fetchAssets();
  };

  return { assets, loading, error, createAsset, updateAsset, deleteAsset };
};
