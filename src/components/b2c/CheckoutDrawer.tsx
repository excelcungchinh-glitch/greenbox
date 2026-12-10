import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Gift,
  Mail,
  MapPin,
  Phone,
  Plus,
  QrCode,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
  User,
  X,
} from 'lucide-react';
import {
  BASE_ITEMS_70,
  FREESHIP_THRESHOLD,
  HCM_DISTRICTS,
  LEAFY_ITEMS_30,
  SUBSCRIPTION_PLANS,
} from '../../data/greenboxData';
import { CART_ADDONS, useGreenboxStore } from '../../store/useGreenboxStore';
import { OrderEmailPreviewModal } from '../ui/OrderEmailPreviewModal';
import { sendOrderConfirmationEmail } from '../../utils/sendOrderEmail';
import type { B2COrder } from '../../types/greenbox';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function fmtVND(n: number) {
  return n.toLocaleString('vi-VN') + 'đ';
}

const DELIVERY_WINDOWS = [
  { id: '06:00 – 07:30', label: '06:00 – 07:30', note: 'Trước giờ đi làm' },
  { id: '07:30 – 09:00', label: '07:30 – 09:00', note: 'Giao buổi sáng' },
  { id: 'Gửi lễ tân / Bảo vệ', label: 'Gửi lễ tân', note: 'Không cần nghe máy' },
];

export function CheckoutDrawer() {
  const isCartOpen = useGreenboxStore((s) => s.isCartOpen);
  const setCartOpen = useGreenboxStore((s) => s.setCartOpen);
  const setActiveTab = useGreenboxStore((s) => s.setActiveTab);
  const userEmail = useGreenboxStore((s) => s.userEmail);
  const selectedPlanId = useGreenboxStore((s) => s.selectedPlanId);
  const selectedDistrictId = useGreenboxStore((s) => s.selectedDistrictId);
  const setDistrict = useGreenboxStore((s) => s.setDistrict);
  const selectedWard = useGreenboxStore((s) => s.selectedWard);
  const setWard = useGreenboxStore((s) => s.setWard);
  const selectedLeafyIds = useGreenboxStore((s) => s.selectedLeafyIds);
  const swappedBaseMap = useGreenboxStore((s) => s.swappedBaseMap);
  const selectedAddonIds = useGreenboxStore((s) => s.selectedAddonIds);
  const toggleAddon = useGreenboxStore((s) => s.toggleAddon);
  const placeOrder = useGreenboxStore((s) => s.placeOrder);
  const pushToast = useGreenboxStore((s) => s.pushToast);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState(userEmail ?? '');
  const [phone, setPhone] = useState('0909 686 248');
  const [streetAddress, setStreetAddress] = useState('Số 159 Xa Lộ Hà Nội');
  const [deliveryWindow, setDeliveryWindow] = useState(DELIVERY_WINDOWS[0].id);
  const [referralCode, setReferralCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'vietqr'>('cod');
  const [step, setStep] = useState<'form' | 'vietqr' | 'success'>('form');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<B2COrder | null>(null);
  const [emailPreviewOrder, setEmailPreviewOrder] = useState<B2COrder | null>(null);
  const [copiedBank, setCopiedBank] = useState(false);

  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ?? SUBSCRIPTION_PLANS[0];
  const districtObj = HCM_DISTRICTS.find((d) => d.id === selectedDistrictId) ?? HCM_DISTRICTS[0];
  const currentWard = districtObj.wards.includes(selectedWard)
    ? selectedWard
    : districtObj.wards[0];

  const selectedLeafy = selectedLeafyIds
    .map((id) => LEAFY_ITEMS_30.find((l) => l.id === id))
    .filter(Boolean);

  const addonsTotal = selectedAddonIds.reduce(
    (s, id) => s + (CART_ADDONS.find((a) => a.id === id)?.price ?? 0),
    0
  );
  const subtotal = plan.priceTotal + addonsTotal;
  const shippingFee = subtotal >= FREESHIP_THRESHOLD ? 0 : districtObj.shipFeeUnderThreshold;
  const cleanCode = referralCode.trim().toUpperCase();
  const discount = cleanCode === 'CUDANMOI' || cleanCode === 'GREENBOX' ? 20000 : 0;
  const finalTotal = Math.max(0, subtotal - discount + shippingFee);

  useEffect(() => {
    if (userEmail) {
      setCustomerEmail(userEmail);
      if (!customerName) {
        const prefix = userEmail.split('@')[0].replace(/[._]/g, ' ');
        setCustomerName(prefix.replace(/\b\w/g, (c) => c.toUpperCase()));
      }
    }
  }, [userEmail]);

  useEffect(() => {
    if (!isCartOpen) {
      const t = setTimeout(() => {
        setStep('form');
        setConfirmedOrder(null);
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
    if (selectedLeafyIds.length !== plan.leafyCount) {
      pushToast(`Vui lòng chọn đủ ${plan.leafyCount} loại rau ăn liền cho gói ${plan.shortName}`, 'warning');
      return;
    }
    if (!EMAIL_REGEX.test(customerEmail.trim())) {
      pushToast('Vui lòng nhập Gmail hợp lệ để nhận Email xác nhận đơn hàng', 'warning');
      return;
    }
    if (!phone.trim() || !streetAddress.trim()) {
      pushToast('Vui lòng nhập Số điện thoại và Số nhà / Tên đường', 'warning');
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

    const { order } = placeOrder({
      customerName: customerName.trim() || customerEmail.split('@')[0],
      customerEmail: customerEmail.trim(),
      phone,
      district: districtObj.name,
      ward: currentWard,
      streetAddress,
      deliveryWindow,
      paymentMethod,
      referralCode,
    });

    setConfirmedOrder(order);
    setStep('success');

    // Gửi Email xác nhận THẬT qua Google Apps Script Web App của GreenBox
    void sendOrderConfirmationEmail(order);

    confetti({
      particleCount: 85,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#006543', '#4BA83B', '#FFCE49', '#E88A24'],
    });

    pushToast(
      `Đặt đơn ${order.id} thành công! Đã gửi Email xác nhận tới ${order.customerEmail}`,
      'success'
    );

    setTimeout(() => setIsSubmitting(false), 450);
  };

  const copyBankTransfer = () => {
    const text = `STK: 190388668868 (Techcombank - GREENBOX VN) | So tien: ${finalTotal} | ND: GREENBOX ${districtObj.id.toUpperCase()}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedBank(true);
    pushToast('Đã sao chép thông tin chuyển khoản VietQR', 'info');
    setTimeout(() => setCopiedBank(false), 2500);
  };

  return (
    <>
      <AnimatePresence>
        {isCartOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Đặt hộp rau GreenBox"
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
              {/* Header */}
              <div className="px-6 py-4 border-b border-[#006543]/12 bg-white/90 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-extrabold text-lg text-[#07291B]">
                      {step === 'form' && 'Thông tin giao hàng & Đặt đơn'}
                      {step === 'vietqr' && 'Chuyển khoản VietQR'}
                      {step === 'success' && 'Đặt hàng thành công!'}
                    </h3>
                    <p className="text-xs text-[#594D35]">
                      {districtObj.name} • Giao sáng {districtObj.deliveryDays}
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

              {/* Body */}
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
                      {/* Plan & Exact Weight Breakdown */}
                      <div className="p-4 rounded-2xl bg-white border border-[#006543]/12 space-y-2 shadow-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-[#07291B]">
                            {plan.name} ({plan.weightLabel})
                          </span>
                          <span className="font-mono text-sm font-extrabold text-[#006543] tabular-nums">
                            {fmtVND(plan.priceTotal)}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#594D35] leading-relaxed">
                          <strong className="text-[#07291B]">Củ quả nền ({plan.baseCount} món):</strong>{' '}
                          {plan.includedBaseSpecs
                            .map((sp) => {
                              const b = BASE_ITEMS_70.find((x) => x.id === sp.itemId);
                              const name = swappedBaseMap[sp.itemId] ?? b?.shortName ?? sp.itemId;
                              return `${name} (${sp.weightLabel})`;
                            })
                            .join(', ')}
                        </div>
                        <div className="text-[11px] text-[#594D35] leading-relaxed">
                          <strong className="text-[#07291B]">Rau lá tự chọn ({plan.leafyCount} món × {plan.leafyGramLabel}):</strong>{' '}
                          {selectedLeafy.map((x) => x!.shortName).join(', ')}
                        </div>
                        <div className="text-[11px] font-bold text-[#006543] flex items-center gap-1.5 pt-1">
                          <Gift className="w-3.5 h-3.5" /> Tặng kèm: Gói Hành lá + Ngò rí + Ớt 100g (0đ)
                        </div>
                      </div>

                      {/* Add-ons */}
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

                      {/* Customer Contact + Gmail */}
                      <div className="space-y-2.5 text-xs">
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#72371E]">
                          Thông tin người nhận & Email xác nhận
                        </div>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-[#006543] absolute left-3.5 top-3" />
                          <input
                            type="email"
                            placeholder="Gmail nhận xác nhận đơn (VD: tenban@gmail.com)"
                            value={customerEmail}
                            onChange={(e) => setCustomerEmail(e.target.value)}
                            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border border-[#006543]/20 focus:border-[#006543] outline-none font-medium text-[#07291B]"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="relative">
                            <User className="w-4 h-4 text-[#006543] absolute left-3 top-3" />
                            <input
                              type="text"
                              placeholder="Họ tên người nhận"
                              value={customerName}
                              onChange={(e) => setCustomerName(e.target.value)}
                              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#006543]/15 focus:border-[#006543] outline-none font-medium text-[#07291B]"
                            />
                          </div>
                          <div className="relative">
                            <Phone className="w-4 h-4 text-[#006543] absolute left-3 top-3" />
                            <input
                              type="tel"
                              placeholder="Số điện thoại"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#006543]/15 focus:border-[#006543] outline-none font-medium text-[#07291B]"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Realistic HCM Address Picker: District -> Ward -> Street */}
                      <div className="space-y-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#72371E] flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#006543]" /> Địa chỉ giao hàng (TP.HCM)
                          </span>
                          <span className="text-[10px] font-bold text-[#006543]">
                            {shippingFee === 0 ? '✓ Miễn phí giao hàng' : `Phí ship ${fmtVND(shippingFee)}`}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold text-[#594D35] mb-1">
                              Quận / Thành phố
                            </label>
                            <select
                              value={districtObj.id}
                              onChange={(e) => setDistrict(e.target.value)}
                              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#006543]/20 focus:border-[#006543] outline-none font-semibold text-[#07291B]"
                            >
                              {HCM_DISTRICTS.map((d) => (
                                <option key={d.id} value={d.id}>
                                  {d.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-[#594D35] mb-1">
                              Phường / Xã
                            </label>
                            <select
                              value={currentWard}
                              onChange={(e) => setWard(e.target.value)}
                              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#006543]/20 focus:border-[#006543] outline-none font-semibold text-[#07291B]"
                            >
                              {districtObj.wards.map((w) => (
                                <option key={w} value={w}>
                                  {w}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <input
                          type="text"
                          placeholder="Số nhà, tên đường / Tên tòa nhà, căn hộ (nếu có)"
                          value={streetAddress}
                          onChange={(e) => setStreetAddress(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#006543]/15 focus:border-[#006543] outline-none font-medium text-[#07291B]"
                        />

                        {subtotal < FREESHIP_THRESHOLD && (
                          <div className="px-3 py-2 rounded-xl bg-[#FFCE49]/25 text-[11px] text-[#72371E] font-semibold flex items-center gap-1.5">
                            <Truck className="w-3.5 h-3.5 shrink-0 text-[#E88A24]" />
                            Đơn từ 150.000đ được <strong>Freeship 0đ</strong> (hiện tại phí ship đồng giá 15.000đ).
                          </div>
                        )}
                      </div>

                      {/* Delivery Window */}
                      <div className="space-y-2">
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#72371E] flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#006543]" /> Khung giờ nhận rau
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

                      {/* Coupon */}
                      <div className="space-y-1.5 text-xs">
                        <div className="relative">
                          <Tag className="w-4 h-4 text-[#E88A24] absolute left-3.5 top-3" />
                          <input
                            type="text"
                            placeholder="Nhập mã ưu đãi (nếu có)"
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

                      {/* 2 Clear Payment Methods: COD or VietQR */}
                      <div className="space-y-2 text-xs">
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#72371E]">
                          Phương thức thanh toán
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setPaymentMethod('cod')}
                            className={`p-3 rounded-2xl border text-left transition ${
                              paymentMethod === 'cod'
                                ? 'border-[#006543] bg-[#E2EFDC] text-[#006543]'
                                : 'border-[#006543]/15 bg-white text-[#594D35]'
                            }`}
                          >
                            <div className="font-extrabold flex items-center gap-1.5 text-xs">
                              <Banknote className="w-4 h-4" /> Trả tiền sau (COD)
                            </div>
                            <div className="text-[10px] mt-1 opacity-85">
                              Mở hộp kiểm tra rau tươi ngon mới thanh toán
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPaymentMethod('vietqr')}
                            className={`p-3 rounded-2xl border text-left transition ${
                              paymentMethod === 'vietqr'
                                ? 'border-[#006543] bg-[#E2EFDC] text-[#006543]'
                                : 'border-[#006543]/15 bg-white text-[#594D35]'
                            }`}
                          >
                            <div className="font-extrabold flex items-center gap-1.5 text-xs">
                              <QrCode className="w-4 h-4" /> Chuyển khoản VietQR
                            </div>
                            <div className="text-[10px] mt-1 opacity-85">
                              Quét mã ngân hàng, xác nhận tự động 24/7
                            </div>
                          </button>
                        </div>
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
                      <div className="mx-auto w-64 p-5 rounded-3xl bg-white border border-[#006543]/20 shadow-gb flex flex-col items-center">
                        <QRCodeSVG
                          value={`VIETQR|GREENBOX|AMOUNT:${finalTotal}|EMAIL:${customerEmail}`}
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
                        <div className="font-mono text-xs font-extrabold text-[#006543]">
                          MÃ ĐƠN HÀNG: #{confirmedOrder.id}
                        </div>
                        <h4 className="font-display font-extrabold text-xl text-[#07291B] mt-0.5">
                          Đặt hộp rau thành công!
                        </h4>
                        <p className="text-xs text-[#594D35] mt-1">
                          Giao đến: <strong>{confirmedOrder.streetAddress}, {confirmedOrder.ward}, {confirmedOrder.district}</strong>
                        </p>
                      </div>

                      {/* Email Confirmation Card */}
                      <div className="p-4 rounded-2xl bg-white border border-[#006543]/15 text-left space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#006543]">
                          <Mail className="w-4 h-4 shrink-0" />
                          <span>Đã gửi Email xác nhận đơn hàng!</span>
                        </div>
                        <p className="text-[11px] text-[#594D35] leading-relaxed">
                          Thư xác nhận kèm bảng định lượng từng món rau & mã vận đơn đã gửi tới{' '}
                          <strong className="text-[#07291B]">{confirmedOrder.customerEmail}</strong>.
                        </p>
                        <button
                          type="button"
                          onClick={() => setEmailPreviewOrder(confirmedOrder)}
                          className="w-full py-2.5 rounded-full bg-[#E2EFDC] hover:bg-[#006543] text-[#006543] hover:text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                        >
                          <Mail className="w-3.5 h-3.5" /> Mở xem Email xác nhận đã gửi
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer CTA */}
              <div className="p-5 border-t border-[#006543]/12 bg-white space-y-2.5">
                {step === 'form' && (
                  <>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between text-[#594D35]">
                        <span>Phí giao hàng ({districtObj.name})</span>
                        <span className="font-mono font-bold text-[#006543]">
                          {shippingFee === 0 ? 'Miễn phí (0đ)' : fmtVND(shippingFee)}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs font-bold text-[#07291B]">Tổng thanh toán</span>
                        <div className="flex items-baseline gap-2">
                          {discount > 0 && (
                            <span className="font-mono text-xs text-slate-400 line-through">
                              {fmtVND(subtotal + shippingFee)}
                            </span>
                          )}
                          <span className="font-display font-extrabold text-2xl text-[#006543] tabular-nums">
                            {fmtVND(finalTotal)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={validateAndProceed}
                      className="w-full py-3.5 rounded-full bg-[#006543] hover:bg-[#07291B] text-white font-bold text-sm shadow-gb transition flex items-center justify-center gap-2"
                    >
                      <span>
                        {paymentMethod === 'vietqr'
                          ? 'Tiếp tục chuyển khoản VietQR'
                          : 'Xác nhận đặt hàng (Trả tiền sau)'}
                      </span>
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

                {step === 'success' && confirmedOrder && (
                  <button
                    onClick={() => {
                      setCartOpen(false);
                      setActiveTab('tracking');
                    }}
                    className="w-full py-3.5 rounded-full bg-[#006543] hover:bg-[#07291B] text-white font-bold text-sm transition flex items-center justify-center gap-2"
                  >
                    <span>Theo dõi lộ trình đơn #{confirmedOrder.id}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <OrderEmailPreviewModal
        order={emailPreviewOrder}
        onClose={() => setEmailPreviewOrder(null)}
        onGoToTracking={() => {
          setCartOpen(false);
          setActiveTab('tracking');
        }}
      />
    </>
  );
}
