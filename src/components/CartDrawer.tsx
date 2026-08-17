import React, { useState } from 'react';
import { 
  X, 
  Plus, 
  Minus, 
  MessageCircle,
  Copy,
  Check,
  Truck,
  Store,
  Recycle,
  Milk
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, qty: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [deliveryType, setDeliveryType] = useState<'domicilio' | 'retirada' | 'b2b'>('domicilio');
  const [clientName, setClientName] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [hasBottlesToReturn, setHasBottlesToReturn] = useState(false);
  const [bottlesReturnCount, setBottlesReturnCount] = useState(0);
  const [isCopied, setIsCopied] = useState(false);

  if (!isOpen) return null;

  // Subtotal
  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.product.price * item.quantity, 
    0
  );

  // Glass bottles count in cart
  const glassBottlesInCart = cartItems
    .filter(item => item.product.packaging === 'Garrafa de Vidro')
    .reduce((acc, item) => acc + item.quantity, 0);

  // Bottle return discount (R$ 2,00 per returned bottle)
  const returnDiscount = hasBottlesToReturn ? Math.min(bottlesReturnCount, glassBottlesInCart || 10) * 2.0 : 0;

  // Delivery fee
  const deliveryFee = deliveryType === 'retirada' ? 0 : subtotal > 60 ? 0 : 8.0;

  // Total
  const total = Math.max(0, subtotal + deliveryFee - returnDiscount);

  // WhatsApp formatted message
  const buildWhatsAppMessage = () => {
    let msg = `🥛 *PEDIDO - PURO CAMPO*\n\n`;
    if (clientName) msg += `Cliente: ${clientName}\n`;
    if (clientPhone) msg += `Telefone: ${clientPhone}\n`;
    msg += `Modalidade: ${
      deliveryType === 'domicilio' ? 'Entrega Refrigerada' :
      deliveryType === 'retirada' ? 'Retirada na Fazenda' : 'Atacado B2B'
    }\n`;
    if (clientAddress && deliveryType !== 'retirada') {
      msg += `Endereço: ${clientAddress}\n`;
    }
    msg += `\nITENS:\n`;

    cartItems.forEach((item) => {
      msg += `• ${item.quantity}x ${item.product.name} (${item.product.volume}) - R$ ${(item.product.price * item.quantity).toFixed(2)}\n`;
    });

    msg += `\nSubtotal: R$ ${subtotal.toFixed(2)}`;
    if (deliveryFee > 0) msg += `\nFrete: R$ ${deliveryFee.toFixed(2)}`;
    if (deliveryFee === 0 && deliveryType !== 'retirada') msg += `\nFrete: Grátis`;
    if (returnDiscount > 0) msg += `\nCrédito Vidros: -R$ ${returnDiscount.toFixed(2)}`;
    msg += `\nTOTAL: R$ ${total.toFixed(2)}\n\n`;
    msg += `Gostaria de confirmar a disponibilidade e data da entrega!`;

    return encodeURIComponent(msg);
  };

  const handleWhatsAppSend = () => {
    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.6 }
    });
    const url = `https://wa.me/5535998765432?text=${buildWhatsAppMessage()}`;
    window.open(url, '_blank');
  };

  const handleCopySummary = () => {
    const rawText = decodeURIComponent(buildWhatsAppMessage());
    navigator.clipboard.writeText(rawText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-stone-950/40 backdrop-blur-xs">
      
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white flex flex-col justify-between border-l border-stone-200/80">
          
          {/* Header */}
          <div className="px-6 py-5 border-b border-stone-100 flex items-center justify-between">
            <div>
              <h2 className="font-serif-display text-lg text-stone-900">
                Sua Cesta
              </h2>
              <p className="text-xs text-stone-400">
                {cartItems.length} {cartItems.length === 1 ? 'item' : 'itens'}
              </p>
            </div>

            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {cartItems.length === 0 ? (
              <div className="text-center py-20 space-y-3">
                <p className="text-sm text-stone-500">Sua cesta está vazia</p>
                <p className="text-xs text-stone-400 max-w-xs mx-auto">
                  Adicione leites da nossa vitrine para montar seu pedido.
                </p>
                <button
                  onClick={onClose}
                  className="mt-2 px-5 py-2 rounded-full bg-stone-900 text-white text-xs font-medium cursor-pointer hover:bg-stone-800 transition-colors"
                >
                  Ver Vitrine
                </button>
              </div>
            ) : (
              <>
                {/* Items */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-stone-400 pb-1 border-b border-stone-100">
                    <span>Itens</span>
                    <button
                      onClick={onClearCart}
                      className="hover:text-stone-700 transition-colors cursor-pointer"
                    >
                      Esvaziar
                    </button>
                  </div>

                  {cartItems.map((item) => (
                    <div 
                      key={item.product.id}
                      className="flex items-center justify-between gap-3 py-2 border-b border-stone-100"
                    >
                      <img 
                        src={item.product.imageUrl || 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80'} 
                        alt={item.product.name} 
                        className="w-10 h-10 rounded-lg object-cover bg-stone-100 shrink-0"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-medium text-stone-900 truncate">
                          {item.product.name}
                        </h4>
                        <div className="text-[11px] text-stone-400">
                          {item.product.volume} • R$ {item.product.price.toFixed(2).replace('.', ',')}
                        </div>
                      </div>

                      {/* Quantity */}
                      <div className="flex items-center border border-stone-200 rounded-full px-1.5 py-0.5">
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                          className="w-4 h-4 flex items-center justify-center text-stone-500 hover:text-stone-900 cursor-pointer"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="text-xs font-medium px-1.5 min-w-4 text-center text-stone-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                          className="w-4 h-4 flex items-center justify-center text-stone-500 hover:text-stone-900 cursor-pointer"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>

                      <div className="text-xs font-light text-stone-900 min-w-12 text-right">
                        R$ {(item.product.price * item.quantity).toFixed(2).replace('.', ',')}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Delivery options */}
                <div className="space-y-2 pt-2">
                  <label className="text-xs text-stone-500 font-medium block">
                    Modalidade de Entrega
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setDeliveryType('domicilio')}
                      className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                        deliveryType === 'domicilio'
                          ? 'bg-stone-900 border-stone-900 text-white'
                          : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5 mx-auto mb-1 opacity-80" />
                      <div className="text-[11px]">Domicílio</div>
                    </button>

                    <button
                      onClick={() => setDeliveryType('retirada')}
                      className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                        deliveryType === 'retirada'
                          ? 'bg-stone-900 border-stone-900 text-white'
                          : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                      }`}
                    >
                      <Store className="w-3.5 h-3.5 mx-auto mb-1 opacity-80" />
                      <div className="text-[11px]">Retirada</div>
                    </button>

                    <button
                      onClick={() => setDeliveryType('b2b')}
                      className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                        deliveryType === 'b2b'
                          ? 'bg-stone-900 border-stone-900 text-white'
                          : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                      }`}
                    >
                      <Milk className="w-3.5 h-3.5 mx-auto mb-1 opacity-80" />
                      <div className="text-[11px]">Atacado</div>
                    </button>
                  </div>
                </div>

                {/* Glass bottle recycle */}
                {glassBottlesInCart > 0 && (
                  <div className="p-3 bg-stone-50 rounded-xl space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-stone-800 font-medium">
                        <Recycle className="w-3.5 h-3.5 text-stone-500" />
                        <span>Devolução de Vidros</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={hasBottlesToReturn}
                        onChange={(e) => setHasBottlesToReturn(e.target.checked)}
                        className="rounded text-stone-900 w-3.5 h-3.5 cursor-pointer accent-stone-900"
                      />
                    </div>
                    <p className="text-[11px] text-stone-400">
                      R$ 2,00 de desconto por garrafa devolvida limpa.
                    </p>
                    {hasBottlesToReturn && (
                      <div className="flex items-center gap-2 pt-1">
                        <span className="text-stone-600 text-[11px]">Quantidade:</span>
                        <input
                          type="number"
                          min="1"
                          max="20"
                          value={bottlesReturnCount || 1}
                          onChange={(e) => setBottlesReturnCount(Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-12 px-2 py-0.5 bg-white border border-stone-200 rounded text-center text-xs"
                        />
                        <span className="text-stone-800 font-medium text-[11px]">= -R$ {((bottlesReturnCount || 1) * 2).toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Client info */}
                <div className="space-y-2 pt-1">
                  <span className="text-xs text-stone-500 font-medium block">
                    Informações de Contato (Opcional)
                  </span>
                  <input
                    type="text"
                    placeholder="Seu nome"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:border-stone-400"
                  />
                  {deliveryType !== 'retirada' && (
                    <input
                      type="text"
                      placeholder="Endereço de entrega"
                      value={clientAddress}
                      onChange={(e) => setClientAddress(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:border-stone-400"
                    />
                  )}
                </div>
              </>
            )}

          </div>

          {/* Footer */}
          {cartItems.length > 0 && (
            <div className="p-6 border-t border-stone-100 space-y-4">
              
              <div className="space-y-1 text-xs text-stone-500">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="text-stone-800 font-medium">R$ {subtotal.toFixed(2).replace('.', ',')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Frete:</span>
                  <span className="text-stone-800 font-medium">
                    {deliveryFee === 0 ? 'Grátis' : `R$ ${deliveryFee.toFixed(2).replace('.', ',')}`}
                  </span>
                </div>
                {returnDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Crédito vidros:</span>
                    <span>-R$ {returnDiscount.toFixed(2).replace('.', ',')}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-medium text-stone-900 pt-2 border-t border-stone-100">
                  <span>Total:</span>
                  <span className="text-base font-normal">R$ {total.toFixed(2).replace('.', ',')}</span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={handleWhatsAppSend}
                  className="w-full py-3 rounded-full bg-stone-900 hover:bg-stone-800 text-white font-medium text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enviar Pedido via WhatsApp</span>
                </button>

                <button
                  onClick={handleCopySummary}
                  className="w-full py-2 rounded-full border border-stone-200 hover:bg-stone-50 text-stone-600 text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-stone-900" /> : <Copy className="w-3.5 h-3.5 text-stone-400" />}
                  <span>{isCopied ? 'Copiado!' : 'Copiar Resumo'}</span>
                </button>
              </div>

            </div>
          )}

        </div>
      </div>

    </div>
  );
};

