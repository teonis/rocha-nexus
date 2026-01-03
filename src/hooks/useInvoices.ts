
import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabaseClient';
import { Invoice } from '@/types';

export const useInvoices = (branchId?: string | null, showAll: boolean = false) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInvoices = async () => {
    setLoading(true);
    let query = supabase
      .from('invoices')
      .select('*')
      .order('due_date', { ascending: true });
    
    if (!showAll && branchId) {
        query = query.eq('branch_id', branchId);
    }

    const { data, error } = await query;
    
    if (!error && data) setInvoices(data as Invoice[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchInvoices();
    const channel = supabase
      .channel('invoices_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'invoices' }, () => {
        fetchInvoices();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [branchId, showAll]);

  const createInvoice = async (inv: Partial<Invoice>) => {
    const payload = { ...inv };
    if (!payload.branch_id && branchId && !showAll) {
        payload.branch_id = branchId;
    }

    const { error } = await supabase.from('invoices').insert([payload]);
    if (error) throw error;
    fetchInvoices();
  };

  const updateInvoice = async (id: string, updates: Partial<Invoice>) => {
    const { error } = await supabase.from('invoices').update(updates).eq('id', id);
    if (error) throw error;
    fetchInvoices();
  };

  const deleteInvoice = async (id: string) => {
    const { error } = await supabase.from('invoices').delete().eq('id', id);
    if (error) throw error;
    fetchInvoices();
  };

  return { invoices, loading, createInvoice, updateInvoice, deleteInvoice };
};
