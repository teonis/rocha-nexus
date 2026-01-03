import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabaseClient';
import { AuditLog } from '@/types';

export const useAuditLog = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    // Note: Assuming 'audit_logs' view or table exists. 
    // If user names are in a separate profiles/users table, Supabase join syntax is needed.
    // For now, we fetch raw logs.
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (!error && data) {
      setLogs(data as AuditLog[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLogs();
    
    const channel = supabase
      .channel('audit_realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'audit_logs' }, (payload) => {
        setLogs(prev => [payload.new as AuditLog, ...prev]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return { logs, loading, refreshLogs: fetchLogs };
};
