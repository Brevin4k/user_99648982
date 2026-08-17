import React, { useState, useEffect, useRef } from 'react';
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
  Camera,
  Database,
  Download,
  Upload,
  RefreshCw,
  HardDrive,
  User,
  KeyRound,
  FileJson,
  Archive,
  Clock,
  CheckCircle2,
  FileText
} from 'lucide-react';
import { MilkProduct, MilkBrandInfo, SiteSettings, DeletedItemRecord, DatabaseBackupInfo } from '../types';
import { ImageUploader } from './ImageUploader';
import { dbExportJSON, dbGetDatabaseStats } from '../services/db';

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
  // Database & Trash
  trashBin?: DeletedItemRecord[];
  onRestoreTrashItem?: (item: DeletedItemRecord) => void;
  onPermanentDeleteTrashItem?: (id: string) => void;
  onEmptyTrashBin?: () => void;
  onImportDatabase?: (backup: DatabaseBackupInfo) => void;
}

const AUTH_STORAGE_KEY = 'puro_campo_admin_auth_v2';
const CREDS_STORAGE_KEY = 'puro_campo_admin_creds_v2';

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
  trashBin = [],
  onRestoreTrashItem,
  onPermanentDeleteTrashItem,
  onEmptyTrashBin,
  onImportDatabase,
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
  const [isEmptyTrashModalOpen, setIsEmptyTrashModalOpen] = useState(false);

  // Credentials State: user = 'user', pass = 'root'
  const [savedCreds, setSavedCreds] = useState<{ user: string; pass: string }>(() => {
    try {
      const saved = localStorage.getItem(CREDS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.user && parsed.pass) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return { user: 'user', pass: 'root' };
  });

  // Login Form Inputs
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Active Tab
  type AdminTab = 'produtos' | 'marcas' | 'bancodados' | 'site' | 'seguranca';
  const [activeTab, setActiveTab] = useState<AdminTab>('produtos');

  // Database Tab State
  const [trashSearchQuery, setTrashSearchQuery] = useState('');
  const [trashTypeFilter, setTrashTypeFilter] = useState<'all' | 'product' | 'brand' | 'batch_wipe'>('all');
  const [dbStats, setDbStats] = useState<{ productsCount: number; brandsCount: number; trashCount: number; estimatedSizeKB: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // Fetch db stats when tab is bancodados
  useEffect(() => {
    if (activeTab === 'bancodados') {
      dbGetDatabaseStats().then(setDbStats).catch(console.error);
    }
  }, [activeTab, products, brands, trashBin]);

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
          <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 bg-gradient-to-br from-stone-900 via-stone-800 to-stone-950 text-white overflow-y-auto relative">
            
            {/* Ambient decorative glow */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-2.5 text-stone-400 hover:text-white hover:bg-stone-800/80 rounded-full transition-all cursor-pointer z-10"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="w-full max-w-md bg-stone-900/90 backdrop-blur-xl rounded-3xl p-7 sm:p-9 shadow-2xl border border-stone-700/60 text-center relative z-10"
            >
              
              {/* Shield & Milk Icon Header */}
              <div className="relative w-16 h-16 mx-auto mb-5">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-600 to-amber-400 text-stone-950 flex items-center justify-center shadow-lg shadow-amber-500/20">
                  <ShieldCheck className="w-8 h-8 stroke-[2.2]" />
                </div>
                <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-stone-900 flex items-center justify-center" title="Sistema Seguro">
                  <Lock className="w-2.5 h-2.5 text-stone-950 stroke-[3]" />
                </span>
              </div>

              <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-amber-400/90 mb-1">
                Portal de Acesso Restrito
              </span>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-stone-100 tracking-tight">
                {siteSettings.siteName || 'Puro Campo'}
              </h2>
              <p className="text-xs text-stone-400 mt-1.5 mb-6">
                Painel Administrativo para gestão de catálogo, marcas e banco de dados.
              </p>

              {/* Login Form */}
              <form onSubmit={handleLogin} className="space-y-4 text-left">
                
                {loginError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-rose-950/80 border border-rose-500/40 text-rose-200 rounded-xl text-xs flex items-start gap-2.5"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                    <span>{loginError}</span>
                  </motion.div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-amber-400" />
                    <span>Usuário</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      autoComplete="username"
                      placeholder="Digite seu usuário"
                      value={loginUser}
                      onChange={(e) => setLoginUser(e.target.value)}
                      className="w-full pl-3.5 pr-4 py-3 text-xs sm:text-sm bg-stone-800/90 border border-stone-700 rounded-xl text-stone-100 placeholder-stone-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent focus:bg-stone-800 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1.5 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                    <span>Senha</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      placeholder="Digite sua senha"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      className="w-full pl-3.5 pr-11 py-3 text-xs sm:text-sm bg-stone-800/90 border border-stone-700 rounded-xl text-stone-100 placeholder-stone-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent focus:bg-stone-800 focus:outline-none transition-all font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                      title={showPassword ? 'Ocultar senha' : 'Ver senha'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="w-full mt-2 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Unlock className="w-4 h-4 stroke-[2.5]" />
                  <span>Entrar no Sistema</span>
                </motion.button>

              </form>

              <div className="mt-6 pt-5 border-t border-stone-800/80 flex items-center justify-center gap-2 text-[11px] text-stone-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500/80" />
                <span>Autenticação local segura e criptografada</span>
              </div>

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
                onClick={() => setActiveTab('bancodados')}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'bancodados'
                    ? 'border-stone-900 text-stone-900'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <Database className="w-4 h-4" />
                <span>Banco & Lixeira</span>
                {trashBin.length > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                    {trashBin.length}
                  </span>
                )}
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
                <span>Nome & Configurações</span>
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
                <span>Segurança (Login)</span>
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

              {/* ======================= TAB: BANCO DE DADOS & LIXEIRA ======================= */}
              {activeTab === 'bancodados' && (
                <div className="max-w-4xl mx-auto space-y-6">
                  
                  {/* Database Engine Status Card */}
                  <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-100">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-stone-900 text-amber-400 flex items-center justify-center shadow-xs">
                          <Database className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-serif-display text-lg font-bold text-stone-900">
                              Banco de Dados Local & Armazenamento
                            </h3>
                            <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              IndexedDB Conectado
                            </span>
                          </div>
                          <p className="text-xs text-stone-500 mt-0.5">
                            Persistência de dados segura com capacidade para milhares de produtos e fotos enviadas.
                          </p>
                        </div>
                      </div>

                      {/* Quick Export/Import Buttons */}
                      <div className="flex items-center gap-2">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="button"
                          onClick={() => {
                            dbExportJSON(products, brands, siteSettings, trashBin);
                            showNotification('✓ Arquivo de backup (.JSON) baixado com sucesso!');
                          }}
                          className="px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                          title="Fazer download de todos os produtos, marcas e fotos em JSON"
                        >
                          <Download className="w-4 h-4 text-amber-400" />
                          <span>Exportar JSON</span>
                        </motion.button>

                        <label className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors">
                          <Upload className="w-4 h-4" />
                          <span>Restaurar JSON</span>
                          <input
                            type="file"
                            ref={fileInputRef}
                            accept=".json"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                try {
                                  const text = event.target?.result as string;
                                  const parsed = JSON.parse(text);
                                  if (parsed && (parsed.products || parsed.brands)) {
                                    if (onImportDatabase) {
                                      onImportDatabase(parsed);
                                    }
                                    showNotification('✓ Banco de dados importado e restaurado com sucesso!');
                                  } else {
                                    showNotification('Arquivo JSON não possui a estrutura válida do sistema.');
                                  }
                                } catch (err) {
                                  console.error(err);
                                  showNotification('Erro ao processar arquivo JSON.');
                                }
                              };
                              reader.readAsText(file);
                              if (fileInputRef.current) fileInputRef.current.value = '';
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Stats Metric Blocks */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5">
                      <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200/80">
                        <span className="text-[11px] font-semibold text-stone-500 block mb-1">
                          Produtos Ativos
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold text-stone-900 font-mono">
                            {products.length}
                          </span>
                          <span className="text-[10px] text-emerald-600 font-medium">salvos</span>
                        </div>
                      </div>

                      <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200/80">
                        <span className="text-[11px] font-semibold text-stone-500 block mb-1">
                          Marcas & Laticínios
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold text-stone-900 font-mono">
                            {brands.length}
                          </span>
                          <span className="text-[10px] text-emerald-600 font-medium">salvas</span>
                        </div>
                      </div>

                      <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200/80">
                        <span className="text-[11px] font-semibold text-stone-500 block mb-1">
                          Itens na Lixeira
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold text-rose-700 font-mono">
                            {trashBin.length}
                          </span>
                          <span className="text-[10px] text-stone-500 font-medium">apagados</span>
                        </div>
                      </div>

                      <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200/80">
                        <span className="text-[11px] font-semibold text-stone-500 block mb-1">
                          Armazenamento
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold text-stone-900 font-mono">
                            {dbStats ? `${dbStats.estimatedSizeKB} KB` : 'Ativo'}
                          </span>
                          <span className="text-[10px] text-emerald-600 font-medium">otimizado</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Trash Bin / History of Deleted Files Card */}
                  <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-serif-display text-base font-bold text-stone-900 flex items-center gap-2">
                            <Archive className="w-4 h-4 text-stone-600" />
                            <span>Lixeira & Arquivos Apagados</span>
                          </h4>
                          <span className="bg-stone-100 text-stone-700 text-xs font-bold px-2 py-0.5 rounded-full">
                            {trashBin.length} registro(s)
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 mt-0.5">
                          Tudo o que foi excluído fica arquivado aqui para que você possa restaurar com 1 clique a qualquer momento.
                        </p>
                      </div>

                      {trashBin.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Tem certeza que deseja esvaziar permanentemente toda a lixeira? Essa ação não pode ser desfeita.')) {
                              if (onEmptyTrashBin) onEmptyTrashBin();
                              showNotification('Lixeira do banco de dados esvaziada.');
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold text-rose-700 hover:bg-rose-50 border border-rose-200 transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Esvaziar Lixeira</span>
                        </button>
                      )}
                    </div>

                    {/* Filter and Search Bar for Trash */}
                    {trashBin.length > 0 && (
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <div className="relative flex-1">
                          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                          <input
                            type="text"
                            placeholder="Buscar itens apagados pelo nome..."
                            value={trashSearchQuery}
                            onChange={(e) => setTrashSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none"
                          />
                        </div>
                        
                        <div className="flex items-center gap-1 overflow-x-auto">
                          {(['all', 'product', 'brand', 'batch_wipe'] as const).map((filterType) => (
                            <button
                              key={filterType}
                              type="button"
                              onClick={() => setTrashTypeFilter(filterType)}
                              className={`px-3 py-2 rounded-xl text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                                trashTypeFilter === filterType
                                  ? 'bg-stone-900 text-white'
                                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                              }`}
                            >
                              {filterType === 'all' && 'Todos'}
                              {filterType === 'product' && 'Produtos'}
                              {filterType === 'brand' && 'Marcas'}
                              {filterType === 'batch_wipe' && 'Zeramento Geral'}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Trash items list */}
                    {trashBin.length === 0 ? (
                      <div className="py-12 px-4 text-center bg-stone-50/70 rounded-2xl border border-dashed border-stone-200">
                        <div className="w-12 h-12 rounded-2xl bg-stone-200/80 text-stone-500 flex items-center justify-center mx-auto mb-3">
                          <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                        </div>
                        <h5 className="font-bold text-stone-800 text-sm">
                          Lixeira do Banco de Dados Vazia
                        </h5>
                        <p className="text-xs text-stone-500 max-w-md mx-auto mt-1">
                          Nenhum produto ou arquivo foi apagado. Todos os seus dados e fotos cadastradas estão ativos e salvos no banco.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                        {trashBin
                          .filter((item) => {
                            const matchSearch =
                              item.name.toLowerCase().includes(trashSearchQuery.toLowerCase()) ||
                              (item.brandName && item.brandName.toLowerCase().includes(trashSearchQuery.toLowerCase()));
                            const matchType = trashTypeFilter === 'all' || item.type === trashTypeFilter;
                            return matchSearch && matchType;
                          })
                          .map((record) => {
                            const dateFormatted = new Date(record.deletedAt).toLocaleString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            });

                            const productData = record.type === 'product' ? (record.data as MilkProduct) : null;

                            return (
                              <div
                                key={record.id}
                                className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-stone-300 transition-colors"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  {/* Thumbnail */}
                                  <div className="w-12 h-12 rounded-xl bg-white border border-stone-200 p-1 shrink-0 flex items-center justify-center overflow-hidden">
                                    {productData && productData.imageUrl ? (
                                      <img
                                        src={productData.imageUrl}
                                        alt={record.name}
                                        className="w-full h-full object-contain"
                                        referrerPolicy="no-referrer"
                                        onError={(e) => {
                                          (e.target as HTMLElement).style.display = 'none';
                                        }}
                                      />
                                    ) : (
                                      <Archive className="w-5 h-5 text-stone-400" />
                                    )}
                                  </div>

                                  {/* Info */}
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <h5 className="text-xs font-bold text-stone-900 truncate">
                                        {record.name}
                                      </h5>
                                      <span
                                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                          record.type === 'product'
                                            ? 'bg-blue-100 text-blue-800'
                                            : record.type === 'brand'
                                            ? 'bg-amber-100 text-amber-800'
                                            : 'bg-rose-100 text-rose-800'
                                        }`}
                                      >
                                        {record.type === 'product' && 'Produto'}
                                        {record.type === 'brand' && 'Marca'}
                                        {record.type === 'batch_wipe' && 'Backup Geral'}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-3 text-[11px] text-stone-500 mt-0.5">
                                      {record.brandName && (
                                        <span>Marca: <strong className="text-stone-700">{record.brandName}</strong></span>
                                      )}
                                      <span className="flex items-center gap-1 text-stone-400">
                                        <Clock className="w-3 h-3" />
                                        <span>{dateFormatted}</span>
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (onRestoreTrashItem) onRestoreTrashItem(record);
                                    }}
                                    className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                                    title="Restaurar item de volta para o catálogo ativo"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    <span>Restaurar</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (onPermanentDeleteTrashItem) onPermanentDeleteTrashItem(record.id);
                                    }}
                                    className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                    title="Excluir permanentemente do banco de dados"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}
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
