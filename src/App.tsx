/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MilkProduct, CartItem, MilkBrandInfo, SiteSettings, DeletedItemRecord, DatabaseBackupInfo } from './types';
import { MILK_PRODUCTS, MILK_BRANDS } from './data/products';
import {
  dbGetProducts,
  dbGetBrands,
  dbSaveProduct,
  dbBulkSaveProducts,
  dbDeleteProduct,
  dbSaveBrand,
  dbBulkSaveBrands,
  dbDeleteBrand,
  dbGetTrashBin,
  dbSaveTrashRecord,
  dbPermanentDeleteTrashItem,
  dbEmptyTrashBin,
  dbArchiveAndWipeAll,
} from './services/db';

// Components
import { Navbar } from './components/Navbar';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';

const STORAGE_KEY_PRODUCTS = 'puro_campo_products_v2';
const STORAGE_KEY_BRANDS = 'puro_campo_brands_v2';
const STORAGE_KEY_SETTINGS = 'puro_campo_settings_v2';

const DEFAULT_SETTINGS: SiteSettings = {
  siteName: 'Puro Campo',
  tagline: 'Vitrine de Leites Selecionados',
  description: 'Catálogo das principais marcas e laticínios do Brasil',
  phone: '(11) 98765-4321',
  footerText: 'Catálogo das principais marcas de leite do Brasil.',
};

export default function App() {
  // Brands dataset with local storage & IndexedDB persistence
  const [brands, setBrands] = useState<MilkBrandInfo[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BRANDS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error loading saved brands:', e);
    }
    return MILK_BRANDS;
  });

  // Products dataset with local storage & IndexedDB persistence
  const [products, setProducts] = useState<MilkProduct[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PRODUCTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error loading saved products:', e);
    }
    return MILK_PRODUCTS;
  });

  // Trash Bin / Audit log of deleted items
  const [trashBin, setTrashBin] = useState<DeletedItemRecord[]>([]);

  // Site Settings with local storage persistence
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading saved settings:', e);
    }
    return DEFAULT_SETTINGS;
  });

  // Admin Modal state
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Cart state: map of productId -> quantity
  const [cart, setCart] = useState<{ [productId: string]: number }>({});
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Detail Modal state
  const [selectedProduct, setSelectedProduct] = useState<MilkProduct | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Global Search Filter
  const [searchQuery, setSearchQuery] = useState('');

  // Toast Notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load from IndexedDB on startup
  useEffect(() => {
    async function loadFromDB() {
      try {
        const [dbProds, dbBrds, dbTrash] = await Promise.all([
          dbGetProducts(),
          dbGetBrands(),
          dbGetTrashBin(),
        ]);
        if (dbTrash && Array.isArray(dbTrash)) {
          setTrashBin(dbTrash);
        }
      } catch (err) {
        console.error('Error loading initial data from DB:', err);
      }
    }
    loadFromDB();
  }, []);

  // Sync products to local storage and IndexedDB whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
      dbBulkSaveProducts(products);
    } catch (e) {
      console.error('Error saving products:', e);
    }
  }, [products]);

  // Sync brands to local storage and IndexedDB whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BRANDS, JSON.stringify(brands));
      dbBulkSaveBrands(brands);
    } catch (e) {
      console.error('Error saving brands:', e);
    }
  }, [brands]);

  // Sync siteSettings to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(siteSettings));
    } catch (e) {
      console.error('Error saving site settings:', e);
    }
  }, [siteSettings]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  // Admin handlers for Products
  const handleAddProduct = (newProduct: MilkProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    dbSaveProduct(newProduct);
    showToast(`✓ Produto "${newProduct.shortName}" cadastrado no catálogo!`);
  };

  const handleUpdateProduct = (updatedProduct: MilkProduct) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
    dbSaveProduct(updatedProduct);
    showToast(`✓ Produto "${updatedProduct.shortName}" atualizado com sucesso!`);
  };

  const handleDeleteProduct = (productId: string) => {
    const productToDelete = products.find((p) => p.id === productId);
    if (productToDelete) {
      dbDeleteProduct(productToDelete).then((trashRecord) => {
        setTrashBin((prev) => [trashRecord, ...prev.filter((i) => i.id !== trashRecord.id)]);
      });
    }

    setProducts((prev) => prev.filter((p) => p.id !== productId));
    // Also remove from cart if present
    setCart((prev) => {
      if (prev[productId]) {
        const updated = { ...prev };
        delete updated[productId];
        return updated;
      }
      return prev;
    });
    showToast('🗑️ Produto movido para a Lixeira do Banco de Dados.');
  };

  // Admin handlers for Brands
  const handleAddBrand = (newBrand: MilkBrandInfo) => {
    setBrands((prev) => [...prev, newBrand]);
    dbSaveBrand(newBrand);
    showToast(`✓ Marca "${newBrand.name}" cadastrada!`);
  };

  const handleUpdateBrand = (updatedBrand: MilkBrandInfo) => {
    setBrands((prev) =>
      prev.map((b) => (b.id === updatedBrand.id ? updatedBrand : b))
    );
    dbSaveBrand(updatedBrand);
    // Also update brand names in existing products for this brand
    setProducts((prevProducts) =>
      prevProducts.map((p) => {
        if (p.brandId === updatedBrand.id || p.category === updatedBrand.id) {
          return { ...p, brand: updatedBrand.name };
        }
        return p;
      })
    );
    showToast(`✓ Marca "${updatedBrand.name}" atualizada!`);
  };

  const handleDeleteBrand = (brandId: string) => {
    const brandToDelete = brands.find((b) => b.id === brandId);
    const relatedProducts = products.filter((p) => p.brandId === brandId || p.category === brandId);
    if (brandToDelete) {
      dbDeleteBrand(brandToDelete, relatedProducts).then((trashRecord) => {
        setTrashBin((prev) => [trashRecord, ...prev.filter((i) => i.id !== trashRecord.id)]);
      });
    }

    setBrands((prev) => prev.filter((b) => b.id !== brandId));
    showToast('🗑️ Marca movida para a Lixeira do Banco de Dados.');
  };

  // Trash Bin Handlers
  const handleRestoreTrashItem = (record: DeletedItemRecord) => {
    if (record.type === 'product' && record.data) {
      const restoredProduct = record.data as MilkProduct;
      setProducts((prev) => {
        if (prev.some((p) => p.id === restoredProduct.id)) return prev;
        return [restoredProduct, ...prev];
      });
      dbSaveProduct(restoredProduct);
      dbPermanentDeleteTrashItem(record.id);
      setTrashBin((prev) => prev.filter((i) => i.id !== record.id));
      showToast(`✓ Produto "${record.name}" restaurado no catálogo!`);
    } else if (record.type === 'brand' && record.data) {
      const { brand, associatedProducts } = record.data;
      if (brand) {
        setBrands((prev) => {
          if (prev.some((b) => b.id === brand.id)) return prev;
          return [...prev, brand];
        });
        dbSaveBrand(brand);
      }
      if (associatedProducts && Array.isArray(associatedProducts) && associatedProducts.length > 0) {
        setProducts((prev) => {
          const newItems = associatedProducts.filter((ap) => !prev.some((p) => p.id === ap.id));
          return [...newItems, ...prev];
        });
      }
      dbPermanentDeleteTrashItem(record.id);
      setTrashBin((prev) => prev.filter((i) => i.id !== record.id));
      showToast(`✓ Marca "${record.name}" restaurada com sucesso!`);
    } else if (record.type === 'batch_wipe' && record.data) {
      const { products: wipeProds, brands: wipeBrands } = record.data;
      if (Array.isArray(wipeProds)) setProducts(wipeProds);
      if (Array.isArray(wipeBrands)) setBrands(wipeBrands);
      dbPermanentDeleteTrashItem(record.id);
      setTrashBin((prev) => prev.filter((i) => i.id !== record.id));
      showToast(`✓ Catálogo completo restaurado do backup!`);
    }
  };

  const handlePermanentDeleteTrashItem = (recordId: string) => {
    dbPermanentDeleteTrashItem(recordId);
    setTrashBin((prev) => prev.filter((i) => i.id !== recordId));
    showToast('Item excluído permanentemente do banco de dados.');
  };

  const handleEmptyTrashBin = () => {
    dbEmptyTrashBin();
    setTrashBin([]);
    showToast('Lixeira do banco de dados esvaziada.');
  };

  const handleImportDatabase = (backup: DatabaseBackupInfo) => {
    if (backup.products && Array.isArray(backup.products)) {
      setProducts(backup.products);
    }
    if (backup.brands && Array.isArray(backup.brands)) {
      setBrands(backup.brands);
    }
    if (backup.siteSettings) {
      setSiteSettings(backup.siteSettings);
    }
    if (backup.trashBin && Array.isArray(backup.trashBin)) {
      setTrashBin(backup.trashBin);
      for (const t of backup.trashBin) {
        dbSaveTrashRecord(t);
      }
    }
    showToast('✓ Banco de dados importado e sincronizado com sucesso!');
  };

  // Admin handler for Site Settings
  const handleUpdateSiteSettings = (settings: SiteSettings) => {
    setSiteSettings(settings);
    showToast('✓ Nome e configurações do site atualizados!');
  };

  const handleResetToDefault = () => {
    setProducts(MILK_PRODUCTS);
    setBrands(MILK_BRANDS);
    setSiteSettings(DEFAULT_SETTINGS);
    try {
      localStorage.removeItem(STORAGE_KEY_PRODUCTS);
      localStorage.removeItem(STORAGE_KEY_BRANDS);
      localStorage.removeItem(STORAGE_KEY_SETTINGS);
      dbBulkSaveProducts(MILK_PRODUCTS);
      dbBulkSaveBrands(MILK_BRANDS);
    } catch (e) {
      console.error(e);
    }
    showToast('✓ Dados originais de fábrica restaurados com sucesso!');
  };

  const handleClearAll = () => {
    // Save snapshot in trash bin before wiping
    dbArchiveAndWipeAll(products, brands).then((trashRecord) => {
      setTrashBin((prev) => [trashRecord, ...prev.filter((i) => i.id !== trashRecord.id)]);
    });

    setProducts([]);
    setBrands([]);
    setCart({});
    try {
      localStorage.setItem(STORAGE_KEY_PRODUCTS, '[]');
      localStorage.setItem(STORAGE_KEY_BRANDS, '[]');
      localStorage.removeItem('puro_campo_cart_v1');
    } catch (e) {
      console.error(e);
    }
    showToast('🗑️ Catálogo zerado! Arquivos arquivados com segurança na Lixeira do Banco.');
  };

  // Convert cart map to full CartItem array
  const cartItems: CartItem[] = Object.entries(cart)
    .filter(([_, qty]) => Number(qty) > 0)
    .map(([id, qty]) => {
      const product = products.find((p) => p.id === id);
      return product ? { product, quantity: Number(qty) } : null;
    })
    .filter((item): item is CartItem => item !== null);

  const cartTotal = cartItems.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Handlers for cart
  const handleAddToCart = (product: MilkProduct, quantity: number = 1) => {
    setCart((prev) => ({
      ...prev,
      [product.id]: (prev[product.id] || 0) + quantity,
    }));
    showToast(`✓ ${quantity}x ${product.shortName} adicionado à cesta!`);
  };

  const handleUpdateQuantity = (productId: string, qty: number) => {
    setCart((prev) => {
      const updated = { ...prev };
      if (qty <= 0) {
        delete updated[productId];
      } else {
        updated[productId] = qty;
      }
      return updated;
    });
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => {
      const updated = { ...prev };
      delete updated[productId];
      return updated;
    });
  };

  const handleClearCart = () => {
    setCart({});
    showToast('Cesta esvaziada');
  };

  // Handlers for Detail Modal
  const handleViewDetails = (product: MilkProduct) => {
    setSelectedProduct(product);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-stone-800">
      
      {/* Sticky Top Navbar */}
      <Navbar
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        siteSettings={siteSettings}
      />

      <main className="flex-1">
        {/* Product Catalog directly as main content */}
        <ProductCatalog
          products={products}
          brands={brands}
          siteSettings={siteSettings}
          cart={cart}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
          onViewDetails={handleViewDetails}
          onOpenAdmin={() => setIsAdminOpen(true)}
          onResetToDefault={handleResetToDefault}
        />
      </main>

      {/* Clean Footer */}
      <Footer siteSettings={siteSettings} />

      {/* Admin Panel Modal */}
      <AdminPanelModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        products={products}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        brands={brands}
        onAddBrand={handleAddBrand}
        onUpdateBrand={handleUpdateBrand}
        onDeleteBrand={handleDeleteBrand}
        siteSettings={siteSettings}
        onUpdateSiteSettings={handleUpdateSiteSettings}
        onResetToDefault={handleResetToDefault}
        onClearAll={handleClearAll}
        trashBin={trashBin}
        onRestoreTrashItem={handleRestoreTrashItem}
        onPermanentDeleteTrashItem={handlePermanentDeleteTrashItem}
        onEmptyTrashBin={handleEmptyTrashBin}
        onImportDatabase={handleImportDatabase}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={isDetailModalOpen}
        onClose={handleCloseDetailModal}
        cartQuantity={selectedProduct ? cart[selectedProduct.id] || 0 : 0}
        onAddToCart={(prod, qty) => {
          handleAddToCart(prod, qty);
          setIsDetailModalOpen(false);
        }}
      />

      {/* Slide-over Cart / Quotation Bag */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
      />

      {/* Toast Notification Float */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-stone-900 text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-xl border border-stone-700 flex items-center gap-2 animate-in slide-in-from-bottom-3">
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}

