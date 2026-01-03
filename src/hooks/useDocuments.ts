
import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabaseClient';
import { BizDocument } from '@/types';

export const useDocuments = (branchId?: string | null, showAll: boolean = false) => {
  const [documents, setDocuments] = useState<BizDocument[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDocs = async () => {
    setLoading(true);
    let query = supabase.from('documents').select('*').order('created_at', { ascending: false });

    if (!showAll && branchId) {
        query = query.eq('branch_id', branchId);
    }

    const { data } = await query;
    
    const mapped: BizDocument[] = (data || []).map((d: any) => ({
      id: d.id,
      document_number: d.document_number,
      title: d.title,
      content: d.content,
      file_url: d.file_url,
      upload_date: d.created_at,
      is_analyzed: d.is_analyzed,
      analysis: d.analysis,
      type: d.type,
      branch_id: d.branch_id
    }));
    setDocuments(mapped);
    setLoading(false);
  };

  useEffect(() => {
    fetchDocs();
    const channel = supabase
      .channel('docs_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'documents' }, () => {
        fetchDocs(); 
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [branchId, showAll]);

  const addDocument = async (doc: Partial<BizDocument>) => {
    const dbPayload = {
      title: doc.title,
      content: doc.content,
      file_url: doc.file_url,
      is_analyzed: doc.is_analyzed,
      analysis: doc.analysis,
      type: doc.type,
      branch_id: (!doc.branch_id && branchId && !showAll) ? branchId : doc.branch_id
    };
    const { error } = await supabase.from('documents').insert([dbPayload]);
    if (error) throw error;
    fetchDocs();
  };

  return { documents, loading, addDocument };
};
