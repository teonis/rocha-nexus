import React, { useState } from 'react';
import { Box, Mail, Lock, User as UserIcon, ArrowRight, Loader2, AlertTriangle, Info, Terminal } from 'lucide-react';
import { supabase } from '@/services/supabaseClient';
import { UserStatus } from '@/types';

interface LoginPageProps {
  onLoginSuccess?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [debugSql, setDebugSql] = useState<string | null>(null);
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const checkUserStatus = async (userId: string) => {
    // We try to fetch the user. maybeSingle() returns { data: null, error: null } if no rows.
    // It returns { data: null, error: object } if there is a DB error (like recursion).
    return await supabase
      .from('users')
      .select('status, rejection_reason')
      .eq('id', userId)
      .maybeSingle();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    setDebugSql(null);
    
    try {
      if (isRegistering) {
        // 1. Sign Up
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
            },
          },
        });
        
        if (signUpError) throw signUpError;
        
        if (data.user) {
          // 2. Insert into users table manually
          const { error: dbError } = await supabase.from('users').insert([{
             id: data.user.id,
             email: email,
             name: name,
             status: 'pending', // Default status
             role: 'viewer' // Default role
          }]).select();

          if (dbError && dbError.code !== '23505') { // 23505 is unique_violation
             console.warn("DB Insert warning:", dbError.message);
          }

          setMessage("Cadastro realizado! Aguarde a aprovação do administrador.");
          setIsRegistering(false);
          // Auto logout for security until approved
          await supabase.auth.signOut();
        }

      } else {
        // 1. Sign In
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        
        if (signInError) throw signInError;

        if (data.user) {
           // 2. Check Status
           const { data: userData, error: statusError } = await checkUserStatus(data.user.id);
           
           if (statusError) {
             const errCode = statusError.code;
             const errMsg = statusError.message || JSON.stringify(statusError);
             
             // Handle Infinite Recursion (42P17) specific case logic
             // We prioritize this check to avoid logging unnecessary errors for the admin bypass
             if (errCode === '42P17' || errMsg.includes("infinite recursion")) {
                console.warn("DB Policy Recursion detected (42P17). Checking for admin bypass.");
                
                // EMERGENCY BYPASS FOR ADMIN
                if (email === 'teonisr@gmail.com') {
                   console.warn("Admin bypass activated successfully.");
                   if (onLoginSuccess) onLoginSuccess();
                   return;
                }

                // For non-admins, show the technical fix
                setError("Erro Crítico no Banco de Dados: Loop Infinito nas Políticas de Segurança (RLS).");
                setDebugSql(`-- Execute isto no SQL Editor do Supabase para corrigir:
DROP POLICY IF EXISTS "Users can view their own data" ON users;
CREATE POLICY "Users can view their own data" ON users 
FOR SELECT USING (auth.uid() = id);

-- Para inserção:
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON users;
CREATE POLICY "Enable insert for authenticated users only" ON users 
FOR INSERT WITH CHECK (auth.uid() = id);`);
                
                await supabase.auth.signOut();
                return;
             }
             
             // Log unknown errors
             console.error("Status Check Error Details:", JSON.stringify(statusError, null, 2));
             setError(`Erro ao verificar cadastro: ${errMsg}`);
             await supabase.auth.signOut();
             return;
           }
           
           if (userData) {
             if (userData.status === 'pending') {
               window.location.reload(); 
               return; 
             }
             if (userData.status === 'rejected') {
                window.location.reload();
                return;
             }
           } else {
             // User exists in Auth but not in public.users table.
             // Try to create the record.
             const { error: insertError } = await supabase.from('users').insert([{
               id: data.user.id,
               email: data.user.email,
               name: data.user.user_metadata.full_name || 'Usuário',
               status: 'pending',
               role: 'viewer'
             }]);

             if (insertError) {
                const insertMsg = insertError.message || JSON.stringify(insertError);
                
                // If insert fails with recursion (likely if policy checks exist), handle gracefully
                if (insertError.code === '42P17' || insertMsg.includes('infinite recursion')) {
                    if (email === 'teonisr@gmail.com') {
                        if (onLoginSuccess) onLoginSuccess();
                        return;
                    }
                    setError("Erro ao criar perfil: Bloqueio por política recursiva no banco.");
                    setDebugSql(`-- Correção necessária no Supabase SQL Editor:
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON "public"."users";
CREATE POLICY "Enable insert for authenticated users only" ON "public"."users" 
FOR INSERT WITH CHECK (auth.uid() = id);`);
                } else {
                    console.error("Insert User Error:", insertMsg);
                    setError(`Erro ao criar perfil de usuário: ${insertMsg}`);
                }
                await supabase.auth.signOut();
                return;
             }
             
             window.location.reload();
             return;
           }

           // If approved, proceed
           if (onLoginSuccess) onLoginSuccess();
        }
      }
    } catch (err: any) {
      const msg = err.message || JSON.stringify(err);
      console.error("Auth Error:", msg);
      setError(typeof msg === 'string' ? msg : "Ocorreu um erro na autenticação.");
      if (!isRegistering) await supabase.auth.signOut();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row">
        
        {/* Left Side - Brand / Info */}
        <div className="md:w-1/2 bg-indigo-600 p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-8">
              <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                <Box className="text-white h-6 w-6" />
              </div>
              <span className="text-xl font-bold tracking-tight">ROCHA NEXUS</span>
            </div>
            
            <h2 className="text-3xl font-bold mb-4 leading-tight">
              Gestão Empresarial Inteligente
            </h2>
            <p className="text-indigo-100 leading-relaxed opacity-90">
              Controle total do seu patrimônio, manutenções e documentos com o poder da Inteligência Artificial.
            </p>
          </div>

          <div className="relative z-10 mt-12 md:mt-0">
            <div className="flex items-center gap-2 text-sm text-indigo-200">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-indigo-400 border-2 border-indigo-600"></div>
                <div className="w-8 h-8 rounded-full bg-indigo-300 border-2 border-indigo-600"></div>
                <div className="w-8 h-8 rounded-full bg-indigo-200 border-2 border-indigo-600"></div>
              </div>
              <span>Junte-se a equipe Rocha</span>
            </div>
          </div>

          {/* Decorative Circles */}
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-indigo-500 rounded-full opacity-50 blur-3xl"></div>
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-indigo-400 rounded-full opacity-30 blur-3xl"></div>
        </div>

        {/* Right Side - Form */}
        <div className="md:w-1/2 p-8 md:p-12">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-slate-800">
              {isRegistering ? 'Solicitar Acesso' : 'Bem-vindo de volta'}
            </h3>
            <p className="text-slate-500 text-sm mt-2">
              {isRegistering ? 'Preencha seus dados para solicitar aprovação' : 'Insira suas credenciais para acessar'}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex flex-col gap-2 animate-in slide-in-from-top-2">
              <div className="flex items-center gap-2">
                <AlertTriangle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
              {debugSql && (
                <div className="mt-2 bg-slate-900 text-green-400 p-3 rounded text-xs font-mono overflow-x-auto whitespace-pre-wrap border border-slate-700">
                    <div className="flex items-center gap-1 mb-1 text-slate-400 border-b border-slate-700 pb-1">
                        <Terminal size={10} /> CORREÇÃO SUGERIDA (SQL):
                    </div>
                    {debugSql}
                </div>
              )}
            </div>
          )}

          {message && (
            <div className="mb-4 p-3 bg-blue-50 text-blue-700 text-sm rounded-lg flex items-center gap-2 animate-in slide-in-from-top-2">
              <Info size={16} />
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegistering && (
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Nome Completo"
                  required={isRegistering}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white text-slate-900 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder-slate-400"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <input 
                type="email" 
                placeholder="Seu e-mail"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white text-slate-900 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder-slate-400"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <input 
                type="password" 
                placeholder="Sua senha"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white text-slate-900 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder-slate-400"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="animate-spin h-5 w-5" />
              ) : (
                <>
                  {isRegistering ? 'Solicitar Cadastro' : 'Entrar'}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            {isRegistering ? 'Já tem uma conta?' : 'Não tem uma conta?'}
            <button 
              onClick={() => { setIsRegistering(!isRegistering); setError(null); setMessage(null); setDebugSql(null); }}
              className="ml-2 text-indigo-600 font-semibold hover:underline"
            >
              {isRegistering ? 'Entrar' : 'Cadastre-se'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};