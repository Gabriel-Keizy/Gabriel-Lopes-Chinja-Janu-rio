import React from 'react';
import { ShoppingBag, ShieldCheck, Lock, Globe } from 'lucide-react';

interface Props {
  onNavigate: (path: string) => void;
  onOpenTerms: () => void;
}

export const Footer: React.FC<Props> = ({ onNavigate, onOpenTerms }) => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FF6B00] flex items-center justify-center text-white font-bold">
                <ShoppingBag className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="text-xl font-black text-white">
                ZUNGA<span className="text-[#FF6B00]">.</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              A plataforma marketplace moderna para Angola e África. Conectando Clientes, Vendedores e Empreendedores com segurança total.
            </p>
            <div className="text-[11px] font-semibold text-[#FF6B00]">
              "Comprar. Vender. Crescer."
            </div>
          </div>

          {/* Quick Nav */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Módulo de Autenticação</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <button onClick={() => onNavigate('/login')} className="hover:text-white transition-colors">
                  Acesso de Utilizador (Login)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/registar')} className="hover:text-white transition-colors">
                  Criar Nova Conta (Registo)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/recuperar-senha')} className="hover:text-white transition-colors">
                  Recuperação de Palavra-passe
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/perfil')} className="hover:text-white transition-colors">
                  Perfil de Utilizador
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/gestao-conta')} className="hover:text-white transition-colors">
                  Gestão e Segurança da Conta
                </button>
              </li>
            </ul>
          </div>

          {/* Perfis & Dashboards */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Tipos de Conta</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                <span><strong>Cliente:</strong> Compras, Favoritos & Encomendas</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                <span><strong>Vendedor:</strong> Lojas, Produtos & Vendas</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                <span><strong>Administrador:</strong> Gestão Global & Aprovações</span>
              </li>
            </ul>
          </div>

          {/* Security & Tech */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Segurança & Tecnologia</h4>
            <div className="space-y-3 text-xs text-slate-400">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Supabase Auth, JWT Tokens & Row Level Security (RLS)</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                <span>Proteção contra acessos não autorizados e Rate Limiting</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Globe className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>Servidores de Alta Disponibilidade em Nuvem</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div>
            © {new Date().getFullYear()} ZUNGA Marketplace. Todos os direitos reservados.
          </div>
          <div className="flex items-center gap-4">
            <button onClick={onOpenTerms} className="hover:text-slate-300 transition-colors">
              Termos & Condições
            </button>
            <span>•</span>
            <span className="text-slate-400">Política de Privacidade</span>
            <span>•</span>
            <span className="text-emerald-400 font-semibold">Sistemas Operacionais 100%</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
