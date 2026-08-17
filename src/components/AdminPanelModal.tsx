import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Plus, 
  Trash2, 
  Edit3, 
  Search, 
  RotateCcw, 
  Package, 
  Tag, 
  Settings, 
  Lock, 
  Unlock, 
  Eye, 
  EyeOff, 
  Check, 
  Save, 
  LogOut, 
  Layers, 
  AlertTriangle, 
  ShieldCheck, 
  Sparkles,
  Store,
  ChevronRight,
  Filter,
  UploadCloud,
  Camera
} from 'lucide-react';
import { MilkProduct, MilkBrandInfo, SiteSettings } from '../types';
import { ImageUploader } from './ImageUploader';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Products
  products: MilkProduct[];
  onAddProduct: (product: MilkProduct) => void;
  onUpdateProduct: (product: MilkProduct) => void;
  onDeleteProduct: (productId: string) => void;
  // Brands
  brands: MilkBrandInfo[];
  onAddBrand: (brand: MilkBrandInfo) => void;
  onUpdateBrand: (brand: MilkBrandInfo) => void;
  onDeleteBrand: (brandId: string) => void;
  // Site Settings
  siteSettings: SiteSettings;
  onUpdateSiteSettings: (settings: SiteSettings) => void;
  // Reset & Clear
  onResetToDefault: () => void;
  onClearAll: () => void;
}

const AUTH_STORAGE_KEY = 'puro_campo_admin_auth_v1';
const CREDS_STORAGE_KEY = 'puro_campo_admin_creds_v1';

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  brands,
  onAddBrand,
  onUpdateBrand,
  onDeleteBrand,
  siteSettings,
  onUpdateSiteSettings,
  onResetToDefault,
  onClearAll,
}) => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTH_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Clear all confirmation modal
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState(false);

  // Credentials State
  const [savedCreds, setSavedCreds] = useState<{ user: string; pass: string }>(() => {
    try {
      const saved = localStorage.getItem(CREDS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return { user: 'admin', pass: 'admin123' };
  });

  // Login Form Inputs
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Active Tab
  type AdminTab = 'produtos' | 'marcas' | 'site' | 'seguranca';
  const [activeTab, setActiveTab] = useState<AdminTab>('produtos');

  // Products Tab State
  const [productSearch, setProductSearch] = useState('');
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string>('todas');
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<MilkProduct | null>(null);
  const [productDeleteConfirmId, setProductDeleteConfirmId] = useState<string | null>(null);

  // Product Form State
  const [productFormData, setProductFormData] = useState<Partial<MilkProduct>>({});

  // Brands Tab State
  const [isBrandFormOpen, setIsBrandFormOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<MilkBrandInfo | null>(null);
  const [brandDeleteConfirmId, setBrandDeleteConfirmId] = useState<string | null>(null);
  const [brandFormData, setBrandFormData] = useState<Partial<MilkBrandInfo>>({});

  // Site Settings Form State
  const [tempSiteSettings, setTempSiteSettings] = useState<SiteSettings>(siteSettings);

  // Security Form State
  const [newUsername, setNewUsername] = useState(savedCreds.user);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setTempSiteSettings(siteSettings);
  }, [siteSettings]);

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Login Handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginUser.trim() === savedCreds.user && loginPass.trim() === savedCreds.pass) {
      setIsAuthenticated(true);
      setLoginError(null);
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, 'true');
      } catch (err) {
        console.error(err);
      }
      showNotification('✓ Login efetuado com sucesso!');
    } else {
      setLoginError('Usuário ou senha incorretos. Verifique os dados abaixo.');
    }
  };

  // Logout Handler
  const handleLogout = () => {
    setIsAuthenticated(false);
    setLoginPass('');
    setLoginError(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (err) {
      console.error(err);
    }
    showNotification('Sessão encerrada com sucesso.');
  };

  // Change Credentials Handler
  const handleChangeCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim()) {
      showNotification('O nome de usuário não pode ficar vazio.');
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      showNotification('As novas senhas não coincidem!');
      return;
    }

    const updated = {
      user: newUsername.trim(),
      pass: newPassword.trim() ? newPassword.trim() : savedCreds.pass,
    };

    setSavedCreds(updated);
    try {
      localStorage.setItem(CREDS_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    setNewPassword('');
    setConfirmPassword('');
    showNotification('✓ Credenciais de acesso atualizadas com sucesso!');
  };

  // Open Create Product
  const handleOpenCreateProduct = (prefilledBrandId?: string) => {
    setEditingProduct(null);
    const targetBrand = prefilledBrandId && prefilledBrandId !== 'todas'
      ? brands.find(b => b.id === prefilledBrandId) || brands[0]
      : brands[0] || { id: 'itambe', name: 'Itambé' };

    setProductFormData({
      id: `milk-custom-${Date.now()}`,
      name: '',
      shortName: '',
      brand: targetBrand.name,
      brandId: targetBrand.id,
      category: targetBrand.id,
      tagline: 'Qualidade láctea selecionada',
      price: 5.89,
      volume: '1 Litro',
      packaging: 'Tetra Pak',
      fatPercentage: '3.0%',
      badge: '',
      description: 'Leite fresco e de alta qualidade.',
      tasteProfile: 'Suave e encorpado',
      origin: {
        farmName: 'Fazenda Parceira',
        location: targetBrand.origin || 'Brasil',
        breed: 'Holandesa & Girolando',
        pasteurizationType: 'UHT / Pasteurizado',
      },
      tags: ['Integral', targetBrand.name],
      bestFor: ['Café da manhã', 'Culinária'],
      nutrition: {
        portion: '200ml (1 copo)',
        energyKcal: 120,
        carbs: 9.5,
        protein: 6.2,
        totalFat: 6.0,
        saturatedFat: 3.8,
        calcium: 240,
        calciumDailyPercent: 24,
        sodium: 100,
        lactose: 9.0,
      },
      shelfLife: '180 dias',
      imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
      isLactoseFree: false,
      isA2A2: false,
      isOrganic: false,
    });
    setIsProductFormOpen(true);
  };

  // Open Edit Product
  const handleOpenEditProduct = (prod: MilkProduct) => {
    setEditingProduct(prod);
    setProductFormData({ ...prod });
    setIsProductFormOpen(true);
  };

  // Save Product
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productFormData.name?.trim()) return;

    const brandObj = brands.find(b => b.id === productFormData.brandId) || {
      id: productFormData.brandId || 'itambe',
      name: productFormData.brand || 'Itambé'
    };

    const completeProduct: MilkProduct = {
      id: editingProduct ? editingProduct.id : (productFormData.id || `milk-custom-${Date.now()}`),
      name: productFormData.name.trim(),
      shortName: productFormData.shortName?.trim() || productFormData.name.trim(),
      brand: brandObj.name,
      brandId: brandObj.id,
      category: brandObj.id,
      tagline: productFormData.tagline?.trim() || 'Qualidade láctea selecionada',
      price: Number(productFormData.price) || 5.99,
      volume: productFormData.volume?.trim() || '1 Litro',
      packaging: productFormData.packaging as any || 'Tetra Pak',
      fatPercentage: productFormData.fatPercentage?.trim() || '3.0%',
      badge: productFormData.badge?.trim() ? productFormData.badge.trim() : undefined,
      description: productFormData.description?.trim() || 'Leite de alta qualidade.',
      tasteProfile: productFormData.tasteProfile?.trim() || 'Fresco e equilibrado',
      origin: productFormData.origin || {
        farmName: 'Fazenda Parceira',
        location: brandObj.origin || 'Brasil',
        breed: 'Holandesa',
        pasteurizationType: 'UHT',
      },
      tags: productFormData.tags || ['Integral'],
      bestFor: productFormData.bestFor || ['Café', 'Receitas'],
      nutrition: productFormData.nutrition || {
        portion: '200ml',
        energyKcal: 120,
        carbs: 9.5,
        protein: 6.2,
        totalFat: 6.0,
        saturatedFat: 3.8,
        calcium: 240,
        calciumDailyPercent: 24,
        sodium: 100,
        lactose: productFormData.isLactoseFree ? 0 : 9.0,
      },
      shelfLife: productFormData.shelfLife?.trim() || '180 dias',
      imageUrl: productFormData.imageUrl?.trim() || 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
      isLactoseFree: Boolean(productFormData.isLactoseFree),
      isA2A2: Boolean(productFormData.isA2A2),
      isOrganic: Boolean(productFormData.isOrganic),
      rating: editingProduct ? editingProduct.rating : 4.9,
      reviewCount: editingProduct ? editingProduct.reviewCount : 1,
    };

    if (editingProduct) {
      onUpdateProduct(completeProduct);
      showNotification(`✓ Produto "${completeProduct.shortName}" atualizado com sucesso!`);
    } else {
      onAddProduct(completeProduct);
      showNotification(`✓ Novo leite "${completeProduct.shortName}" adicionado à marca ${brandObj.name}!`);
    }

    setIsProductFormOpen(false);
  };

  // Open Create Brand
  const handleOpenCreateBrand = () => {
    setEditingBrand(null);
    setBrandFormData({
      id: `brand-${Date.now()}`,
      name: '',
      tagline: 'Tradição e pureza no campo',
      origin: 'Brasil',
      description: 'Laticínio de excelência comprometido com o frescor e a saúde da sua família.',
      badge: 'Qualidade Garantida'
    });
    setIsBrandFormOpen(true);
  };

  // Open Edit Brand
  const handleOpenEditBrand = (brand: MilkBrandInfo) => {
    setEditingBrand(brand);
    setBrandFormData({ ...brand });
    setIsBrandFormOpen(true);
  };

  // Save Brand
  const handleSaveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandFormData.name?.trim()) return;

    const brandId = editingBrand 
      ? editingBrand.id 
      : (brandFormData.name.toLowerCase().replace(/[^a-z0-9]/g, '-') || `brand-${Date.now()}`);

    const completeBrand: MilkBrandInfo = {
      id: brandId,
      name: brandFormData.name.trim(),
      tagline: brandFormData.tagline?.trim() || 'Qualidade e sabor do leite',
      origin: brandFormData.origin?.trim() || 'Brasil',
      description: brandFormData.description?.trim() || 'Laticínio de referência em pureza e nutrição.',
      badge: brandFormData.badge?.trim() ? brandFormData.badge.trim() : undefined,
    };

    if (editingBrand) {
      onUpdateBrand(completeBrand);
      showNotification(`✓ Marca "${completeBrand.name}" atualizada com sucesso!`);
    } else {
      onAddBrand(completeBrand);
      showNotification(`✓ Nova marca "${completeBrand.name}" cadastrada!`);
    }

    setIsBrandFormOpen(false);
  };

  // Save Site Settings
  const handleSaveSiteSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSiteSettings(tempSiteSettings);
    showNotification('✓ Informações e nome do site atualizados com sucesso!');
  };

  // Filtered Products
  const filteredProducts = products.filter(p => {
    const matchesBrand = selectedBrandFilter === 'todas' || p.brandId === selectedBrandFilter;
    const matchesSearch = productSearch === '' ||
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.brand.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.shortName.toLowerCase().includes(productSearch.toLowerCase());
    return matchesBrand && matchesSearch;
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-stone-950/75 backdrop-blur-md animate-in fade-in duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-5xl h-[94vh] max-h-[860px] flex flex-col overflow-hidden relative"
      >
        
        {/* ===================== LOGIN SCREEN (If not authenticated) ===================== */}
        {!isAuthenticated ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 bg-gradient-to-b from-stone-50 to-stone-100/60 overflow-y-auto">
            
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-2 text-stone-400 hover:text-stone-800 hover:bg-stone-200/60 rounded-full transition-colors cursor-pointer"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-200/90 text-center"
            >
              
              {/* Shield Icon */}
              <div className="w-14 h-14 mx-auto rounded-2xl bg-stone-900 text-white flex items-center justify-center shadow-md mb-4">
                <Lock className="w-7 h-7 stroke-[1.75]" />
              </div>

              <h2 className="font-serif-display text-2xl font-bold text-stone-900 tracking-tight">
                Painel Administrativo
              </h2>
              <p className="text-xs text-stone-500 mt-1 mb-6">
                Área restrita para cadastro de produtos, gestão de marcas e configuração do site.
              </p>

              {/* Login Form */}
              <form onSubmit={handleLogin} className="space-y-4 text-left">
                
                {loginError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-start gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{loginError}</span>
                  </motion.div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Usuário / Login
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Digite o login (ex: admin)"
                    value={loginUser}
                    onChange={(e) => setLoginUser(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Senha de Acesso
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Digite sua senha"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Default Credentials Hint Card */}
                <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-[11px] text-amber-900 flex items-center justify-between">
                  <div>
                    <span className="font-bold">Acesso padrão de fábrica:</span>
                    <div className="text-amber-800 font-mono text-[10px] mt-0.5">
                      Usuário: <span className="font-bold">{savedCreds.user}</span> | Senha: <span className="font-bold">{savedCreds.pass}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginUser(savedCreds.user);
                      setLoginPass(savedCreds.pass);
                    }}
                    className="px-2 py-1 bg-amber-200/80 hover:bg-amber-300 rounded text-[10px] font-bold text-amber-900 cursor-pointer transition-colors"
                  >
                    Preencher
                  </button>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Unlock className="w-4 h-4" />
                  <span>Acessar Painel</span>
                </motion.button>

              </form>

            </motion.div>
          </div>
        ) : (
          
          /* ===================== AUTHENTICATED ADMIN DASHBOARD ===================== */
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            
            {/* Top Navigation & Brand Header */}
            <div className="px-5 py-4 border-b border-stone-200 bg-stone-50 flex flex-wrap items-center justify-between gap-3">
              
              {/* Brand & Auth Status */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-stone-900 text-white flex items-center justify-center shadow-xs">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-serif-display text-lg sm:text-xl font-bold text-stone-900">
                      {siteSettings.siteName}
                    </h2>
                    <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      Admin Autenticado
                    </span>
                  </div>
                  <p className="text-xs text-stone-500">
                    Gerenciador central de marcas, leites e catálogo
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsClearAllModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-600 hover:text-white border border-rose-200 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  title="Zerar todo o catálogo, marcas e estoque"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Zerar Tudo</span>
                </motion.button>

                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-stone-600 hover:text-rose-600 hover:bg-rose-50 border border-stone-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Sair da conta de administrador"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Desconectar</span>
                </button>

                <button
                  onClick={onClose}
                  className="p-2 text-stone-400 hover:text-stone-800 hover:bg-stone-200/60 rounded-full transition-colors cursor-pointer"
                  title="Fechar painel"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

            </div>

            {/* Navigation Tabs */}
            <div className="px-5 bg-white border-b border-stone-200 flex items-center gap-2 overflow-x-auto no-scrollbar">
              
              <button
                onClick={() => setActiveTab('produtos')}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'produtos'
                    ? 'border-stone-900 text-stone-900'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Produtos & Estoque ({products.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('marcas')}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'marcas'
                    ? 'border-stone-900 text-stone-900'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <Tag className="w-4 h-4" />
                <span>Marcas & Categorias ({brands.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('site')}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'site'
                    ? 'border-stone-900 text-stone-900'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <Store className="w-4 h-4" />
                <span>Nome & Configurações do Site</span>
              </button>

              <button
                onClick={() => setActiveTab('seguranca')}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'seguranca'
                    ? 'border-stone-900 text-stone-900'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>Segurança (Login & Senha)</span>
              </button>

            </div>

            {/* TAB CONTENT */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-stone-50/60">
              
              {/* ======================= TAB 1: PRODUTOS ======================= */}
              {activeTab === 'produtos' && (
                <div className="space-y-4">
                  
                  {/* Brand Selector Filter Bar (Quick Category Filter) */}
                  <div className="bg-white p-3.5 rounded-2xl border border-stone-200 shadow-xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-stone-600 uppercase tracking-wider flex items-center gap-1.5">
                        <Filter className="w-3.5 h-3.5 text-stone-500" />
                        Filtrar por Marca / Categoria:
                      </span>
                      <span className="text-[11px] text-stone-400">
                        {filteredProducts.length} leites listados
                      </span>
                    </div>

                    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                      <button
                        onClick={() => setSelectedBrandFilter('todas')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          selectedBrandFilter === 'todas'
                            ? 'bg-stone-900 text-white shadow-xs'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        Todas as Marcas ({products.length})
                      </button>

                      {brands.map((b) => {
                        const count = products.filter(p => p.brandId === b.id || p.brand.toLowerCase() === b.name.toLowerCase()).length;
                        const isSelected = selectedBrandFilter === b.id;
                        return (
                          <button
                            key={b.id}
                            onClick={() => setSelectedBrandFilter(b.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                              isSelected
                                ? 'bg-stone-900 text-white shadow-xs'
                                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                            }`}
                          >
                            <span>{b.name}</span>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-stone-700 text-stone-200' : 'bg-stone-200 text-stone-600'}`}>
                              {count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Toolbar (Search & Add Product) */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-stone-200">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Buscar por nome ou leite..."
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-400"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsClearAllModalOpen(true)}
                        className="px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors flex items-center gap-1 cursor-pointer"
                        title="Zerar todo o catálogo e marcas"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Zerar Tudo</span>
                      </button>

                      <button
                        onClick={onResetToDefault}
                        className="px-3 py-2 rounded-xl text-xs font-semibold text-stone-600 bg-stone-100 hover:bg-stone-200 transition-colors flex items-center gap-1 cursor-pointer"
                        title="Restaurar banco original"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Restaurar Padrão</span>
                      </button>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleOpenCreateProduct(selectedBrandFilter)}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-stone-900 hover:bg-stone-800 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Plus className="w-4 h-4" />
                        <span>
                          {selectedBrandFilter !== 'todas'
                            ? `Novo Produto em ${brands.find(b => b.id === selectedBrandFilter)?.name || 'Marca'}`
                            : 'Cadastrar Novo Leite'}
                        </span>
                      </motion.button>
                    </div>
                  </div>

                  {/* Table of Products */}
                  <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
                    {filteredProducts.length === 0 ? (
                      <div className="p-8 text-center text-stone-500">
                        <Package className="w-10 h-10 text-stone-300 mx-auto mb-2" />
                        <p className="font-semibold text-sm text-stone-800">Nenhum produto cadastrado nesta categoria</p>
                        <p className="text-xs text-stone-500 mt-1">
                          Clique em "Cadastrar Novo Leite" para adicionar itens para esta marca.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-stone-100/80 border-b border-stone-200 text-stone-600 font-bold uppercase tracking-wider text-[10px]">
                              <th className="py-3 px-4">Leite / Produto</th>
                              <th className="py-3 px-3">Marca / Categoria</th>
                              <th className="py-3 px-3">Preço</th>
                              <th className="py-3 px-3">Embalagem</th>
                              <th className="py-3 px-3">Gordura</th>
                              <th className="py-3 px-3">Tags</th>
                              <th className="py-3 px-4 text-right">Ações</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-100">
                            {filteredProducts.map((prod) => (
                              <tr key={prod.id} className="hover:bg-stone-50/80 transition-colors">
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={prod.imageUrl}
                                      alt={prod.name}
                                      className="w-10 h-10 rounded-xl object-cover border border-stone-200 shrink-0 bg-stone-100"
                                    />
                                    <div className="min-w-0 max-w-[220px]">
                                      <p className="font-bold text-stone-900 truncate">{prod.name}</p>
                                      <p className="text-[11px] text-stone-500 truncate">{prod.tagline}</p>
                                    </div>
                                  </div>
                                </td>

                                <td className="py-3 px-3">
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-bold bg-stone-100 text-stone-800 border border-stone-200">
                                    {prod.brand}
                                  </span>
                                </td>

                                <td className="py-3 px-3">
                                  <span className="font-bold text-stone-900 text-sm">
                                    R$ {prod.price.toFixed(2).replace('.', ',')}
                                  </span>
                                </td>

                                <td className="py-3 px-3 text-stone-600">
                                  <div>{prod.volume}</div>
                                  <div className="text-[10px] text-stone-400">{prod.packaging}</div>
                                </td>

                                <td className="py-3 px-3 font-semibold text-stone-700">
                                  {prod.fatPercentage}
                                </td>

                                <td className="py-3 px-3">
                                  <div className="flex flex-wrap gap-1">
                                    {prod.isLactoseFree && (
                                      <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                                        Zero Lactose
                                      </span>
                                    )}
                                    {prod.isA2A2 && (
                                      <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-semibold">
                                        A2A2
                                      </span>
                                    )}
                                    {prod.badge && (
                                      <span className="px-1.5 py-0.5 rounded bg-stone-900 text-white text-[10px] font-semibold">
                                        {prod.badge}
                                      </span>
                                    )}
                                  </div>
                                </td>

                                <td className="py-3 px-4 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <motion.button
                                      whileHover={{ scale: 1.1 }}
                                      whileTap={{ scale: 0.9 }}
                                      onClick={() => handleOpenEditProduct(prod)}
                                      className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors cursor-pointer border border-stone-200"
                                      title="Editar produto"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </motion.button>

                                    {productDeleteConfirmId === prod.id ? (
                                      <div className="flex items-center gap-1 bg-rose-50 p-1 rounded-lg border border-rose-200">
                                        <button
                                          onClick={() => {
                                            onDeleteProduct(prod.id);
                                            setProductDeleteConfirmId(null);
                                            showNotification(`Produto "${prod.shortName}" removido.`);
                                          }}
                                          className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px] hover:bg-rose-700 cursor-pointer"
                                        >
                                          Sim
                                        </button>
                                        <button
                                          onClick={() => setProductDeleteConfirmId(null)}
                                          className="px-1.5 py-0.5 rounded bg-stone-200 text-stone-700 text-[10px] hover:bg-stone-300 cursor-pointer"
                                        >
                                          Não
                                        </button>
                                      </div>
                                    ) : (
                                      <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => setProductDeleteConfirmId(prod.id)}
                                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors cursor-pointer border border-rose-200"
                                        title="Excluir produto"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </motion.button>
                                    )}
                                  </div>
                                </td>

                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* ======================= TAB 2: MARCAS & CATEGORIAS ======================= */}
              {activeTab === 'marcas' && (
                <div className="space-y-4">
                  
                  {/* Header Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-stone-200">
                    <div>
                      <h3 className="font-serif-display text-base font-bold text-stone-900">
                        Marcas de Leite Cadastradas
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Altere os nomes das marcas (ex: Italac, Jussara, Parmalat, Tirol) ou crie novas categorias.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsClearAllModalOpen(true)}
                        className="px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors flex items-center gap-1 cursor-pointer"
                        title="Zerar marcas e leites"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Zerar Tudo</span>
                      </button>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleOpenCreateBrand}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-stone-900 hover:bg-stone-800 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Nova Marca / Categoria</span>
                      </motion.button>
                    </div>
                  </div>

                  {/* Grid of Brands */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {brands.map((brand) => {
                      const brandProducts = products.filter(
                        p => p.brandId === brand.id || p.brand.toLowerCase() === brand.name.toLowerCase()
                      );

                      return (
                        <div
                          key={brand.id}
                          className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs hover:border-stone-300 transition-all flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center font-serif-display font-bold text-stone-800">
                                  {brand.name.substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <h4 className="font-serif-display font-bold text-sm text-stone-900">
                                    {brand.name}
                                  </h4>
                                  <span className="text-[10px] text-stone-400 font-mono">
                                    ID: {brand.id}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleOpenEditBrand(brand)}
                                  className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors cursor-pointer"
                                  title="Editar informações da marca"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>

                                {brandDeleteConfirmId === brand.id ? (
                                  <div className="flex items-center gap-1 bg-rose-50 p-1 rounded-lg border border-rose-200">
                                    <button
                                      onClick={() => {
                                        onDeleteBrand(brand.id);
                                        setBrandDeleteConfirmId(null);
                                        showNotification(`Marca "${brand.name}" removida.`);
                                      }}
                                      className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px] hover:bg-rose-700 cursor-pointer"
                                    >
                                      Excluir
                                    </button>
                                    <button
                                      onClick={() => setBrandDeleteConfirmId(null)}
                                      className="px-1.5 py-0.5 rounded bg-stone-200 text-stone-700 text-[10px] cursor-pointer"
                                    >
                                      X
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => setBrandDeleteConfirmId(brand.id)}
                                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors cursor-pointer"
                                    title="Excluir marca"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            <p className="text-xs text-stone-600 mt-2.5 font-medium line-clamp-2">
                              {brand.tagline}
                            </p>

                            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                              <span className="px-2 py-0.5 bg-stone-100 text-stone-700 rounded-md border border-stone-200">
                                Origem: <strong>{brand.origin}</strong>
                              </span>
                              {brand.badge && (
                                <span className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-md font-semibold">
                                  {brand.badge}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Footer of card */}
                          <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                            <span className="text-stone-500 font-medium">
                              Produtos cadastrados: <strong className="text-stone-900">{brandProducts.length}</strong>
                            </span>
                            <button
                              onClick={() => {
                                setSelectedBrandFilter(brand.id);
                                setActiveTab('produtos');
                              }}
                              className="text-stone-900 font-bold hover:underline flex items-center gap-1 text-[11px] cursor-pointer"
                            >
                              <span>Ver produtos</span>
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>

                        </div>
                      );
                    })}
                  </div>

                </div>
              )}

              {/* ======================= TAB 3: CONFIGURAÇÕES DO SITE ======================= */}
              {activeTab === 'site' && (
                <div className="max-w-2xl mx-auto space-y-6">
                  
                  <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
                    <div className="flex items-center gap-3 pb-4 border-b border-stone-100 mb-5">
                      <div className="w-10 h-10 rounded-2xl bg-stone-900 text-white flex items-center justify-center">
                        <Store className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-serif-display text-lg font-bold text-stone-900">
                          Identidade & Nome do Site
                        </h3>
                        <p className="text-xs text-stone-500">
                          Altere o nome da loja, subtítulo e dados que aparecem no cabeçalho e rodapé.
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleSaveSiteSettings} className="space-y-4 text-xs">
                      
                      <div>
                        <label className="block font-bold text-stone-800 mb-1.5">
                          Nome Principal do Site / Loja *
                        </label>
                        <input
                          type="text"
                          required
                          value={tempSiteSettings.siteName}
                          onChange={(e) => setTempSiteSettings({ ...tempSiteSettings, siteName: e.target.value })}
                          placeholder="Ex: Puro Campo, Vitrine do Leite, Empório Lácteo"
                          className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl font-bold text-stone-900 focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                        />
                        <p className="text-[11px] text-stone-400 mt-1">
                          Aparece no topo (Navbar), no título da página e no rodapé.
                        </p>
                      </div>

                      <div>
                        <label className="block font-bold text-stone-800 mb-1.5">
                          Subtítulo / Slogan Curto
                        </label>
                        <input
                          type="text"
                          value={tempSiteSettings.tagline}
                          onChange={(e) => setTempSiteSettings({ ...tempSiteSettings, tagline: e.target.value })}
                          placeholder="Ex: Vitrine de Leites Selecionados"
                          className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-800 focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-stone-800 mb-1.5">
                          Telefone / WhatsApp de Atendimento
                        </label>
                        <input
                          type="text"
                          value={tempSiteSettings.phone}
                          onChange={(e) => setTempSiteSettings({ ...tempSiteSettings, phone: e.target.value })}
                          placeholder="Ex: (11) 98765-4321"
                          className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-800 focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-stone-800 mb-1.5">
                          Descrição & Direitos do Rodapé
                        </label>
                        <textarea
                          rows={2}
                          value={tempSiteSettings.footerText}
                          onChange={(e) => setTempSiteSettings({ ...tempSiteSettings, footerText: e.target.value })}
                          placeholder="Ex: Catálogo das principais marcas de leite do Brasil."
                          className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-800 focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none resize-none"
                        />
                      </div>

                      <div className="pt-3 border-t border-stone-100 flex justify-end">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          className="px-6 py-2.5 rounded-xl bg-stone-900 text-white font-bold text-xs hover:bg-stone-800 transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                        >
                          <Save className="w-4 h-4" />
                          <span>Salvar Nome e Dados do Site</span>
                        </motion.button>
                      </div>

                    </form>
                  </div>

                  {/* Danger Zone & Global Wipe Card */}
                  <div className="bg-rose-50/60 p-6 rounded-3xl border border-rose-200/80 shadow-xs space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center shadow-xs">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-serif-display text-base font-bold text-rose-950">
                          Zona de Ações Globais do Catálogo
                        </h3>
                        <p className="text-xs text-rose-700">
                          Zere todo o catálogo para iniciar o cadastro do zero ou restaure o modelo padrão original.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={() => setIsClearAllModalOpen(true)}
                        className="flex-1 px-4 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Zerar Tudo (Apagar Leites & Marcas)</span>
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={onResetToDefault}
                        className="px-4 py-3 rounded-2xl bg-white hover:bg-stone-100 text-stone-700 border border-stone-300 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Restaurar Padrão de Fábrica</span>
                      </motion.button>
                    </div>
                  </div>

                </div>
              )}

              {/* ======================= TAB 4: SEGURANÇA & SENHA ======================= */}
              {activeTab === 'seguranca' && (
                <div className="max-w-md mx-auto space-y-6">
                  
                  <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
                    <div className="flex items-center gap-3 pb-4 border-b border-stone-100 mb-5">
                      <div className="w-10 h-10 rounded-2xl bg-stone-900 text-white flex items-center justify-center">
                        <Lock className="w-5 h-5 text-amber-400" />
                      </div>
                      <div>
                        <h3 className="font-serif-display text-lg font-bold text-stone-900">
                          Credenciais de Administrador
                        </h3>
                        <p className="text-xs text-stone-500">
                          Altere o usuário e senha necessários para abrir este painel.
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleChangeCredentials} className="space-y-4 text-xs">
                      
                      <div>
                        <label className="block font-bold text-stone-800 mb-1.5">
                          Nome de Usuário (Login)
                        </label>
                        <input
                          type="text"
                          required
                          value={newUsername}
                          onChange={(e) => setNewUsername(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl font-bold text-stone-900 focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-stone-800 mb-1.5">
                          Nova Senha (deixe em branco para manter a atual)
                        </label>
                        <input
                          type="password"
                          placeholder="Digite nova senha"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                        />
                      </div>

                      {newPassword && (
                        <div>
                          <label className="block font-bold text-stone-800 mb-1.5">
                            Confirme a Nova Senha
                          </label>
                          <input
                            type="password"
                            placeholder="Repita a nova senha"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                          />
                        </div>
                      )}

                      <div className="pt-3 border-t border-stone-100 flex justify-end">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          className="px-6 py-2.5 rounded-xl bg-stone-900 text-white font-bold text-xs hover:bg-stone-800 transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                        >
                          <Check className="w-4 h-4" />
                          <span>Atualizar Senha & Login</span>
                        </motion.button>
                      </div>

                    </form>
                  </div>

                </div>
              )}

            </div>

          </div>
        )}

        {/* ===================== MODAL: ADICIONAR / EDITAR PRODUTO ===================== */}
        <AnimatePresence>
          {isProductFormOpen && (
            <div className="fixed inset-0 z-70 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
              >
                
                {/* Form Header */}
                <div className="px-6 py-4 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-stone-900" />
                    <h3 className="font-serif-display text-base sm:text-lg font-bold text-stone-900">
                      {editingProduct ? 'Editar Leite do Catálogo' : 'Cadastrar Novo Leite'}
                    </h3>
                  </div>
                  <button
                    onClick={() => setIsProductFormOpen(false)}
                    className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
                  
                  {/* Brand Selector & Name */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Marca / Categoria *</label>
                      <select
                        value={productFormData.brandId || brands[0]?.id}
                        onChange={(e) => {
                          const val = e.target.value;
                          const found = brands.find(b => b.id === val);
                          setProductFormData({
                            ...productFormData,
                            brandId: val,
                            category: val,
                            brand: found ? found.name : val,
                          });
                        }}
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:outline-none font-bold text-stone-800 cursor-pointer"
                      >
                        {brands.map((b) => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-stone-700 mb-1">Nome Completo do Produto *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Leite Integral Pasteurizado 1L"
                        value={productFormData.name || ''}
                        onChange={(e) => setProductFormData({ ...productFormData, name: e.target.value })}
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Short Name & Price & Volume */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Nome Curto *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Integral Tradicional"
                        value={productFormData.shortName || ''}
                        onChange={(e) => setProductFormData({ ...productFormData, shortName: e.target.value })}
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Preço (R$) *</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={productFormData.price || ''}
                        onChange={(e) => setProductFormData({ ...productFormData, price: parseFloat(e.target.value) })}
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl font-bold text-stone-900 focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Volume</label>
                      <input
                        type="text"
                        placeholder="Ex: 1 Litro"
                        value={productFormData.volume || '1 Litro'}
                        onChange={(e) => setProductFormData({ ...productFormData, volume: e.target.value })}
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Packaging, Fat %, Badge */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Tipo de Embalagem</label>
                      <select
                        value={productFormData.packaging || 'Tetra Pak'}
                        onChange={(e) => setProductFormData({ ...productFormData, packaging: e.target.value as any })}
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:outline-none cursor-pointer"
                      >
                        <option value="Tetra Pak">Tetra Pak (Caixinha)</option>
                        <option value="Garrafa PET Sustentável">Garrafa PET</option>
                        <option value="Garrafa de Vidro">Garrafa de Vidro</option>
                        <option value="Tetra Pak Tetra Top">Tetra Top (Tampa Rosca)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Teor de Gordura</label>
                      <input
                        type="text"
                        placeholder="Ex: 3.0%, 1.5%, 0%"
                        value={productFormData.fatPercentage || '3.0%'}
                        onChange={(e) => setProductFormData({ ...productFormData, fatPercentage: e.target.value })}
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Selo / Destaque</label>
                      <input
                        type="text"
                        placeholder="Ex: Mais Vendido, Selo Ouro"
                        value={productFormData.badge || ''}
                        onChange={(e) => setProductFormData({ ...productFormData, badge: e.target.value })}
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Image Upload & Management with Drag-and-Drop */}
                  <div className="p-3 bg-stone-50/70 rounded-2xl border border-stone-200/80">
                    <ImageUploader
                      id="product-form-image"
                      value={productFormData.imageUrl || ''}
                      onChange={(newUrl) => setProductFormData({ ...productFormData, imageUrl: newUrl })}
                      label="Foto do Produto (Upload ou Link)"
                      helperText="Arraste uma foto ou clique para escolher do celular/computador. Também é possível usar link da web ou modelos prontos."
                    />
                  </div>

                  {/* Slogan & Description */}
                  <div className="space-y-2">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Slogan Curto</label>
                      <input
                        type="text"
                        placeholder="Ex: O leite perfeito para o dia a dia"
                        value={productFormData.tagline || ''}
                        onChange={(e) => setProductFormData({ ...productFormData, tagline: e.target.value })}
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Descrição</label>
                      <textarea
                        rows={2}
                        placeholder="Descreva as qualidades deste produto..."
                        value={productFormData.description || ''}
                        onChange={(e) => setProductFormData({ ...productFormData, description: e.target.value })}
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none resize-none"
                      />
                    </div>
                  </div>

                  {/* Flags */}
                  <div className="pt-2 border-t border-stone-100 flex flex-wrap gap-4">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={productFormData.isLactoseFree || false}
                        onChange={(e) => setProductFormData({ ...productFormData, isLactoseFree: e.target.checked })}
                        className="w-4 h-4 rounded text-stone-900 focus:ring-stone-900"
                      />
                      <span className="font-bold text-stone-800">Zero Lactose</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={productFormData.isA2A2 || false}
                        onChange={(e) => setProductFormData({ ...productFormData, isA2A2: e.target.checked })}
                        className="w-4 h-4 rounded text-stone-900 focus:ring-stone-900"
                      />
                      <span className="font-bold text-stone-800">Proteína A2A2</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={productFormData.isOrganic || false}
                        onChange={(e) => setProductFormData({ ...productFormData, isOrganic: e.target.checked })}
                        className="w-4 h-4 rounded text-stone-900 focus:ring-stone-900"
                      />
                      <span className="font-bold text-stone-800">Orgânico</span>
                    </label>
                  </div>

                  {/* Form Actions */}
                  <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsProductFormOpen(false)}
                      className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-100 font-semibold cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-stone-900 text-white font-bold hover:bg-stone-800 flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{editingProduct ? 'Salvar Alterações' : 'Cadastrar Leite'}</span>
                    </button>
                  </div>

                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ===================== MODAL: ADICIONAR / EDITAR MARCA ===================== */}
        <AnimatePresence>
          {isBrandFormOpen && (
            <div className="fixed inset-0 z-70 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-lg overflow-hidden"
              >
                
                <div className="px-6 py-4 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Tag className="w-5 h-5 text-stone-900" />
                    <h3 className="font-serif-display text-base sm:text-lg font-bold text-stone-900">
                      {editingBrand ? `Editar Marca: ${editingBrand.name}` : 'Cadastrar Nova Marca'}
                    </h3>
                  </div>
                  <button
                    onClick={() => setIsBrandFormOpen(false)}
                    className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSaveBrand} className="p-6 space-y-4 text-xs">
                  
                  <div>
                    <label className="block font-bold text-stone-800 mb-1">
                      Nome da Marca * (ex: Italac, Jussara, Parmalat, Tirol)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Nome da marca"
                      value={brandFormData.name || ''}
                      onChange={(e) => setBrandFormData({ ...brandFormData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl font-bold text-stone-900 focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-stone-800 mb-1">
                      Slogan da Marca
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: O leite da sua família"
                      value={brandFormData.tagline || ''}
                      onChange={(e) => setBrandFormData({ ...brandFormData, tagline: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-stone-800 mb-1">
                        Região / Origem
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Minas Gerais, SP, SC"
                        value={brandFormData.origin || ''}
                        onChange={(e) => setBrandFormData({ ...brandFormData, origin: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-800 mb-1">
                        Selo em Destaque
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Líder Nacional, Linha Zymil"
                        value={brandFormData.badge || ''}
                        onChange={(e) => setBrandFormData({ ...brandFormData, badge: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-stone-800 mb-1">
                      Descrição da Marca
                    </label>
                    <textarea
                      rows={3}
                      placeholder="História e diferenciais da marca..."
                      value={brandFormData.description || ''}
                      onChange={(e) => setBrandFormData({ ...brandFormData, description: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none resize-none"
                    />
                  </div>

                  <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsBrandFormOpen(false)}
                      className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-100 font-semibold cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-stone-900 text-white font-bold hover:bg-stone-800 flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{editingBrand ? 'Salvar Marca' : 'Cadastrar Marca'}</span>
                    </button>
                  </div>

                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Global Success Toast Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-stone-900 text-white text-xs font-semibold px-4 py-2.5 rounded-2xl shadow-2xl flex items-center gap-2 border border-stone-700 z-80"
            >
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ===================== CLEAR ALL / ZERAR TUDO CONFIRMATION MODAL ===================== */}
        <AnimatePresence>
          {isClearAllModalOpen && (
            <div className="fixed inset-0 z-90 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-in fade-in duration-200">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 10 }}
                className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-rose-200 text-center relative overflow-hidden"
              >
                <div className="w-16 h-16 mx-auto rounded-3xl bg-rose-100 text-rose-600 flex items-center justify-center mb-4 border border-rose-200 shadow-sm">
                  <Trash2 className="w-8 h-8" />
                </div>

                <h3 className="font-serif-display text-2xl font-bold text-stone-900">
                  Zerar Tudo?
                </h3>
                
                <p className="text-xs sm:text-sm text-stone-600 mt-2 mb-4 leading-relaxed">
                  Tem certeza que deseja <strong className="text-rose-700 font-bold">apagar tudo</strong>? Esta ação é imediata e irá:
                </p>

                <div className="bg-rose-50/90 rounded-2xl p-4 text-left text-xs text-rose-950 border border-rose-200 space-y-2 mb-6 font-medium">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0"></span>
                    <span>Excluir todos os <strong>{products.length} leites/produtos</strong> cadastrados</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0"></span>
                    <span>Excluir todas as <strong>{brands.length} marcas</strong> cadastradas</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0"></span>
                    <span>Esvaziar todos os itens do carrinho de compras</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0"></span>
                    <span>Deixar o catálogo 100% limpo para novo cadastro manual</span>
                  </div>
                </div>

                <p className="text-[11px] text-stone-400 mb-5">
                  Dica: Você poderá restaurar os dados originais a qualquer momento pelo botão "Restaurar Padrão".
                </p>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsClearAllModalOpen(false)}
                    className="flex-1 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-colors cursor-pointer"
                  >
                    Cancelar / Voltar
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setIsClearAllModalOpen(false);
                      showNotification('🗑️ Tudo foi apagado! Catálogo e marcas zerados.');
                    }}
                    className="flex-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-600/30 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Sim, Zerar Tudo</span>
                  </motion.button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </motion.div>
    </div>
  );
};
