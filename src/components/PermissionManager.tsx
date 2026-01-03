import React, { useState } from 'react';
import { Loader2, AlertCircle, CheckCircle2, Circle } from 'lucide-react';
import { useRoles } from '@/hooks/useRoles';
import { useFeatures } from '@/hooks/useFeatures';
import { supabase } from '@/services/supabaseClient';
import { Feature } from '@/types';

export const PermissionManager = () => {
  const { roles, loading: rolesLoading } = useRoles();
  const { features, loading: featuresLoading } = useFeatures();
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [rolePermissions, setRolePermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRoleSelect = async (roleId: string) => {
    try {
      setLoading(true);
      setError(null);
      setSelectedRole(roleId);

      const { data, error: fetchError } = await supabase
        .from('role_permissions')
        .select('feature_id')
        .eq('role_id', roleId);

      if (fetchError) throw fetchError;
      
      // Fix: Cast data to any[] because supabase un-typed select returns unknown or any
      const permissions = (data as any[]) || [];
      setRolePermissions(permissions.map((p: any) => p.feature_id));
    } catch (err: any) {
      console.error('Erro ao buscar permissões:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const togglePermission = async (featureId: string) => {
    if (!selectedRole) return;

    try {
      setLoading(true);
      setError(null);

      const hasPermission = rolePermissions.includes(featureId);

      if (hasPermission) {
        // Revogar permissão
        const { error: deleteError } = await supabase
          .from('role_permissions')
          .delete()
          .eq('role_id', selectedRole)
          .eq('feature_id', featureId);

        if (deleteError) throw deleteError;
        setRolePermissions(rolePermissions.filter(id => id !== featureId));
      } else {
        // Conceder permissão
        const { error: insertError } = await supabase
          .from('role_permissions')
          .insert([{ role_id: selectedRole, feature_id: featureId }]);

        if (insertError) throw insertError;
        setRolePermissions([...rolePermissions, featureId]);
      }
    } catch (err: any) {
      console.error('Erro ao alterar permissão:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const groupedFeatures = features.reduce((acc, feature) => {
    if (!acc[feature.module]) acc[feature.module] = [];
    acc[feature.module].push(feature);
    return acc;
  }, {} as Record<string, Feature[]>);

  if (rolesLoading || featuresLoading) {
    return <div className="flex items-center justify-center h-96"><Loader2 className="animate-spin text-indigo-600 h-8 w-8" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Gerenciamento de Permissões</h2>
        <p className="text-slate-500 mt-1">Configure quais funcionalidades cada role pode acessar.</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={18} />
          <div className="text-red-700 text-sm">{error}</div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Seleção de Role */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="font-semibold text-slate-800 mb-4">Roles</h3>
          <div className="space-y-2">
            {(roles as any[]).map((role) => (
              <button
                key={role.id}
                onClick={() => handleRoleSelect(role.id)}
                className={`w-full text-left px-4 py-2 rounded-lg transition ${
                  selectedRole === role.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                }`}
              >
                {role.name}
              </button>
            ))}
          </div>
        </div>

        {/* Permissões por Módulo */}
        <div className="lg:col-span-2 space-y-4">
          {selectedRole ? (
            Object.entries(groupedFeatures).map(([module, moduleFeatures]) => (
              <div key={module} className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-slate-800 mb-4 capitalize">{module}</h3>
                <div className="space-y-3">
                  {(moduleFeatures as Feature[]).map((feature) => (
                    <button
                      key={feature.id}
                      onClick={() => togglePermission(feature.id)}
                      disabled={loading}
                      className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition disabled:opacity-50"
                    >
                      {rolePermissions.includes(feature.id) ? (
                        <CheckCircle2 className="text-emerald-600 flex-shrink-0" size={20} />
                      ) : (
                        <Circle className="text-slate-300 flex-shrink-0" size={20} />
                      )}
                      <div className="text-left">
                        <div className="font-medium text-slate-800">{feature.name}</div>
                        <div className="text-xs text-slate-500">{feature.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="bg-slate-50 rounded-xl border-2 border-dashed p-8 text-center text-slate-400">
              Selecione um role para gerenciar suas permissões
            </div>
          )}
        </div>
      </div>
    </div>
  );
};