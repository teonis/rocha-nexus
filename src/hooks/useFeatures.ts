import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabaseClient';

export interface Feature {
  id: string;
  organization_id: string;
  code: string;
  name: string;
  description?: string;
  module: string;
  action: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export const useFeatures = () => {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFeatures = async () => {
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
        setFeatures([]);
        return;
      }
      
      const { data, error: fetchError } = await supabase
        .from('features')
        .select('*')
        .eq('organization_id', userData.organization_id)
        .order('module', { ascending: true });
      
      if (fetchError) throw fetchError;
      setFeatures(data || []);
    } catch (err: any) {
      console.error('Erro ao buscar features:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeatures();
  }, []);

  return {
    features,
    loading,
    error,
    fetchFeatures
  };
};