import React from 'react';
import { X, ShieldCheck, FileText } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const TermsPageModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#FF6B00]/10 text-[#FF6B00] rounded-xl">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Termos e Condições de Uso - ZUNGA</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Última atualização: Julho de 2026</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-4 leading-relaxed">
          <section>
            <h4 className="font-bold text-slate-900 dark:text-white mb-1">1. Aceitação dos Termos</h4>
            <p>Ao criar uma conta na plataforma ZUNGA ("Comprar. Vender. Crescer."), o utilizador concorda expressamente em cumprir todas as regras, políticas de privacidade e termos legais descritos neste documento.</p>
          </section>

          <section>
            <h4 className="font-bold text-slate-900 dark:text-white mb-1">2. Perfis de Conta e Responsabilidades</h4>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Cliente:</strong> Responsável por manter credenciais seguras e fornecer dados verídicos para entregas e pagamentos.</li>
              <li><strong>Vendedor:</strong> Obrigou-se a disponibilizar produtos legítimos, informações corretas e cumprir os prazos de entrega das encomendas na plataforma.</li>
              <li><strong>Administrador:</strong> Zela pelo cumprimento das políticas comunitárias, aprovação de lojas e prevenção de fraudes.</li>
            </ul>
          </section>

          <section>
            <h4 className="font-bold text-slate-900 dark:text-white mb-1">3. Segurança dos Dados e Privacidade</h4>
            <p>Os dados dos utilizadores são encriptados e protegidos recorrendo a encriptação de ponta a ponta e Row Level Security (RLS) através da infraestrutura Supabase. O número de telefone e e-mail são utilizados estritamente para autenticação e comunicações de transação.</p>
          </section>

          <section>
            <h4 className="font-bold text-slate-900 dark:text-white mb-1">4. Verificação de Email e Suspensão</h4>
            <p>A ZUNGA reserva-se ao direito de suspender ou limitar temporariamente contas cujos e-mails não tenham sido confirmados ou que demonstrem atividade suspeita de fraude.</p>
          </section>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#FF6B00] text-white hover:bg-[#e05e00] transition-colors"
          >
            Li e Compreendi
          </button>
        </div>
      </div>
    </div>
  );
};
