import React from 'react';
import { MapPin, Globe, ChevronDown } from 'lucide-react';
import { useBranches } from '@/hooks/useBranches';

interface BranchSelectorProps {
  selectedBranchId: string | null;
  showAllBranches: boolean;
  onBranchChange: (branchId: string | null) => void;
  onShowAllChange: (showAll: boolean) => void;
}

export const BranchSelector: React.FC<BranchSelectorProps> = ({
  selectedBranchId,
  showAllBranches,
  onBranchChange,
  onShowAllChange
}) => {
  const { branches, loading } = useBranches();

  // Determine current value for the select input
  const currentValue = showAllBranches ? 'ALL' : (selectedBranchId || '');

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    
    if (value === 'ALL') {
      onShowAllChange(true);
      // We keep the last selected branch ID in state, just toggle the view mode
    } else {
      onBranchChange(value);
      onShowAllChange(false);
    }
  };

  return (
    <div className="relative group min-w-[220px]">
      {/* Icon Overlay */}
      <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10 transition-colors">
        {showAllBranches ? (
          <Globe size={16} className="text-indigo-600" />
        ) : (
          <MapPin size={16} className="text-emerald-600" />
        )}
      </div>

      {/* Styled Select */}
      <select
        value={currentValue}
        onChange={handleChange}
        disabled={loading}
        className={`
          w-full pl-10 pr-10 py-2.5 
          appearance-none outline-none cursor-pointer
          text-sm font-medium transition-all duration-200
          border border-transparent rounded-full
          bg-slate-100 hover:bg-slate-200 text-slate-700
          focus:bg-white focus:border-indigo-200 focus:ring-4 focus:ring-indigo-500/10
        `}
      >
        <option value="ALL" className="font-semibold text-indigo-600">
          🌐 &nbsp; Visão Global (Todas)
        </option>
        
        {branches.length > 0 && (
          <optgroup label="Sedes">
            {branches.map(branch => (
              <option key={branch.id} value={branch.id}>
                📍 &nbsp; {branch.name}
              </option>
            ))}
          </optgroup>
        )}
        
        {branches.length === 0 && !loading && (
           <option disabled>Nenhuma sede cadastrada</option>
        )}
      </select>

      {/* Chevron Arrow */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
        <ChevronDown size={14} />
      </div>
    </div>
  );
};