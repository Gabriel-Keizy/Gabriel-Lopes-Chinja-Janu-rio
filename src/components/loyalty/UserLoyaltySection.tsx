import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { useCart } from '../../context/CartContext';
import { 
  Award, 
  Medal, 
  Trophy, 
  Crown, 
  Gem, 
  Star, 
  Sparkles, 
  Zap, 
  CheckCircle2, 
  Lock, 
  Gift, 
  ShoppingBag, 
  MessageSquare, 
  Copy, 
  TrendingUp, 
  ChevronRight, 
  ShieldCheck, 
  Heart,
  Plus
} from 'lucide-react';
import { motion } from 'motion/react';

interface UserLoyaltySectionProps {
  onNavigate: (path: string) => void;
}

export interface LoyaltyBadge {
  id: string;
  nome: string;
  descricao: string;
  icone: React.ReactNode;
  cor: string;
  pontos: number;
  unlocked: boolean;
  requisito: string;
  recompensa?: string;
  cupom?: string;
}

export const UserLoyaltySection: React.FC<UserLoyaltySectionProps> = ({ onNavigate }) => {
  const { user, addToast } = useAuth();
  const { orders } = useOrders();
  const { favorites, savedForLater } = useCart();

  // User stats calculations
  const clientOrders = orders.filter(o => o.cliente_id === user?.id || !o.cliente_id);
  const totalOrders = clientOrders.length;
  const completedOrders = clientOrders.filter(o => o.estado === 'ENTREGUE').length;

  // Mock initial reviews state with local capability to add new review
  const [reviews, setReviews] = useState([
    {
      id: 'rev-1',
      produtoNome: 'Sapatilhas Nike Air Force 1',
      vendedorNome: 'iStore Luanda',
      rating: 5,
      comentario: 'Excelente qualidade e entrega pontual em Luanda!',
      data: '02 de Agosto, 2026',
      pontosGanhos: 50
    }
  ]);

  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [selectedProductToReview, setSelectedProductToReview] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);

  const wishlistCount = favorites.length + savedForLater.length;
  const reviewsCount = reviews.length;

  // Points Calculation:
  // - 150 points per completed order
  // - 50 points per review left
  // - 20 points per wishlist item
  const totalPoints = (completedOrders * 150) + (totalOrders * 50) + (reviewsCount * 50) + (wishlistCount * 20);

  // Determine Loyalty Tier based on points or total orders
  let currentTier = {
    nome: 'Bronze Explorer',
    cor: 'from-amber-700 to-amber-900 text-amber-200 border-amber-600',
    iconBg: 'bg-amber-800/30 text-amber-400',
    badgeIcon: <Award className="w-8 h-8 text-amber-500" />,
    minPoints: 0,
    maxPoints: 300,
    descontoPct: 3,
    beneficios: [
      'Cupão de boas-vindas no ZUNGA',
      'Acumulação de 150 Pontos por compra efetuada',
      'Alertas antecipados de promoções'
    ]
  };

  if (totalPoints >= 300 && totalPoints < 800) {
    currentTier = {
      nome: 'Prata VIP',
      cor: 'from-[#607D8B] to-[#37474F] text-slate-100 border-slate-400',
      iconBg: 'bg-slate-700/50 text-slate-200',
      badgeIcon: <Medal className="w-8 h-8 text-slate-300" />,
      minPoints: 300,
      maxPoints: 800,
      descontoPct: 5,
      beneficios: [
        '5% de Desconto nas taxas de entrega em Luanda',
        'Atendimento prioritário via WhatsApp',
        'Acumula 2x pontos em compras de fim de semana',
        'Oferta de portes em compras acima de 50.000 Kz'
      ]
    };
  } else if (totalPoints >= 800 && totalPoints < 1500) {
    currentTier = {
      nome: 'Ouro Prestige',
      cor: 'from-amber-500 via-amber-600 to-yellow-600 text-amber-950 border-amber-300',
      iconBg: 'bg-amber-400/20 text-amber-300',
      badgeIcon: <Crown className="w-8 h-8 text-amber-400" />,
      minPoints: 800,
      maxPoints: 1500,
      descontoPct: 10,
      beneficios: [
        '10% de Desconto em lojas parceiras selecionadas',
        'Entregas expresso grátis em Luanda e Benguela',
        'Garantia estendida ZUNGA Proteção Total (+30 dias)',
        'Cupão exclusivo mensal de 10.000 Kz'
      ]
    };
  } else if (totalPoints >= 1500) {
    currentTier = {
      nome: 'Diamante Elite',
      cor: 'from-cyan-500 via-blue-600 to-indigo-800 text-cyan-100 border-cyan-300',
      iconBg: 'bg-cyan-500/20 text-cyan-300',
      badgeIcon: <Gem className="w-8 h-8 text-cyan-300" />,
      minPoints: 1500,
      maxPoints: 3000,
      descontoPct: 15,
      beneficios: [
        '15% de Desconto Permanente no checkout',
        'Gerente de conta pessoal dedicado',
        'Acesso VIP a ofertas relâmpago antes do lançamento público',
        'Acesso gratuito a eventos e exposições ZUNGA Angola'
      ]
    };
  }

  // Progress Percentage to next tier
  const tierProgressPct = Math.min(
    100,
    Math.round(((totalPoints - currentTier.minPoints) / (currentTier.maxPoints - currentTier.minPoints)) * 100)
  );

  // Badges Definitions
  const badges: LoyaltyBadge[] = [
    {
      id: 'primeira-compra',
      nome: 'Boas-Vindas ZUNGA',
      descricao: 'Efetuou a sua primeira compra no ecossistema ZUNGA Angola.',
      icone: <ShoppingBag className="w-6 h-6 text-[#FF6B00]" />,
      cor: 'bg-orange-500/10 text-orange-500 border-orange-500/30',
      pontos: 100,
      unlocked: totalOrders >= 1,
      requisito: 'Fazer 1 encomenda',
      recompensa: 'Cupão 5% OFF',
      cupom: 'ZUNGA-BEMVINDO'
    },
    {
      id: 'comprador-frequente',
      nome: 'Comprador Frequente',
      descricao: 'Concluiu 3 ou mais encomendas com sucesso.',
      icone: <Trophy className="w-6 h-6 text-amber-500" />,
      cor: 'bg-amber-500/10 text-amber-500 border-amber-500/30',
      pontos: 300,
      unlocked: totalOrders >= 3,
      requisito: '3 encomendas efetuadas',
      recompensa: 'Portes Grátis',
      cupom: 'ZUNGA-FRETEFREE'
    },
    {
      id: 'critico-confianca',
      nome: 'Crítico de Confiança',
      descricao: 'Partilhou a sua opinião honesta sobre produtos comprados.',
      icone: <Star className="w-6 h-6 text-amber-400 fill-amber-400" />,
      cor: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30',
      pontos: 150,
      unlocked: reviewsCount >= 1,
      requisito: 'Deixar 1 avaliação',
      recompensa: '+50 Pontos Bónus',
      cupom: 'ZUNGA-REVIEW50'
    },
    {
      id: 'embaixador-zunga',
      nome: 'Embaixador da Comunidade',
      descricao: 'Deixou 5 ou mais avaliações detalhadas para ajudar outros compradores.',
      icone: <MessageSquare className="w-6 h-6 text-emerald-500" />,
      cor: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30',
      pontos: 500,
      unlocked: reviewsCount >= 5,
      requisito: 'Deixar 5 avaliações',
      recompensa: 'Vale Compras 5.000 Kz',
      cupom: 'ZUNGA-EMBAIXADOR'
    },
    {
      id: 'colecionador-favoritos',
      nome: 'Colecionador de Desejos',
      descricao: 'Guardou 3 ou mais artigos na sua Lista de Desejos.',
      icone: <Heart className="w-6 h-6 text-red-500 fill-red-500" />,
      cor: 'bg-red-500/10 text-red-500 border-red-500/30',
      pontos: 100,
      unlocked: wishlistCount >= 3,
      requisito: '3 itens nos Favoritos',
      recompensa: 'Alertas de Baixa de Preço VIP'
    },
    {
      id: 'cliente-digital',
      nome: 'Mestre do Pagamento Digital',
      descricao: 'Efetuou pagamento via Multicaixa Express ou Referência Bancária.',
      icone: <Zap className="w-6 h-6 text-cyan-400" />,
      cor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
      pontos: 200,
      unlocked: totalOrders >= 1,
      requisito: 'Pagamento 100% digital',
      recompensa: 'Atendimento Expresso'
    }
  ];

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    addToast('success', 'Cupão Copiado!', `O código ${code} foi copiado. Aplique no checkout para obter o desconto.`);
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;

    const newRev = {
      id: `rev-${Date.now()}`,
      produtoNome: selectedProductToReview || 'Produto ZUNGA Angola',
      vendedorNome: 'iStore Luanda Enterprise',
      rating: newReviewRating,
      comentario: newReviewText,
      data: 'Hoje',
      pontosGanhos: 50
    };

    setReviews([newRev, ...reviews]);
    setNewReviewText('');
    setShowReviewModal(false);
    addToast('success', '+50 Pontos Ganhos!', 'A sua avaliação foi submetida com sucesso e somou 50 pontos ao seu nível de fidelização!');
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner: Tier Status & Points */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 text-white p-6 sm:p-8 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#FF6B00]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          {/* Left: User Tier Card */}
          <div className="space-y-4 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Programa de Fidelização ZUNGA Club</span>
            </div>

            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-3xl bg-gradient-to-br ${currentTier.cor} shadow-xl border`}>
                {currentTier.badgeIcon}
              </div>
              <div>
                <div className="text-xs text-slate-400 uppercase font-bold tracking-wider">Nível de Membro Atual</div>
                <h2 className="text-2xl sm:text-3xl font-black text-white">{currentTier.nome}</h2>
                <div className="text-xs text-amber-400 font-bold mt-0.5">
                  Vantagem: {currentTier.descontoPct}% de Benefício Exclusivo
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Quanto mais compras efetuadas e avaliações partilhadas no ZUNGA, mais pontos acumula para desbloquear medalhas e descontos VIP!
            </p>

            {/* Progress Bar */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-300">Progresso do Nível ({totalPoints} Pts)</span>
                <span className="text-amber-400">{currentTier.maxPoints - totalPoints} Pts para o próximo nível</span>
              </div>

              <div className="h-3 rounded-full bg-slate-800 overflow-hidden p-0.5 border border-slate-700">
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-[#FF6B00] via-amber-400 to-yellow-300 transition-all duration-700 shadow-lg shadow-[#FF6B00]/40" 
                  style={{ width: `${tierProgressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right: Quick Stats Dashboard */}
          <div className="w-full lg:w-auto grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-center space-y-1">
              <div className="text-2xl font-black text-[#FF6B00]">{totalPoints}</div>
              <div className="text-[10px] uppercase font-bold text-slate-300">Pontos ZUNGA</div>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-center space-y-1">
              <div className="text-2xl font-black text-emerald-400">{completedOrders}</div>
              <div className="text-[10px] uppercase font-bold text-slate-300">Compras Feitas</div>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-center space-y-1 col-span-2 sm:col-span-1">
              <div className="text-2xl font-black text-amber-400">{reviewsCount}</div>
              <div className="text-[10px] uppercase font-bold text-slate-300">Avaliações</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tier Benefits Overview */}
      <div className="p-6 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
        <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Gift className="w-5 h-5 text-[#FF6B00]" />
          <span>Benefícios Unlocked do Seu Nível ({currentTier.nome})</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {currentTier.beneficios.map((ben, idx) => (
            <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-snug">{ben}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Badges & Achievements Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-[#FF6B00]" />
              <span>Medalhas & Conquistas ({badges.filter(b => b.unlocked).length} / {badges.length})</span>
            </h3>
            <p className="text-xs text-slate-500">Desbloqueie conquistas para ganhar cupões exclusivos e pontos extras</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`p-5 rounded-3xl border transition-all space-y-3 relative overflow-hidden ${
                badge.unlocked
                  ? 'bg-white dark:bg-[#1E293B] border-slate-200 dark:border-slate-800 shadow-md'
                  : 'bg-slate-100/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
              }`}
            >
              {/* Badge Icon & Status */}
              <div className="flex items-start justify-between">
                <div className={`p-3 rounded-2xl border ${badge.cor} shadow-sm`}>
                  {badge.icone}
                </div>

                {badge.unlocked ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Desbloqueada
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 text-[10px] font-bold uppercase flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Bloqueada
                  </span>
                )}
              </div>

              {/* Title & Desc */}
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center justify-between">
                  <span>{badge.nome}</span>
                  <span className="text-xs font-black text-[#FF6B00]">+{badge.pontos} Pts</span>
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {badge.descricao}
                </p>
              </div>

              {/* Requisito or Reward */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-[11px] font-semibold text-slate-400">
                  {badge.unlocked ? `Recompensa: ${badge.recompensa}` : `Requisito: ${badge.requisito}`}
                </span>

                {badge.unlocked && badge.cupom && (
                  <button
                    onClick={() => handleCopyCoupon(badge.cupom!)}
                    className="px-3 py-1 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-[#FF6B00] font-bold text-[10px] hover:bg-[#FF6B00] hover:text-white transition-all flex items-center gap-1 border border-orange-200 dark:border-orange-900"
                  >
                    <Copy className="w-3 h-3" /> Copiar Cupão
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews & Points Earning Section */}
      <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              <span>Suas Avaliações (+50 Pontos por Avaliação)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Partilhe feedback sobre produtos comprados para subir de nível no Clube ZUNGA
            </p>
          </div>

          <button
            onClick={() => setShowReviewModal(true)}
            className="px-5 py-2.5 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-lg shadow-[#FF6B00]/25 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Escrever Nova Avaliação</span>
          </button>
        </div>

        {/* List of existing reviews */}
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-xs text-slate-900 dark:text-white">{rev.produtoNome}</div>
                  <div className="text-[10px] text-slate-400">Vendedor: {rev.vendedorNome} • {rev.data}</div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-bold border border-amber-500/20">
                    +{rev.pontosGanhos} Pts Ganhos
                  </span>

                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400' : 'text-slate-300'}`} />
                    ))}
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 italic">
                "{rev.comentario}"
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full space-y-4">
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              <span>Avaliar Produto (+50 Pts)</span>
            </h3>

            <form onSubmit={handleAddReview} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Produto Comprado
                </label>
                <input
                  type="text"
                  required
                  value={selectedProductToReview}
                  onChange={(e) => setSelectedProductToReview(e.target.value)}
                  placeholder="Ex: iPhone 15 Pro Max, Gerador Solar ZUNGA..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Classificação por Estrelas
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewReviewRating(star)}
                      className="p-1 hover:scale-110 transition-all text-amber-400"
                    >
                      <Star className={`w-7 h-7 ${star <= newReviewRating ? 'fill-amber-400' : 'text-slate-300'}`} />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-amber-500 ml-2">{newReviewRating} de 5 Estrelas</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Comentário e Opinião
                </label>
                <textarea
                  rows={4}
                  required
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  placeholder="Descreva a qualidade do produto, rapidez de entrega e atendimento do vendedor..."
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-lg shadow-[#FF6B00]/25"
                >
                  Submeter & Ganhar 50 Pts
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
