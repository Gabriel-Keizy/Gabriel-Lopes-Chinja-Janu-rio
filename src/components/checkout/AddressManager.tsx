import React, { useState } from 'react';
import { Address, AngolaProvince, ANGOLA_PROVINCES, ANGOLA_MUNICIPALITIES } from '../../types/checkout';
import { MapPin, Plus, Check, Edit2, Trash2, Home, Building2, Phone, User, AlertCircle } from 'lucide-react';

interface AddressManagerProps {
  addresses: Address[];
  selectedAddressId: string | null;
  onSelectAddress: (address: Address) => void;
  onSaveAddress: (address: Address) => void;
  onDeleteAddress: (addressId: string) => void;
}

export const AddressManager: React.FC<AddressManagerProps> = ({
  addresses,
  selectedAddressId,
  onSelectAddress,
  onSaveAddress,
  onDeleteAddress,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  // Form State
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [province, setProvince] = useState<AngolaProvince>('Luanda');
  const [municipality, setMunicipality] = useState('Luanda');
  const [commune, setCommune] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [street, setStreet] = useState('');
  const [referencePoint, setReferencePoint] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const resetForm = () => {
    setRecipientName('');
    setPhone('');
    setProvince('Luanda');
    setMunicipality('Luanda');
    setCommune('');
    setNeighborhood('');
    setStreet('');
    setReferencePoint('');
    setPostalCode('');
    setIsDefault(false);
    setEditingAddressId(null);
    setIsEditing(false);
  };

  const handleStartCreate = () => {
    resetForm();
    setIsEditing(true);
  };

  const handleStartEdit = (addr: Address, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingAddressId(addr.id);
    setRecipientName(addr.recipientName);
    setPhone(addr.phone);
    setProvince(addr.province);
    setMunicipality(addr.municipality);
    setCommune(addr.commune || '');
    setNeighborhood(addr.neighborhood);
    setStreet(addr.street);
    setReferencePoint(addr.referencePoint);
    setPostalCode(addr.postalCode || '');
    setIsDefault(addr.isDefault);
    setIsEditing(true);
  };

  const handleProvinceChange = (newProv: AngolaProvince) => {
    setProvince(newProv);
    const muns = ANGOLA_MUNICIPALITIES[newProv] || [];
    setMunicipality(muns[0] || 'Sede');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName || !phone || !neighborhood || !street) return;

    const newAddr: Address = {
      id: editingAddressId || `addr-${Date.now()}`,
      recipientName,
      phone,
      province,
      municipality,
      commune,
      neighborhood,
      street,
      referencePoint,
      postalCode,
      isDefault: addresses.length === 0 ? true : isDefault,
    };

    onSaveAddress(newAddr);
    onSelectAddress(newAddr);
    resetForm();
  };

  const availableMunicipalities = ANGOLA_MUNICIPALITIES[province] || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#FF6B00]" />
          <span>Moradas de Entrega Guardadas ({addresses.length})</span>
        </h3>

        {!isEditing && (
          <button
            type="button"
            onClick={handleStartCreate}
            className="px-3 py-1.5 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-[#FF6B00] border border-orange-200 dark:border-orange-900/60 font-bold text-xs hover:bg-[#FF6B00] hover:text-white transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Adicionar Nova Morada</span>
          </button>
        )}
      </div>

      {/* Address Cards List */}
      {!isEditing && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => {
            const isSelected = selectedAddressId === addr.id;
            return (
              <div
                key={addr.id}
                onClick={() => onSelectAddress(addr)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer relative group ${
                  isSelected
                    ? 'border-[#FF6B00] bg-orange-50/40 dark:bg-orange-950/20 shadow-md ring-2 ring-[#FF6B00]/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {/* Selected Radio Indicator */}
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                        isSelected
                          ? 'border-[#FF6B00] bg-[#FF6B00] text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>

                    <span className="text-xs font-black text-slate-900 dark:text-white">
                      {addr.recipientName}
                    </span>

                    {addr.isDefault && (
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold border border-slate-200 dark:border-slate-700">
                        Principal
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={(e) => handleStartEdit(addr, e)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      title="Editar morada"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {addresses.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteAddress(addr.id);
                        }}
                        className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-slate-400 hover:text-red-500"
                        title="Eliminar morada"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 pl-7">
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {addr.street}, {addr.neighborhood}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {addr.municipality}, <strong className="text-[#FF6B00]">{addr.province}</strong> (Angola)
                  </p>
                  {addr.referencePoint && (
                    <p className="text-[10px] text-slate-400 italic">
                      Ref: {addr.referencePoint}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-500 font-mono pt-1">
                    Tel: {addr.phone}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Address Form Modal/Inline */}
      {isEditing && (
        <form onSubmit={handleSubmit} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
              <Home className="w-4 h-4 text-[#FF6B00]" />
              <span>{editingAddressId ? 'Editar Morada de Entrega' : 'Nova Morada de Entrega'}</span>
            </h4>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-xs font-bold text-slate-400 hover:text-slate-600"
            >
              Cancelar
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Nome do Destinatário *
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Ex: Manuel António"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                  required
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Telefone de Contacto *
              </label>
              <div className="relative">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ex: 923 123 456"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                  required
                />
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>
          </div>

          {/* Angola Location Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Província (Angola) *
              </label>
              <select
                value={province}
                onChange={(e) => handleProvinceChange(e.target.value as AngolaProvince)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
              >
                {ANGOLA_PROVINCES.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Município *
              </label>
              <select
                value={municipality}
                onChange={(e) => setMunicipality(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
              >
                {availableMunicipalities.map((mun) => (
                  <option key={mun} value={mun}>
                    {mun}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Comuna / Distrito
              </label>
              <input
                type="text"
                value={commune}
                onChange={(e) => setCommune(e.target.value)}
                placeholder="Ex: Ingombota"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Bairro / Zona *
              </label>
              <input
                type="text"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="Ex: Maianga / Alvalade"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Rua / Prédio / Nº *
              </label>
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Ex: Rua Amílcar Cabral, Prédio 10, Apt 2B"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Ponto de Referência
              </label>
              <input
                type="text"
                value={referencePoint}
                onChange={(e) => setReferencePoint(e.target.value)}
                placeholder="Ex: Próximo à Maternidade Lucrécia Paim"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Código Postal (Opcional)
              </label>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="Ex: 0000"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isDefaultAddr"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="w-4 h-4 rounded text-[#FF6B00] focus:ring-[#FF6B00]"
            />
            <label htmlFor="isDefaultAddr" className="text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
              Definir como Morada Principal
            </label>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-md transition-all"
            >
              Guardar Morada
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
