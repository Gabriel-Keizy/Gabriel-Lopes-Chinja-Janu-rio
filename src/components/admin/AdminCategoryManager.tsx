import React, { useState } from 'react';
import { useCatalog } from '../../context/CatalogContext';
import { Category } from '../../types/catalog';
import { renderCategoryIcon } from '../../utils/iconHelper';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Power, 
  MoveUp, 
  MoveDown, 
  Save, 
  X, 
  Tag, 
  Layers, 
  Globe, 
  Sparkles,
  Check,
  ChevronRight
} from 'lucide-react';

interface AdminCategoryManagerProps {
  onClose?: () => void;
}

export const AdminCategoryManager: React.FC<AdminCategoryManagerProps> = () => {
  const { 
    categories, 
    addCategory, 
    updateCategory, 
    deleteCategory, 
    toggleCategoryStatus 
  } = useCatalog();

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [parentIdForSub, setParentIdForSub] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    nome: '',
    slug: '',
    descricao: '',
    icone: 'Smartphone',
    imagem: '',
    parent_id: '' as string | null,
    activo: true,
    ordem: 1,
    seo_title: '',
    seo_description: ''
  });

  const handleOpenCreate = (parentId: string | null = null) => {
    setParentIdForSub(parentId);
    setFormData({
      nome: '',
      slug: '',
      descricao: '',
      icone: 'Smartphone',
      imagem: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=800',
      parent_id: parentId,
      activo: true,
      ordem: categories.length + 1,
      seo_title: '',
      seo_description: ''
    });
    setEditingCategory(null);
    setIsCreating(true);
  };

  const handleOpenEdit = (cat: Category) => {
    setEditingCategory(cat);
    setFormData({
      nome: cat.nome,
      slug: cat.slug,
      descricao: cat.descricao || '',
      icone: cat.icone || 'Smartphone',
      imagem: cat.imagem || '',
      parent_id: cat.parent_id || null,
      activo: cat.activo,
      ordem: cat.ordem,
      seo_title: cat.seo_title || '',
      seo_description: cat.seo_description || ''
    });
    setIsCreating(false);
  };

  const handleAutoSlug = (nome: string) => {
    const slug = nome
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    setFormData(prev => ({
      ...prev,
      nome,
      slug,
      seo_title: prev.seo_title || `Comprar ${nome} em Angola | ZUNGA`,
      seo_description: prev.seo_description || `Encontre as melhores ofertas em ${nome} com entrega rápida em Luanda, Benguela e todo o país.`
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nome.trim() || !formData.slug.trim()) return;

    if (isCreating) {
      addCategory({
        ...formData,
        parent_id: formData.parent_id || null
      });
    } else if (editingCategory) {
      updateCategory(editingCategory.id, {
        ...formData,
        parent_id: formData.parent_id || null
      });
    }

    setIsCreating(false);
    setEditingCategory(null);
  };

  return (
    <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="w-6 h-6 text-[#FF6B00]" />
            <span>Gestão Hierárquica de Categorias</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Crie, edite, ordene e gira subcategorias com parâmetros SEO automáticos no ZUNGA.
          </p>
        </div>

        <button
          onClick={() => handleOpenCreate(null)}
          className="px-4 py-2.5 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-lg shadow-[#FF6B00]/25 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Categoria Principal</span>
        </button>
      </div>

      {/* Editor Modal / Inline Form */}
      {(isCreating || editingCategory) && (
        <form onSubmit={handleSubmit} className="bg-slate-50 dark:bg-slate-900/80 p-6 rounded-3xl border-2 border-[#FF6B00]/40 space-y-4 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FF6B00]" />
              {isCreating ? 'Adicionar Nova Categoria' : `A Editar Categoria: ${editingCategory?.nome}`}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setEditingCategory(null);
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Nome da Categoria *
              </label>
              <input
                type="text"
                required
                value={formData.nome}
                onChange={(e) => handleAutoSlug(e.target.value)}
                placeholder="Ex: Electrónica, Telemóveis..."
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Slug URL Amigável *
              </label>
              <input
                type="text"
                required
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="electronica"
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Categoria Pai (opcional para Subcategorias)
              </label>
              <select
                value={formData.parent_id || ''}
                onChange={(e) => setFormData({ ...formData, parent_id: e.target.value || null })}
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
              >
                <option value="">Nenhuma (Categoria Principal)</option>
                {categories.filter(c => c.id !== editingCategory?.id).map(c => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Ícone Lucide
              </label>
              <select
                value={formData.icone}
                onChange={(e) => setFormData({ ...formData, icone: e.target.value })}
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
              >
                {['Smartphone', 'Shirt', 'Home', 'HardHat', 'Car', 'ShoppingBag', 'HeartPulse', 'Sprout', 'Zap', 'Bed', 'Utensils', 'Footprints', 'Watch', 'Tv', 'Laptop', 'Headphones', 'Sun', 'Wrench', 'Sparkles', 'User', 'GlassWater'].map(icon => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Descrição
              </label>
              <input
                type="text"
                value={formData.descricao}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                placeholder="Breve descrição da categoria..."
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Título SEO (Meta Title)
              </label>
              <input
                type="text"
                value={formData.seo_title}
                onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })}
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Descrição SEO (Meta Description)
              </label>
              <input
                type="text"
                value={formData.seo_description}
                onChange={(e) => setFormData({ ...formData, seo_description: e.target.value })}
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setEditingCategory(null);
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl text-xs font-bold bg-[#FF6B00] text-white hover:bg-[#e05e00] shadow-md flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Categoria</span>
            </button>
          </div>
        </form>
      )}

      {/* Categories Tree Table / List */}
      <div className="space-y-3">
        {categories.map((cat, index) => (
          <div
            key={cat.id}
            className="bg-slate-50 dark:bg-slate-900/60 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800/80 space-y-3"
          >
            {/* Primary Category Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-orange-100 dark:bg-slate-800 text-[#FF6B00] font-bold">
                  {renderCategoryIcon(cat.icone, { className: "w-5 h-5" })}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {cat.nome}
                    </span>
                    <span className="text-[10px] font-mono bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-md text-slate-600 dark:text-slate-400">
                      /{cat.slug}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      cat.activo ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-100 text-red-800'
                    }`}>
                      {cat.activo ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {cat.descricao || 'Sem descrição'}
                  </p>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex items-center gap-1.5 self-end sm:self-center">
                <button
                  onClick={() => handleOpenCreate(cat.id)}
                  className="px-2.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-bold text-[11px] hover:bg-blue-100 flex items-center gap-1"
                  title="Criar Subcategoria"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Subcategoria</span>
                </button>

                <button
                  onClick={() => toggleCategoryStatus(cat.id)}
                  className={`p-2 rounded-xl text-xs font-bold transition-colors ${
                    cat.activo ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-200'
                  }`}
                  title={cat.activo ? 'Desactivar' : 'Activar'}
                >
                  <Power className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleOpenEdit(cat)}
                  className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
                  title="Editar Categoria"
                >
                  <Edit3 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    if (confirm(`Tem a certeza que deseja eliminar a categoria ${cat.nome}?`)) {
                      deleteCategory(cat.id);
                    }
                  }}
                  className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50"
                  title="Eliminar Categoria"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Subcategories Children */}
            {cat.subcategories && cat.subcategories.length > 0 && (
              <div className="pl-6 sm:pl-10 space-y-2 pt-2 border-t border-slate-200/60 dark:border-slate-800/60">
                {cat.subcategories.map(sub => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <ChevronRight className="w-3.5 h-3.5 text-[#FF6B00]" />
                      <span className="font-bold text-slate-800 dark:text-slate-200">{sub.nome}</span>
                      <span className="text-[10px] text-slate-400 font-mono">/{sub.slug}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleCategoryStatus(sub.id)}
                        className={`p-1.5 rounded-lg ${sub.activo ? 'text-emerald-600' : 'text-slate-400'}`}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleOpenEdit(sub)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#FF6B00]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteCategory(sub.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
