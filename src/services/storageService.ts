import { supabase } from './supabaseClient';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const uploadFile = async (
  bucket: 'documents' | 'assets-images' | 'invoices',
  path: string,
  file: File
): Promise<string> => {
  try {
    // Validar tamanho do arquivo
    if (file.size > MAX_FILE_SIZE) {
      throw new Error(`Arquivo muito grande (${(file.size / 1024 / 1024).toFixed(1)}MB). Máximo permitido: 10MB`);
    }

    // Validar tipo de arquivo para cada bucket
    const allowedTypes: Record<string, string[]> = {
      'documents': ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'text/plain'],
      'assets-images': ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      'invoices': ['application/pdf', 'image/jpeg', 'image/png']
    };

    if (allowedTypes[bucket] && !allowedTypes[bucket].includes(file.type)) {
      throw new Error(`Tipo de arquivo não permitido para ${bucket}. Tipos aceitos: ${allowedTypes[bucket].join(', ')}`);
    }

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      // Mensagens de erro mais amigáveis
      if (error.message.includes('Bucket not found') || error.message.includes('not found')) {
        throw new Error(`Bucket "${bucket}" não existe. Configure no Supabase Storage.`);
      }
      if (error.message.includes('row-level security') || error.message.includes('Policy')) {
        throw new Error(`Sem permissão para upload. Verifique as políticas do bucket "${bucket}".`);
      }
      if (error.message.includes('duplicate') || error.message.includes('already exists')) {
        throw new Error('Arquivo com este nome já existe. Tente novamente.');
      }
      throw error;
    }

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return publicUrl;
  } catch (error: any) {
    console.error('Storage Upload Error:', error);
    throw new Error(error.message || 'Falha no upload do arquivo.');
  }
};

export const deleteFile = async (bucket: string, path: string) => {
  try {
    const { error } = await supabase.storage.from(bucket).remove([path]);
    if (error) {
      if (error.message.includes('not found')) {
        console.warn('Arquivo não encontrado para deletar:', path);
        return; // Não é erro crítico
      }
      throw error;
    }
  } catch (error: any) {
    console.error('Storage Delete Error:', error);
    throw new Error(error.message || 'Falha ao deletar arquivo.');
  }
};
