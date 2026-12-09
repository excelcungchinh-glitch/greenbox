import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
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

const DELIVERY_WINDOWS = [
  { id: 'early', label: '06:00 – 07:30', note: 'Trước giờ đi làm' },
  { id: 'morning', label: '07:30 – 09:00', note: 'Giao sáng' },
  { id: 'lobby', label: 'Gửi lễ tân / Tủ mát', note: 'Không cần nghe máy' },
];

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

  const [phone, setPhone] = useState('0909 686 248');
  const [apartment, setApartment] = useState('Block R2 — Căn 1405');
  const [deliveryWindow, setDeliveryWindow] = useState('early');
  const [referralCode, setReferralCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'vietqr' | 'momo' | 'cod'>('vietqr');
  const [step, setStep] = useState<'form' | 'vietqr' | 'success'>('form');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<B2COrder | null>(null);
  const [unlockedMsg, setUnlockedMsg] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);

  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ?? SUBSCRIPTION_PLANS[0];
  const cluster = clusters.find((c) => c.id === selectedClusterId) ?? clusters[0];
  const selectedLeafy = selectedLeafyIds
    .map((id) => LEAFY_ITEMS_30.find((l) => l.id === id))
    .filter(Boolean);

  const addonsTotal = selectedAddonIds.reduce(
    (s, id) => s + (CART_ADDONS.find((a) => a.id === id)?.price ?? 0),
    0
  );
  const baseTotal = plan.priceTotal + addonsTotal;
  const cleanCode = referralCode.trim().toUpperCase();
  const discount = cleanCode === 'CUDANMOI' || cleanCode === 'GREENBOX' ? 20000 : 0;
  const finalTotal = Math.max(0, baseTotal - discount);

  useEffect(() => {
    if (!isCartOpen) {
      const t = setTimeout(() => {
        setStep('form');
        setConfirmedOrder(null);
        setUnlockedMsg(false);
        setCopiedBank(false);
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
      pushToast('Vui lòng nhập Số Zalo và Địa chỉ / Số căn hộ', 'warning');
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
      particleCount: justUnlockedCluster ? 130 : 75,
      spread: justUnlockedCluster ? 85 : 65,
      origin: { y: 0.65 },
      colors: ['#006543', '#4BA83B', '#FFCE49', '#E88A24'],
    });

    if (justUnlockedCluster) {
      pushToast(`Khu vực ${cluster.name} vừa đạt 8/8 hộ — Miễn phí giao hàng cho cả tuyến!`, 'success');
    } else {
      pushToast(`Chốt đơn ${order.id} thành công! Xác nhận đã gửi qua Zalo ${phone}.`, 'success');
    }

    setTimeout(() => setIsSubmitting(false), 500);
  };

  const copyBankTransfer = () => {
    const text = `STK: 190388668868 (Techcombank - GREENBOX VN) | So tien: ${finalTotal} | ND: GREENBOX ${cluster.id.toUpperCase()}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedBank(true);
    pushToast('Đã sao chép thông tin chuyển khoản VietQR', 'info');
    setTimeout(() => setCopiedBank(false), 2500);
  };

  const copyNeighborInvite = () => {
    const msg = `Mình vừa đặt hộp rau an toàn VietGAP GreenBox (tặng kèm hành ngò ớt) giao sáng ${cluster.deliveryDays} tại ${cluster.name}. Mọi người đặt chung nhập mã CUDANMOI giảm 20k nhé!`;
    navigator.clipboard?.writeText(msg).catch(() => {});
    pushToast('Đã copy tin nhắn rủ hàng xóm! Dán ngay vào nhóm Zalo cư dân.', 'success');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Giỏ hộp GreenBox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setCartOpen(false)}
          className="no-print fixed inset-0 z-50 bg-[#07291B]/60 backdrop-blur-sm flex justify-end"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#F5F0E6] h-full shadow-2xl flex flex-col overflow-hidden border-l border-[#006543]/15"
          >
            {/* Unified Botanical Header + 2-Step Indicator */}
            <div className="px-6 py-4 border-b border-[#006543]/12 bg-white/85 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-extrabold text-lg text-[#07291B]">
                    {step === 'form' && 'Chốt hộp trong 10 giây'}
                    {step === 'vietqr' && 'Thanh toán VietQR'}
                    {step === 'success' && 'Đặt hàng thành công'}
                  </h3>
                  <p className="text-xs text-[#594D35]">
                    {cluster.name} • {cluster.deliveryDays}
                  </p>
                </div>
                <button
                  onClick={() => setCartOpen(false)}
                  aria-label="Đóng"
                  className="w-9 h-9 rounded-full hover:bg-[#F5F0E6] flex items-center justify-center text-[#594D35] transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-3 flex gap-1.5">
                <div className="h-1 flex-1 rounded-full bg-[#006543]" />
                <div
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    step !== 'form' ? 'bg-[#006543]' : 'bg-[#006543]/20'
                  }`}
                />
              </div>
            </div>

            {/* Animated Body */}
            <div className="flex-1 overflow-y-auto p-6">
              <AnimatePresence mode="wait">
                {step === 'form' && (
                  <motion.div
                    key="form"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    {/* Plan Summary Card */}
                    <div className="p-4 rounded-2xl bg-white border border-[#006543]/12 space-y-2.5 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#07291B]">{plan.name}</span>
                        <span className="font-mono text-sm font-extrabold text-[#006543] tabular-nums">
                          {fmtVND(plan.priceTotal)}
                        </span>
                      </div>
                      <div className="text-xs text-[#594D35]">
                        3 rau ăn liền: <strong className="text-[#07291B]">{selectedLeafy.map((x) => x!.shortName).join(', ')}</strong>
                      </div>
                      <div className="text-xs font-bold text-[#006543] flex items-center gap-1.5">
                        <Gift className="w-3.5 h-3.5" /> Tặng kèm: Gói Hành lá + Ngò rí + Ớt (0đ)
                      </div>
                      {plan.id === 'trial_1w' && (
                        <button
                          type="button"
                          onClick={() => setPlan('family_month')}
                          className="w-full mt-1 py-2 px-3 rounded-xl bg-[#E88A24]/12 hover:bg-[#E88A24]/20 text-[#72371E] text-xs font-bold transition text-left flex items-center justify-between"
                        >
                          <span>Nâng lên Hộp Gia đình trẻ (Tháng) tiết kiệm 36k?</span>
                          <span className="text-[#E88A24]">Đổi →</span>
                        </button>
                      )}
                    </div>

                    {/* 1-Tap Add-ons */}
                    <div className="space-y-2">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#72371E]">
                        Mua kèm tiện lợi (0đ phí giao thêm)
                      </div>
                      {CART_ADDONS.map((addon) => {
                        const added = selectedAddonIds.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => toggleAddon(addon.id)}
                            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-bold transition ${
                              added
                                ? 'border-[#006543] bg-[#E2EFDC] text-[#006543]'
                                : 'border-[#006543]/12 bg-white hover:border-[#006543]/35 text-[#07291B]'
                            }`}
                          >
                            <span>{addon.name}</span>
                            <span className="inline-flex items-center gap-1.5 font-mono">
                              +{fmtVND(addon.price)}
                              {added ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* 1-Tap Delivery Window Pills (Creative Director #9) */}
                    <div className="space-y-2">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#72371E] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#006543]" /> Khung giờ nhận rau sáng
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {DELIVERY_WINDOWS.map((w) => {
                          const active = deliveryWindow === w.id;
                          return (
                            <button
                              key={w.id}
                              type="button"
                              onClick={() => setDeliveryWindow(w.id)}
                              className={`p-2.5 rounded-xl border text-left transition ${
                                active
                                  ? 'border-[#006543] bg-[#006543] text-white shadow-xs'
                                  : 'border-[#006543]/12 bg-white text-[#07291B] hover:border-[#006543]/35'
                              }`}
                            >
                              <div className="font-bold text-[11px] leading-tight">{w.label}</div>
                              <div className={`text-[10px] mt-0.5 ${active ? 'text-[#DEEEB5]' : 'text-[#594D35]'}`}>
                                {w.note}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2-Field Form + 1-Tap Coupon Chip */}
                    <div className="space-y-2.5 text-xs">
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#006543] absolute left-3.5 top-3" />
                        <input
                          type="tel"
                          placeholder="Số Zalo nhận thông báo"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border border-[#006543]/15 focus:border-[#006543] outline-none font-medium text-[#07291B]"
                        />
                      </div>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-[#006543] absolute left-3.5 top-3" />
                        <input
                          type="text"
                          placeholder={`Địa chỉ / Số căn hộ (${cluster.name})`}
                          value={apartment}
                          onChange={(e) => setApartment(e.target.value)}
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border border-[#006543]/15 focus:border-[#006543] outline-none font-medium text-[#07291B]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <div className="relative">
                          <Tag className="w-4 h-4 text-[#E88A24] absolute left-3.5 top-3" />
                          <input
                            type="text"
                            placeholder="Nhập mã ưu đãi"
                            value={referralCode}
                            onChange={(e) => setReferralCode(e.target.value)}
                            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border border-[#006543]/15 focus:border-[#006543] outline-none font-mono uppercase text-[#07291B]"
                          />
                        </div>
                        {discount === 0 ? (
                          <button
                            type="button"
                            onClick={() => setReferralCode('CUDANMOI')}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFCE49]/35 hover:bg-[#FFCE49]/60 text-[#72371E] text-[11px] font-extrabold transition"
                          >
                            <Sparkles className="w-3 h-3" /> Bấm áp mã CUDANMOI (-20.000đ)
                          </button>
                        ) : (
                          <div className="text-[11px] font-bold text-[#006543]">
                            ✓ Đã áp dụng mã {cleanCode}: Giảm ngay 20.000đ
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Payment Selector */}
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
                              ? 'border-[#006543] bg-[#E2EFDC] text-[#006543]'
                              : 'border-[#006543]/12 bg-white text-[#594D35]'
                          }`}
                        >
                          <CreditCard className="w-3.5 h-3.5" /> {pm.label}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {step === 'vietqr' && (
                  <motion.div
                    key="vietqr"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    className="text-center space-y-4 py-2"
                  >
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2EFDC] text-[#006543] text-xs font-bold">
                      <ShieldCheck className="w-4 h-4" /> Quét VietQR tự động xác nhận
                    </div>
                    <div className="mx-auto w-60 p-5 rounded-3xl bg-white border border-[#006543]/20 shadow-gb flex flex-col items-center">
                      <QRCodeSVG
                        value={`VIETQR|GREENBOX|AMOUNT:${finalTotal}|CLUSTER:${cluster.id}`}
                        size={172}
                        fgColor="#006543"
                        level="M"
                      />
                      <div className="mt-3 font-mono font-extrabold text-xl text-[#006543] tabular-nums">
                        {fmtVND(finalTotal)}
                      </div>
                      <div className="text-[11px] text-[#594D35] mt-1">
                        Techcombank • <strong className="font-mono text-[#07291B]">1903 8866 8868</strong>
                      </div>
                      <button
                        type="button"
                        onClick={copyBankTransfer}
                        className="mt-3 px-3.5 py-1.5 rounded-full bg-[#F5F0E6] hover:bg-[#E2EFDC] text-[#006543] text-[11px] font-bold inline-flex items-center gap-1.5 transition"
                      >
                        {copiedBank ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedBank ? 'Đã copy STK ✓' : 'Copy STK & Nội dung'}</span>
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 'success' && confirmedOrder && (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center space-y-4 py-3"
                  >
                    <div className="w-16 h-16 rounded-full bg-[#E2EFDC] text-[#006543] mx-auto flex items-center justify-center">
                      <CheckCircle2 className="w-9 h-9" />
                    </div>
                    <div>
                      <div className="font-mono text-xs font-extrabold text-[#006543]">{confirmedOrder.id}</div>
                      <h4 className="font-display font-extrabold text-xl text-[#07291B] mt-0.5">
                        Đã chốt hộp rau của bạn!
                      </h4>
                      <p className="text-xs text-[#594D35] mt-1">
                        Giao sáng {cluster.deliveryDays} tại {confirmedOrder.apartment}
                      </p>
                    </div>

                    {unlockedMsg && (
                      <div className="p-3 rounded-2xl bg-[#FFCE49]/30 border border-[#E88A24]/30 text-xs text-[#72371E] font-bold flex items-center justify-center gap-1.5">
                        <Sparkles className="w-4 h-4 shrink-0 text-[#E88A24]" />
                        Tuyến {cluster.name} vừa đạt 8/8 hộ — Freeship cả tuyến!
                      </div>
                    )}

                    <div className="p-4 rounded-2xl bg-white border border-[#006543]/15 text-left space-y-3">
                      <div className="text-xs font-bold text-[#07291B]">
                        Rủ hàng xóm đặt chung — Nhận 20k & Freeship
                      </div>
                      <p className="text-[11px] text-[#594D35] italic leading-relaxed">
                        “Mình vừa đặt hộp rau an toàn VietGAP GreenBox giao sáng {cluster.deliveryDays} tại {cluster.name}, mọi người đặt chung nhập mã CUDANMOI giảm 20k nhé!”
                      </p>
                      <button
                        type="button"
                        onClick={copyNeighborInvite}
                        className="w-full py-2.5 rounded-full bg-[#006543] hover:bg-[#07291B] text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copy gửi vào nhóm Zalo
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Unified Botanical Footer CTA */}
            <div className="p-5 border-t border-[#006543]/12 bg-white space-y-2.5">
              {step === 'form' && (
                <>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-[#594D35]">Tổng thanh toán</span>
                    <div className="flex items-baseline gap-2">
                      {discount > 0 && (
                        <span className="font-mono text-xs text-slate-400 line-through">
                          {fmtVND(baseTotal)}
                        </span>
                      )}
                      <span className="font-display font-extrabold text-2xl text-[#006543] tabular-nums">
                        {fmtVND(finalTotal)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={validateAndProceed}
                    className="w-full py-3.5 rounded-full bg-[#006543] hover:bg-[#07291B] text-white font-bold text-sm shadow-gb transition flex items-center justify-center gap-2"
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
                    className="px-4 py-3.5 rounded-full border border-[#006543]/20 text-xs font-bold text-[#594D35]"
                  >
                    Quay lại
                  </button>
                  <button
                    onClick={finalizeOrder}
                    disabled={isSubmitting}
                    className="flex-1 py-3.5 rounded-full bg-[#006543] hover:bg-[#07291B] text-white font-bold text-sm shadow-gb"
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
                  className="w-full py-3.5 rounded-full bg-[#006543] hover:bg-[#07291B] text-white font-bold text-sm transition flex items-center justify-center gap-2"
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
