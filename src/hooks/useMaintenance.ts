
import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabaseClient';
import { MaintenanceTask } from '@/types';

export const useMaintenance = (branchId?: string | null, showAll: boolean = false) => {
  const [maintenance, setMaintenance] = useState<MaintenanceTask[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    setLoading(true);
    let query = supabase
      .from('maintenance_tasks')
      .select('*, assets(name)')
      .order('scheduled_date', { ascending: true });
    
    if (!showAll && branchId) {
       query = query.eq('branch_id', branchId);
    }

    const { data, error } = await query;
    
    if (!error && data) {
      // Map joined asset name
      const mapped = data.map((t: any) => ({
        ...t,
        asset_name: t.assets?.name
      }));
      setMaintenance(mapped);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
    const channel = supabase
      .channel('maint_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'maintenance_tasks' }, () => {
        fetchTasks(); 
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [branchId, showAll]);

  const createTask = async (task: Partial<MaintenanceTask>) => {
    const payload = { ...task };
    if (!payload.branch_id && branchId && !showAll) {
        payload.branch_id = branchId;
    }
    const { error } = await supabase.from('maintenance_tasks').insert([payload]);
    if (error) throw error;
    fetchTasks();
  };

  const updateTask = async (id: string, updates: Partial<MaintenanceTask>) => {
    const { error } = await supabase.from('maintenance_tasks').update(updates).eq('id', id);
    if (error) throw error;
    fetchTasks();
  };

  const deleteTask = async (id: string) => {
    const { error } = await supabase.from('maintenance_tasks').delete().eq('id', id);
    if (error) throw error;
    fetchTasks();
  };

  return { maintenance, loading, createTask, updateTask, deleteTask };
};
