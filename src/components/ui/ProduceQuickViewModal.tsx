import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChefHat, Clock, MapPin, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { ProduceItem } from '../../types/greenbox';

interface Props {
  item: ProduceItem | null;
  isSelected?: boolean;
  onClose: () => void;
  onSelectLeafy?: (id: string) => void;
}

export function ProduceQuickViewModal({ item, isSelected, onClose, onSelectLeafy }: Props) {
  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Chi tiết ${item.name}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="no-print fixed inset-0 z-50 bg-[#0B2416]/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-emerald-950/10 max-h-[90vh] overflow-y-auto"
          >
            <div className="relative aspect-[16/10] bg-emerald-50 overflow-hidden">
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={onClose}
                aria-label="Đóng"
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#0B2416] flex items-center justify-center shadow-md transition"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3.5 left-3.5 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-[#0B2416]/85 backdrop-blur text-white text-xs font-semibold">
                  {item.region === 'daklak' ? '70% Củ quả Đắk Lắk' : '30% Rau ăn lá Củ Chi'}
                </span>
                <span className="px-3 py-1 rounded-full bg-white/95 text-[#0F7C39] font-mono text-xs font-bold">
                  {item.weightLabel}
                </span>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h3 className="font-display text-2xl font-bold text-[#0B2416]">{item.name}</h3>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0F7C39]" />
                  {item.origin} • {item.harvestNote}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#EAF6EE] border border-[#0F7C39]/15">
                  <div className="flex items-center gap-1.5 font-bold text-[#0F7C39] mb-1">
                    <ShieldCheck className="w-4 h-4" /> Kết quả Test nhanh lô {item.lotCode}
                  </div>
                  <div className="text-[#0B2416] font-medium">{item.nitrateResult}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-orange-50 border border-orange-200/70">
                  <div className="flex items-center gap-1.5 font-bold text-[#EA580C] mb-1">
                    <Clock className="w-4 h-4" /> Bảo quản ngăn mát
                  </div>
                  <div className="text-[#0B2416] font-medium">{item.shelfLife}</div>
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-slate-600 pt-1">
                <div className="flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#0F7C39] shrink-0 mt-0.5" />
                  <div><strong className="text-[#0B2416]">Dinh dưỡng:</strong> {item.nutritionTip}</div>
                </div>
                <div className="flex items-start gap-2.5">
                  <ChefHat className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                  <div><strong className="text-[#0B2416]">Gợi ý chế biến:</strong> {item.cookingIdea}</div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-full text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
                >
                  Đóng
                </button>
                {item.region === 'cuchi' && onSelectLeafy && (
                  <button
                    onClick={() => {
                      onSelectLeafy(item.id);
                      onClose();
                    }}
                    className={`px-5 py-2.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#EAF6EE] text-[#0F7C39] border border-[#0F7C39]/30'
                        : 'bg-[#0F7C39] hover:bg-[#16A34A] text-white shadow-brand'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Đang có trong hộp (Bấm để bỏ)
                      </>
                    ) : (
                      '+ Chọn vào hộp 3kg'
                    )}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
