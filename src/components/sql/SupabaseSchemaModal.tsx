import React, { useState } from 'react';
import { SUPABASE_RLS_SQL_SCHEMA, isSupabaseConfigured } from '../../lib/supabase';
import { ZUNGA_ENTERPRISE_SQL_SCHEMA } from '../../lib/zunga_sql_schema';
import { Database, Copy, Check, X, Shield, Server, Layers } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseSchemaModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [schemaType, setSchemaType] = useState<'enterprise' | 'profiles'>('enterprise');
  const { addToast } = useAuth();

  if (!isOpen) return null;

  const activeSql = schemaType === 'enterprise' ? ZUNGA_ENTERPRISE_SQL_SCHEMA : SUPABASE_RLS_SQL_SCHEMA;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeSql);
    setCopied(true);
    addToast('success', 'Código Copiado!', `Script SQL (${schemaType === 'enterprise' ? '16 Tabelas Enterprise' : 'Perfis & RLS'}) copiado para a área de transferência.`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#FF6B00]/10 text-[#FF6B00] rounded-xl">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                Esquema Supabase & Políticias RLS
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                  isSupabaseConfigured 
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                }`}>
                  {isSupabaseConfigured ? 'Supabase Conectado' : 'Modo Fallback Local'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Script SQL profissional para execução no editor SQL do Supabase
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selector Bar */}
        <div className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSchemaType('enterprise')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                schemaType === 'enterprise'
                  ? 'bg-[#FF6B00] text-white shadow'
                  : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              16 Tabelas Enterprise ZUNGA
            </button>
            <button
              onClick={() => setSchemaType('profiles')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                schemaType === 'profiles'
                  ? 'bg-[#FF6B00] text-white shadow'
                  : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Perfis & Auth RLS
            </button>
          </div>

          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF6B00] text-white hover:bg-[#e05e00] font-bold transition-colors shrink-0 shadow"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copiado!' : 'Copiar SQL'}
          </button>
        </div>

        {/* Code Content */}
        <div className="p-5 overflow-y-auto font-mono text-xs bg-slate-950 text-slate-100 dark:bg-black leading-relaxed max-h-[500px]">
          <pre className="whitespace-pre-wrap">{activeSql}</pre>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 text-xs">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <Server className="w-4 h-4 text-[#FF6B00]" />
            <span>
              {schemaType === 'enterprise' 
                ? 'Base de dados Completa: 16 Tabelas, Triggers, Vistas BI & RLS' 
                : 'Tabela: public.profiles | Enum: user_role, account_status'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 font-bold rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
