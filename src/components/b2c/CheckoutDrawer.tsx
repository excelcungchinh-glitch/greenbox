import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Gift,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { LEAFY_ITEMS_30, SUBSCRIPTION_PLANS } from '../../data/greenboxData';
import { CART_ADDONS, useGreenboxStore } from '../../store/useGreenboxStore';
import type { B2COrder } from '../../types/greenbox';

function fmtVND(n: number) {
  return n.toLocaleString('vi-VN') + 'đ';
}

export function CheckoutDrawer() {
  const isCartOpen = useGreenboxStore((s) => s.isCartOpen);
  const setCartOpen = useGreenboxStore((s) => s.setCartOpen);
  const selectedPlanId = useGreenboxStore((s) => s.selectedPlanId);
  const setPlan = useGreenboxStore((s) => s.setPlan);
  const selectedClusterId = useGreenboxStore((s) => s.selectedClusterId);
  const selectedLeafyIds = useGreenboxStore((s) => s.selectedLeafyIds);
  const selectedAddonIds = useGreenboxStore((s) => s.selectedAddonIds);
  const toggleAddon = useGreenboxStore((s) => s.toggleAddon);
  const clusters = useGreenboxStore((s) => s.clusters);
  const placeOrder = useGreenboxStore((s) => s.placeOrder);
  const pushToast = useGreenboxStore((s) => s.pushToast);

  // CEO #9: Ultra-fast 10-second Checkout — ONLY 2 fields (Zalo Phone + Apartment)!
  const [phone, setPhone] = useState('0909 686 248');
  const [apartment, setApartment] = useState('Block R2 — Căn 1405');
  const [referralCode, setReferralCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'vietqr' | 'momo' | 'cod'>('vietqr');
  const [step, setStep] = useState<'form' | 'vietqr' | 'success'>('form');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<B2COrder | null>(null);
  const [unlockedMsg, setUnlockedMsg] = useState(false);

  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ?? SUBSCRIPTION_PLANS[0];
  const cluster = clusters.find((c) => c.id === selectedClusterId) ?? clusters[0];
  const selectedLeafy = selectedLeafyIds
    .map((id) => LEAFY_ITEMS_30.find((l) => l.id === id))
    .filter(Boolean);

  const addonsTotal = selectedAddonIds.reduce(
    (s, id) => s + (CART_ADDONS.find((a) => a.id === id)?.price ?? 0),
    0
  );
  const cleanCode = referralCode.trim().toUpperCase();
  const discount = cleanCode === 'CUDANMOI' || cleanCode === 'GREENBOX' ? 20000 : 0;
  const finalTotal = Math.max(0, plan.priceTotal + addonsTotal - discount);

  useEffect(() => {
    if (!isCartOpen) {
      const t = setTimeout(() => {
        setStep('form');
        setConfirmedOrder(null);
        setUnlockedMsg(false);
      }, 250);
      return () => clearTimeout(t);
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isCartOpen, setCartOpen]);

  const validateAndProceed = () => {
    if (selectedLeafyIds.length !== 3) {
      pushToast('Vui lòng chọn đủ 3 loại rau xanh ăn liền', 'warning');
      return;
    }
    if (!phone.trim() || !apartment.trim()) {
      pushToast('Vui lòng nhập Số Zalo và Số căn hộ nhận hàng', 'warning');
      return;
    }
    if (paymentMethod === 'vietqr' && step === 'form') {
      setStep('vietqr');
      return;
    }
    finalizeOrder();
  };

  const finalizeOrder = () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const { order, justUnlockedCluster } = placeOrder({
      phone,
      apartment,
      paymentMethod,
      referralCode,
    });

    setConfirmedOrder(order);
    setUnlockedMsg(justUnlockedCluster);
    setStep('success');

    confetti({
      particleCount: justUnlockedCluster ? 130 : 70,
      spread: justUnlockedCluster ? 85 : 65,
      origin: { y: 0.65 },
      colors: ['#0F7C39', '#16A34A', '#84CC16', '#EA580C'],
    });

    if (justUnlockedCluster) {
      pushToast(`Cụm ${cluster.name} vừa đạt 8/8 hộ — Miễn phí giao tận sảnh cho cả tòa nhà!`, 'success');
    } else {
      pushToast(`Đã chốt đơn ${order.id}! Xác nhận đã gửi về Zalo ${phone}.`, 'success');
    }

    setTimeout(() => setIsSubmitting(false), 500);
  };

  // CEO #10: Ready-to-paste Group-Buy Zalo Share message
  const copyNeighborInvite = () => {
    const msg = `Mình vừa đặt hộp rau an toàn 3kg Đắk Lắk – Củ Chi (tặng kèm hành ngò ớt) giao sáng ${cluster.deliveryDays} tại ${cluster.name}. Mọi người đặt chung nhập mã CUDANMOI giảm 20k và Freeship cả tòa nhé!`;
    navigator.clipboard?.writeText(msg).catch(() => {});
    pushToast('Đã copy tin nhắn rủ hàng xóm! Dán ngay vào nhóm Zalo cư dân tòa nhà.', 'success');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Giỏ hộp GREENBOX"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setCartOpen(false)}
          className="no-print fixed inset-0 z-50 bg-[#0B2416]/55 backdrop-blur-sm flex justify-end"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-[#F6FAF7]">
              <div>
                <h3 className="font-display font-extrabold text-lg text-[#0B2416]">
                  {step === 'form' && 'Chốt hộp trong 10 giây'}
                  {step === 'vietqr' && 'Thanh toán VietQR'}
                  {step === 'success' && 'Chốt đơn thành công'}
                </h3>
                <p className="text-xs text-slate-500">
                  {cluster.name} • {cluster.deliveryDays}
                </p>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                aria-label="Đóng"
                className="w-9 h-9 rounded-full hover:bg-white flex items-center justify-center text-slate-500 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {step === 'form' && (
                <>
                  {/* Current Plan + Soft Upsell if on Trial (CEO #1) */}
                  <div className="p-4 rounded-2xl bg-[#F6FAF7] border border-slate-200/80 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#0B2416]">{plan.name}</span>
                      <span className="font-mono text-sm font-bold text-[#0F7C39]">{fmtVND(plan.priceTotal)}</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      3 rau ăn liền: {selectedLeafy.map((x) => x!.shortName).join(', ')}
                    </div>
                    <div className="text-xs font-bold text-[#0F7C39] flex items-center gap-1.5">
                      <Gift className="w-3.5 h-3.5" /> Tặng kèm: Hành lá + Ngò rí + Ớt (0đ)
                    </div>
                    {plan.id === 'trial_1w' && (
                      <button
                        type="button"
                        onClick={() => setPlan('family_month')}
                        className="w-full mt-1 py-2 px-3 rounded-xl bg-orange-50 hover:bg-orange-100 text-[#EA580C] text-xs font-bold transition text-left flex items-center justify-between"
                      >
                        <span>Nâng lên Hộp Gia đình trẻ (Tháng) tiết kiệm 36.000đ?</span>
                        <span>Đổi →</span>
                      </button>
                    )}
                  </div>

                  {/* CEO #5: 1-Tap Add-ons (0đ extra ship!) */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Mua kèm tiện lợi (0đ phí ship thêm)
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {CART_ADDONS.map((addon) => {
                        const added = selectedAddonIds.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => toggleAddon(addon.id)}
                            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition ${
                              added
                                ? 'border-[#0F7C39] bg-[#EAF6EE] text-[#0F7C39]'
                                : 'border-slate-200 hover:border-slate-300 text-[#0B2416]'
                            }`}
                          >
                            <span>{addon.name}</span>
                            <span className="inline-flex items-center gap-1.5 font-mono font-bold">
                              +{fmtVND(addon.price)}
                              {added ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* CEO #9: 2-Field 10-Second Form (Zalo Phone + Apartment) */}
                  <div className="space-y-3 text-xs">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Thông tin giao tận sảnh (chỉ 2 ô)
                    </div>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#0F7C39] absolute left-3.5 top-3" />
                      <input
                        type="tel"
                        placeholder="Số Zalo nhận thông báo giao hàng"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#0F7C39] outline-none font-medium text-[#0B2416]"
                      />
                    </div>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#0F7C39] absolute left-3.5 top-3" />
                      <input
                        type="text"
                        placeholder={`Số căn hộ tại ${cluster.name}`}
                        value={apartment}
                        onChange={(e) => setApartment(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#0F7C39] outline-none font-medium text-[#0B2416]"
                      />
                    </div>
                    <div className="relative">
                      <Tag className="w-4 h-4 text-[#EA580C] absolute left-3.5 top-3" />
                      <input
                        type="text"
                        placeholder="Mã giảm giá (Nhập CUDANMOI giảm 20k)"
                        value={referralCode}
                        onChange={(e) => setReferralCode(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#0F7C39] outline-none font-mono uppercase text-[#0B2416]"
                      />
                    </div>
                  </div>

                  {/* Payment */}
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {[
                      { id: 'vietqr', label: 'VietQR' },
                      { id: 'momo', label: 'MoMo' },
                      { id: 'cod', label: 'Tiền mặt' },
                    ].map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id as 'vietqr' | 'momo' | 'cod')}
                        className={`py-2.5 rounded-xl border font-bold transition flex items-center justify-center gap-1 ${
                          paymentMethod === pm.id
                            ? 'border-[#0F7C39] bg-[#EAF6EE] text-[#0F7C39]'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        <CreditCard className="w-3.5 h-3.5" /> {pm.label}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {step === 'vietqr' && (
                <div className="text-center space-y-4 py-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF6EE] text-[#0F7C39] text-xs font-bold">
                    <ShieldCheck className="w-4 h-4" /> Quét VietQR tự động xác nhận
                  </div>
                  <div className="mx-auto w-56 p-4 rounded-3xl bg-[#F6FAF7] border-2 border-[#0F7C39]/30 flex flex-col items-center">
                    <div className="bg-white p-3 rounded-2xl shadow-xs">
                      <QRCodeSVG
                        value={`VIETQR|GREENBOX|AMOUNT:${finalTotal}|CLUSTER:${cluster.id}`}
                        size={170}
                        fgColor="#0B2416"
                        level="M"
                      />
                    </div>
                    <div className="mt-3 font-mono font-extrabold text-xl text-[#0F7C39] tabular-nums">
                      {fmtVND(finalTotal)}
                    </div>
                  </div>
                </div>
              )}

              {step === 'success' && confirmedOrder && (
                <div className="text-center space-y-4 py-3">
                  <div className="w-14 h-14 rounded-full bg-[#EAF6EE] text-[#0F7C39] mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="font-mono text-xs font-bold text-[#0F7C39]">{confirmedOrder.id}</div>
                    <h4 className="font-display font-extrabold text-xl text-[#0B2416] mt-0.5">
                      Đã chốt hộp rau của bạn!
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Giao sáng {cluster.deliveryDays} ({cluster.deliveryWindow}) tại {confirmedOrder.apartment}
                    </p>
                  </div>

                  {unlockedMsg && (
                    <div className="p-3 rounded-2xl bg-orange-50 border border-orange-200 text-xs text-[#EA580C] font-bold flex items-center justify-center gap-1.5">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      Cụm {cluster.name} đã đạt 8/8 hộ — Freeship cả tòa!
                    </div>
                  )}

                  {/* CEO #10: Group-Buy Zalo Share Card */}
                  <div className="p-4 rounded-2xl bg-[#EAF6EE] border border-[#0F7C39]/20 text-left space-y-3">
                    <div className="text-xs font-bold text-[#0B2416]">
                      Rủ hàng xóm cùng tòa nhận 20k & Freeship
                    </div>
                    <p className="text-[11px] text-slate-600 italic leading-relaxed">
                      “Mình vừa đặt hộp rau an toàn 3kg Đắk Lắk – Củ Chi giao sáng {cluster.deliveryDays} tại {cluster.name}, mọi người đặt chung nhập mã CUDANMOI giảm 20k nhé!”
                    </p>
                    <button
                      type="button"
                      onClick={copyNeighborInvite}
                      className="w-full py-2.5 rounded-full bg-[#0F7C39] hover:bg-[#16A34A] text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy gửi vào nhóm Zalo cư dân
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-slate-100 bg-white space-y-2.5">
              {step === 'form' && (
                <>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-slate-500">Tổng thanh toán</span>
                    <span className="font-display font-extrabold text-2xl text-[#0F7C39] tabular-nums">
                      {fmtVND(finalTotal)}
                    </span>
                  </div>
                  <button
                    onClick={validateAndProceed}
                    className="w-full py-3.5 rounded-full bg-[#0F7C39] hover:bg-[#16A34A] text-white font-bold text-sm shadow-brand transition flex items-center justify-center gap-2"
                  >
                    <span>{paymentMethod === 'vietqr' ? 'Tiếp tục VietQR' : 'Xác nhận đặt hộp'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}

              {step === 'vietqr' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => setStep('form')}
                    className="px-4 py-3.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600"
                  >
                    Quay lại
                  </button>
                  <button
                    onClick={finalizeOrder}
                    disabled={isSubmitting}
                    className="flex-1 py-3.5 rounded-full bg-[#0F7C39] hover:bg-[#16A34A] text-white font-bold text-sm shadow-brand"
                  >
                    ✓ Xác nhận đã chuyển khoản
                  </button>
                </div>
              )}

              {step === 'success' && (
                <button
                  onClick={() => {
                    setCartOpen(false);
                    setTimeout(() => {
                      document.getElementById('tracking')?.scrollIntoView({ behavior: 'smooth' });
                    }, 180);
                  }}
                  className="w-full py-3.5 rounded-full bg-[#006543] hover:bg-[#0A3D28] text-white font-bold text-sm transition flex items-center justify-center gap-2"
                >
                  <span>Theo dõi hành trình đơn hàng</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
