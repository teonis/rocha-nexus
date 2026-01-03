
import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabaseClient';
import { Material } from '@/types';

export const useMaterials = (branchId?: string | null, showAll: boolean = false) => {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMaterials = async () => {
    setLoading(true);
    let query = supabase.from('materials').select('*').order('name');
    
    if (!showAll && branchId) {
        query = query.eq('branch_id', branchId);
    }

    const { data } = await query;
    if (data) setMaterials(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchMaterials();
    const channel = supabase
      .channel('materials_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'materials' }, () => {
        fetchMaterials();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [branchId, showAll]);

  const saveMaterial = async (mat: Partial<Material>) => {
    const payload = { ...mat };
    if (!payload.id && !payload.branch_id && branchId && !showAll) {
        payload.branch_id = branchId;
    }

    if (mat.id) {
      const { error } = await supabase.from('materials').update(payload).eq('id', mat.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('materials').insert([payload]);
      if (error) throw error;
    }
    fetchMaterials();
  };

  const deleteMaterial = async (id: string) => {
    const { error } = await supabase.from('materials').delete().eq('id', id);
    if (error) throw error;
    fetchMaterials();
  };

  return { materials, loading, saveMaterial, deleteMaterial };
};
