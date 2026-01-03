
import React, { useState } from 'react';
import { useDocuments } from '@/hooks/useDocuments';
import { useBranches } from '@/hooks/useBranches';
import { uploadFile } from '@/services/storageService';
import { analyzeDocument } from '@/services/geminiService';
import { FileText, UploadCloud, Loader2, CheckCircle, AlertTriangle, Cpu, MapPin } from 'lucide-react';
import { UrgencyLevel, BizDocument } from '@/types';

interface DocumentCenterProps {
  branchId: string | null;
  showAll: boolean;
}

export const DocumentCenter: React.FC<DocumentCenterProps> = ({ branchId, showAll }) => {
  const { documents, addDocument } = useDocuments(branchId, showAll);
  const { branches } = useBranches();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [docType, setDocType] = useState<'Geral' | 'Nota Fiscal'>('Geral');
  // Need to capture branch for upload explicitly if showing all
  const [uploadBranchId, setUploadBranchId] = useState<string>(!showAll && branchId ? branchId : '');

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      // 1. Upload
      const path = `doc_${Date.now()}_${file.name}`;
      const publicUrl = await uploadFile('documents', path, file);

      // 2. AI Analysis
      const analysis = await analyzeDocument(file);

      // 3. Save to DB
      await addDocument({
        title: file.name,
        file_url: publicUrl,
        type: docType,
        is_analyzed: true,
        analysis: analysis,
        branch_id: uploadBranchId || (branchId && !showAll ? branchId : undefined)
      });

    } catch (error: any) {
      alert(`Erro no processamento: ${error.message}`);
    } finally {
      setIsProcessing(false);
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="md:w-1/3 space-y-4">
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-6">
            <h2 className="text-xl font-bold text-indigo-900 mb-2">Upload Inteligente</h2>
            <p className="text-sm text-indigo-700 mb-4">Selecione o tipo de documento. Nossa IA irá ler, classificar e extrair dados automaticamente.</p>
            
            <div className="space-y-3 mb-4">
               {/* Branch Select for Upload */}
               <div>
                 <label className="text-xs font-bold text-indigo-800 uppercase block mb-1">Sede do Documento</label>
                 <div className="relative">
                   <MapPin className="absolute left-2 top-2.5 text-indigo-500 h-4 w-4" />
                   <select 
                      className="w-full pl-8 pr-2 py-2 text-sm border border-indigo-200 rounded-lg bg-white"
                      value={uploadBranchId}
                      onChange={e => setUploadBranchId(e.target.value)}
                      disabled={!showAll && !!branchId}
                   >
                      <option value="">Selecione a sede...</option>
                      {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                   </select>
                 </div>
               </div>

               <div className="flex gap-2">
                  <button onClick={() => setDocType('Geral')} className={`flex-1 py-2 text-sm rounded-lg border ${docType === 'Geral' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-indigo-200 text-indigo-600'}`}>Geral</button>
                  <button onClick={() => setDocType('Nota Fiscal')} className={`flex-1 py-2 text-sm rounded-lg border ${docType === 'Nota Fiscal' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-indigo-200 text-indigo-600'}`}>Nota Fiscal</button>
               </div>
            </div>

            <label className="block w-full border-2 border-dashed border-indigo-300 rounded-xl p-8 text-center cursor-pointer hover:bg-white transition bg-white/50 relative">
               <input type="file" className="hidden" onChange={handleFileUpload} disabled={isProcessing} accept=".pdf,.jpg,.png,.txt" />
               {isProcessing ? (
                 <div className="flex flex-col items-center">
                    <Loader2 className="animate-spin text-indigo-600 h-8 w-8 mb-2" />
                    <span className="text-sm font-medium text-indigo-800">Analisando com Gemini...</span>
                 </div>
               ) : (
                 <div className="flex flex-col items-center">
                    <UploadCloud className="text-indigo-400 h-10 w-10 mb-2" />
                    <span className="text-sm font-medium text-indigo-900">Clique para enviar</span>
                    <span className="text-xs text-indigo-500 mt-1">PDF, Imagens ou Texto</span>
                 </div>
               )}
            </label>
          </div>
          
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
             <h3 className="font-semibold text-slate-800 flex items-center gap-2 text-sm mb-3">
               <Cpu size={16} className="text-purple-600" /> Capacidades da IA
             </h3>
             <ul className="space-y-2 text-xs text-slate-600">
               <li className="flex gap-2"><CheckCircle size={14} className="text-emerald-500" /> Extração automática de dados</li>
               <li className="flex gap-2"><CheckCircle size={14} className="text-emerald-500" /> Classificação de urgência</li>
               <li className="flex gap-2"><CheckCircle size={14} className="text-emerald-500" /> Detecção de riscos contratuais</li>
             </ul>
          </div>
        </div>

        <div className="md:w-2/3 space-y-4">
           <div className="flex justify-between items-center">
             <h3 className="font-bold text-slate-800 text-lg">Documentos Processados</h3>
             {showAll && <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">Todas as Sedes</span>}
           </div>
           
           <div className="space-y-4 h-[600px] overflow-y-auto pr-2">
              {documents.map(doc => (
                <div key={doc.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition">
                   <div className="flex justify-between items-start mb-3">
                      <div className="flex gap-3">
                         <div className="bg-slate-100 p-2 rounded-lg h-fit"><FileText className="text-slate-500" /></div>
                         <div>
                            <h4 className="font-bold text-slate-800">{doc.title}</h4>
                            <div className="flex gap-2 text-xs text-slate-500 mt-1">
                               <span>{new Date(doc.upload_date).toLocaleDateString()}</span>
                               <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-600">{doc.analysis?.category || doc.type}</span>
                               <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 rounded font-bold">{branches.find(b => b.id === doc.branch_id)?.code || '---'}</span>
                            </div>
                         </div>
                      </div>
                      {doc.analysis?.urgency && (
                         <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                            doc.analysis.urgency === UrgencyLevel.CRITICAL ? 'bg-red-100 text-red-700' : 
                            doc.analysis.urgency === UrgencyLevel.HIGH ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'
                         }`}>
                           {doc.analysis.urgency}
                         </span>
                      )}
                   </div>
                   
                   {doc.analysis && (
                     <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-700 mb-2">
                        <p className="line-clamp-3">{doc.analysis.summary}</p>
                     </div>
                   )}
                   
                   {doc.analysis?.recommendations && (
                      <div className="space-y-1">
                         {doc.analysis.recommendations.slice(0, 2).map((rec, i) => (
                            <div key={i} className="flex gap-2 text-xs text-slate-600">
                               <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                               {rec}
                            </div>
                         ))}
                      </div>
                   )}
                </div>
              ))}
              {documents.length === 0 && <div className="text-center py-10 text-slate-400">Nenhum documento encontrado.</div>}
           </div>
        </div>
      </div>
    </div>
  );
};
