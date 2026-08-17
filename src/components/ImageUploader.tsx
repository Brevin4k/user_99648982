import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, Link as LinkIcon, Trash2, Check, Sparkles, RefreshCw } from 'lucide-react';

interface ImageUploaderProps {
  id?: string;
  value: string;
  onChange: (urlOrBase64: string) => void;
  label?: string;
  helperText?: string;
}

// Preset photo options if the user wants quick milk packaging photos
const PRESET_MILK_PHOTOS = [
  {
    name: 'Integral Tradicional',
    url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Garrafa Fresca',
    url: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Orgânico da Fazenda',
    url: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Zero Lactose & Leve',
    url: 'https://images.unsplash.com/photo-1527153857715-3908f2ae5e81?auto=format&fit=crop&w=800&q=80',
  },
];

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  id = 'product-image-uploader',
  value,
  onChange,
  label = 'Foto do Produto',
  helperText = 'Envie uma foto do seu computador ou celular (PNG, JPG, WebP) ou cole o link.',
}) => {
  const [tab, setTab] = useState<'upload' | 'url' | 'presets'>('upload');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compress and resize image to fit nicely in localStorage (max 700px width/height, WebP/JPEG)
  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Por favor selecione um arquivo de imagem válido (PNG, JPG, WebP, etc).');
      return;
    }

    setErrorMsg(null);
    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 720;
          const MAX_HEIGHT = 720;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height = Math.round((height * MAX_WIDTH) / width);
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width = Math.round((width * MAX_HEIGHT) / height);
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // Convert to webp with fallback to jpeg for light payload
            let dataUrl = canvas.toDataURL('image/webp', 0.85);
            if (!dataUrl.startsWith('data:image/webp')) {
              dataUrl = canvas.toDataURL('image/jpeg', 0.85);
            }
            onChange(dataUrl);
          } else {
            onChange(readerEvent.target?.result as string);
          }
        } catch (e) {
          onChange(readerEvent.target?.result as string);
        } finally {
          setIsProcessing(false);
        }
      };
      img.onerror = () => {
        setIsProcessing(false);
        setErrorMsg('Erro ao processar imagem. Tente outro arquivo.');
      };
      img.src = readerEvent.target?.result as string;
    };
    reader.onerror = () => {
      setIsProcessing(false);
      setErrorMsg('Erro ao ler arquivo.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleRemoveImage = () => {
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      {/* Label and Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
        <label htmlFor={id} className="block font-bold text-stone-800 text-xs">
          {label}
        </label>
        <div className="flex items-center gap-1 bg-stone-100 p-0.5 rounded-lg text-[11px] self-start sm:self-auto font-medium">
          <button
            type="button"
            onClick={() => setTab('upload')}
            className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
              tab === 'upload'
                ? 'bg-white text-stone-900 shadow-2xs font-bold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <UploadCloud className="w-3 h-3" />
            <span>Upload de Arquivo</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('url')}
            className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
              tab === 'url'
                ? 'bg-white text-stone-900 shadow-2xs font-bold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <LinkIcon className="w-3 h-3" />
            <span>Link / URL</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('presets')}
            className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
              tab === 'presets'
                ? 'bg-white text-stone-900 shadow-2xs font-bold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>Modelos Prontos</span>
          </button>
        </div>
      </div>

      {/* Main Upload / URL / Presets Input Area */}
      {tab === 'upload' && (
        <div>
          <input
            id={id}
            ref={fileInputRef}
            type="file"
            accept="image/png, image/jpeg, image/jpg, image/webp, image/gif"
            onChange={handleFileChange}
            className="hidden"
          />

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`relative rounded-2xl border-2 border-dashed p-4 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-emerald-600 bg-emerald-50/80 scale-[0.99]'
                : value
                ? 'border-stone-300 bg-stone-50/60 hover:bg-stone-100/80'
                : 'border-stone-300 bg-stone-50/80 hover:border-stone-400 hover:bg-stone-100/80'
            }`}
          >
            {isProcessing ? (
              <div className="py-4 flex flex-col items-center justify-center gap-2 text-stone-600">
                <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
                <span className="text-xs font-semibold">Otimizando e carregando foto...</span>
              </div>
            ) : value ? (
              <div className="flex items-center gap-4 text-left">
                <img
                  src={value}
                  alt="Prévia da foto"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-stone-200 shadow-xs bg-white shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-xs">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>Foto carregada com sucesso</span>
                  </div>
                  <p className="text-[11px] text-stone-500 truncate mt-0.5">
                    {value.startsWith('data:') ? 'Imagem salva localmente (Upload)' : value}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] text-stone-700 bg-stone-200/80 hover:bg-stone-300 px-2 py-0.5 rounded-md font-semibold">
                      Trocar foto
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveImage();
                      }}
                      className="text-[10px] text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-2 py-0.5 rounded-md font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remover</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-3 flex flex-col items-center justify-center gap-1.5">
                <div className="w-10 h-10 rounded-2xl bg-white text-stone-700 shadow-2xs border border-stone-200 flex items-center justify-center">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-stone-800">
                  Clique para selecionar uma foto ou arraste o arquivo aqui
                </div>
                <p className="text-[11px] text-stone-500">
                  Suporta JPG, PNG, WebP do seu computador ou celular
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'url' && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <input
              type="url"
              placeholder="https://exemplo.com/imagem-do-leite.jpg"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="flex-1 px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-stone-900 focus:bg-white focus:outline-none text-stone-900 font-medium"
            />
            {value && (
              <button
                type="button"
                onClick={handleRemoveImage}
                className="p-2 text-stone-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 border border-stone-200 cursor-pointer"
                title="Limpar URL"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {value && (
            <div className="flex items-center gap-3 p-2 bg-stone-50 rounded-xl border border-stone-200">
              <img
                src={value}
                alt="Prévia"
                onError={() => setErrorMsg('Não foi possível carregar a imagem deste link. Verifique a URL.')}
                className="w-10 h-10 rounded-lg object-cover border border-stone-200 bg-white shrink-0"
              />
              <span className="text-[11px] text-stone-600 truncate flex-1">Prévia do link carregado</span>
            </div>
          )}
        </div>
      )}

      {tab === 'presets' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {PRESET_MILK_PHOTOS.map((preset, idx) => {
            const isSelected = value === preset.url;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onChange(preset.url)}
                className={`p-2 rounded-xl border text-left flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-stone-900 bg-stone-900 text-white shadow-xs'
                    : 'border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-800'
                }`}
              >
                <img
                  src={preset.url}
                  alt={preset.name}
                  className="w-full h-14 rounded-lg object-cover bg-white"
                />
                <span className="text-[10px] font-bold text-center truncate w-full">
                  {preset.name}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {errorMsg && (
        <p className="text-[11px] text-rose-600 font-medium">
          {errorMsg}
        </p>
      )}

      <p className="text-[10px] text-stone-400">
        {helperText}
      </p>
    </div>
  );
};
