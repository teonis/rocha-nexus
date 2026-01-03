import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabaseClient';
import { Asset, MaintenanceTask, Material, BizDocument } from '@/types';

export const useAppData = (user: any) => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceTask[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [documents, setDocuments] = useState<BizDocument[]>([]);
  const [loading, setLoading] = useState(true);

  // --- FETCH DATA ---
  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data: assetsData } = await supabase.from('assets').select('*').order('created_at', { ascending: false });
      const { data: maintData } = await supabase.from('maintenance_tasks').select('*').order('scheduled_date', { ascending: true });
      const { data: matData } = await supabase.from('materials').select('*').order('name', { ascending: true });
      const { data: docData } = await supabase.from('documents').select('*').order('upload_date', { ascending: false });

      if (assetsData) setAssets(mapAssets(assetsData));
      if (maintData) setMaintenance(mapMaintenance(maintData));
      if (matData) setMaterials(mapMaterials(matData));
      if (docData) setDocuments(mapDocuments(docData));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // --- REALTIME SUBSCRIPTIONS ---
  useEffect(() => {
    if (!user) return;

    fetchData();

    const channels = supabase
      .channel('custom-all-channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'assets' }, (payload) => {
        handleRealtimeUpdate(payload, setAssets, mapAssets);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'maintenance_tasks' }, (payload) => {
        handleRealtimeUpdate(payload, setMaintenance, mapMaintenance);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'materials' }, (payload) => {
        handleRealtimeUpdate(payload, setMaterials, mapMaterials);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'documents' }, (payload) => {
        handleRealtimeUpdate(payload, setDocuments, mapDocuments);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channels);
    };
  }, [user]);

  // --- CRUD HELPERS ---

  const handleRealtimeUpdate = (payload: any, setter: any, mapper: any) => {
    if (payload.eventType === 'INSERT') {
      setter((prev: any[]) => [mapper([payload.new])[0], ...prev]);
    } else if (payload.eventType === 'UPDATE') {
      setter((prev: any[]) => prev.map(item => item.id === payload.new.id ? mapper([payload.new])[0] : item));
    } else if (payload.eventType === 'DELETE') {
      setter((prev: any[]) => prev.filter(item => item.id !== payload.old.id));
    }
  };

  // ASSETS
  const saveAsset = async (asset: Asset, isEditing: boolean) => {
    const payload = {
      id: asset.id,
      name: asset.name,
      category: asset.category,
      location: asset.location,
      purchase_date: asset.purchase_date,
      value: asset.value,
      status: asset.status,
      user_id: user.id
    };

    if (isEditing) {
      const { error } = await supabase.from('assets').update(payload).eq('id', asset.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('assets').insert([payload]);
      if (error) throw error;
    }
  };

  const deleteAsset = async (id: string) => {
    const { error } = await supabase.from('assets').delete().eq('id', id);
    if (error) throw error;
  };

  // MAINTENANCE
  const saveMaintenance = async (task: MaintenanceTask, isEditing: boolean) => {
    const payload = {
      id: task.id,
      asset_id: task.asset_id,
      description: task.description,
      scheduled_date: task.scheduled_date,
      status: task.status,
      cost: task.cost,
      user_id: user.id
    };

    if (isEditing) {
      await supabase.from('maintenance_tasks').update(payload).eq('id', task.id);
    } else {
      await supabase.from('maintenance_tasks').insert([payload]);
    }
  };

  const deleteMaintenance = async (id: string) => {
    await supabase.from('maintenance_tasks').delete().eq('id', id);
  };

  // MATERIALS
  const saveMaterial = async (mat: Material, isEditing: boolean) => {
    const payload = {
      id: mat.id,
      name: mat.name,
      quantity: mat.quantity,
      min_threshold: mat.min_threshold,
      unit: mat.unit,
      category: mat.category,
      user_id: user.id
    };

    if (isEditing) {
      await supabase.from('materials').update(payload).eq('id', mat.id);
    } else {
      await supabase.from('materials').insert([payload]);
    }
  };

  const deleteMaterial = async (id: string) => {
    await supabase.from('materials').delete().eq('id', id);
  };

  // DOCUMENTS
  const addDocument = async (doc: BizDocument) => {
    const payload = {
      id: doc.id,
      title: doc.title,
      content: doc.content,
      upload_date: doc.upload_date,
      is_analyzed: doc.is_analyzed,
      analysis: doc.analysis,
      type: doc.type,
      user_id: user.id
    };
    const { error } = await supabase.from('documents').insert([payload]);
    if (error) throw error;
  };

  return {
    assets, saveAsset, deleteAsset,
    maintenance, saveMaintenance, deleteMaintenance,
    materials, saveMaterial, deleteMaterial,
    documents, addDocument,
    loading
  };
};

// --- MAPPERS (Snake_case DB -> Typescript Types which also happen to be Snake_case in types.ts) ---
const mapAssets = (data: any[]): Asset[] => data.map(item => ({
  id: item.id,
  name: item.name,
  category: item.category,
  location: item.location,
  purchase_date: item.purchase_date,
  value: item.value,
  status: item.status,
  asset_number: item.asset_number
}));

const mapMaintenance = (data: any[]): MaintenanceTask[] => data.map(item => ({
  id: item.id,
  asset_id: item.asset_id,
  description: item.description,
  scheduled_date: item.scheduled_date,
  status: item.status,
  cost: item.cost,
  priority: item.priority
}));

const mapMaterials = (data: any[]): Material[] => data.map(item => ({
  id: item.id,
  name: item.name,
  quantity: item.quantity,
  min_threshold: item.min_threshold,
  unit: item.unit,
  category: item.category
}));

const mapDocuments = (data: any[]): BizDocument[] => data.map(item => ({
  id: item.id,
  title: item.title,
  content: item.content,
  upload_date: item.upload_date,
  is_analyzed: item.is_analyzed,
  analysis: item.analysis,
  type: item.type
}));