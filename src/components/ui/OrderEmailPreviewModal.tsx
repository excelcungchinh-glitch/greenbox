import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Gift,
  Mail,
  MapPin,
  Package,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { B2COrder } from '../../types/greenbox';
import { buildOrderTrackingUrl } from '../../utils/sendOrderEmail';

interface Props {
  order: B2COrder | null;
  onClose: () => void;
  onGoToTracking?: () => void;
}

function fmtVND(n: number) {
  return n.toLocaleString('vi-VN') + 'đ';
}

export function OrderEmailPreviewModal({ order, onClose, onGoToTracking }: Props) {
  return (
    <AnimatePresence>
      {order && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Email xác nhận đơn hàng"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="no-print fixed inset-0 z-[60] bg-[#07291B]/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] rounded-3xl bg-white shadow-2xl overflow-hidden flex flex-col border border-slate-200"
          >
            {/* Simulated Gmail Window Bar */}
            <div className="px-5 py-3.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-red-500 text-white flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-slate-900 truncate">
                    [GreenBox] Xác nhận đơn hàng #{order.id} — Dự kiến giao sáng mai
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    Từ: <strong>GreenBox Đơn Hàng &lt;order@greenbox.vn&gt;</strong> → Đến: <strong>{order.customerEmail}</strong>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                aria-label="Đóng"
                className="w-8 h-8 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-600 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Email Content Body */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#F5F0E6]/60 space-y-5">
              {/* GreenBox Brand Banner */}
              <div className="rounded-2xl bg-[#006543] text-white p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="images/logo-greenbox.jpeg"
                    alt="GreenBox"
                    className="w-11 h-11 rounded-xl bg-white p-0.5 object-contain"
                  />
                  <div>
                    <div className="font-display font-extrabold text-lg">GreenBox Việt Nam</div>
                    <div className="text-xs text-[#DEEEB5]">
                      Xác nhận đơn hàng tự động • {order.emailSentAt}
                    </div>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-white/15 font-mono text-xs font-extrabold text-[#FFCE49]">
                  MÃ ĐƠN: #{order.id}
                </span>
              </div>

              <div className="rounded-2xl bg-white border border-[#006543]/12 p-5 space-y-4">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#006543] shrink-0 mt-0.5" />
                  <div className="text-sm text-[#07291B]">
                    Chào <strong>{order.customerName}</strong>, cảm ơn bạn đã đặt hộp rau an toàn VietGAP tại GreenBox.
                    Hệ thống đã phát lệnh thu hoạch đúng sản lượng về vùng trồng Đắk Lắk cho đơn hàng của bạn.
                  </div>
                </div>

                {/* Delivery & Payment Info Grid */}
                <div className="grid sm:grid-cols-2 gap-3 text-xs bg-[#F5F0E6]/70 p-4 rounded-2xl border border-[#006543]/10">
                  <div className="space-y-1">
                    <div className="font-bold text-[#72371E] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#006543]" /> Địa chỉ giao hàng
                    </div>
                    <div className="font-semibold text-[#07291B]">{order.streetAddress}</div>
                    <div className="text-[#594D35]">{order.ward}, {order.district}, TP.HCM</div>
                    <div className="text-[#594D35]">SĐT: {order.phone}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="font-bold text-[#72371E] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#006543]" /> Lịch giao & Thanh toán
                    </div>
                    <div className="font-semibold text-[#07291B]">Khung giờ: {order.deliveryWindow}</div>
                    <div className="text-[#594D35] flex items-center gap-1">
                      <CreditCard className="w-3.5 h-3.5 text-[#006543]" />
                      {order.paymentMethod === 'cod'
                        ? 'Thanh toán khi nhận hàng (COD)'
                        : 'Chuyển khoản ngân hàng (VietQR)'}
                    </div>
                    <div className="text-[#006543] font-semibold">Mã lô dự kiến: {order.lotCode}</div>
                  </div>
                </div>

                {/* Detailed Items & Grams Table */}
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#72371E] mb-2 flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-[#006543]" />
                    Chi tiết hộp rau ({order.planName} • {order.weightLabel})
                  </div>
                  <div className="rounded-xl border border-[#006543]/12 overflow-hidden text-xs">
                    <div className="grid grid-cols-12 bg-[#E2EFDC]/60 px-3.5 py-2 font-bold text-[#07291B]">
                      <div className="col-span-6">Sản phẩm</div>
                      <div className="col-span-3">Nhóm</div>
                      <div className="col-span-3 text-right">Định lượng</div>
                    </div>
                    <div className="divide-y divide-[#006543]/10">
                      {order.baseItemsSummary.map((item, i) => (
                        <div key={`b-${i}`} className="grid grid-cols-12 px-3.5 py-2 bg-white">
                          <div className="col-span-6 font-semibold text-[#07291B]">{item.name}</div>
                          <div className="col-span-3 text-[#594D35]">Củ quả nền</div>
                          <div className="col-span-3 text-right font-mono font-bold text-[#006543]">{item.weightLabel}</div>
                        </div>
                      ))}
                      {order.leafyItemsSummary.map((item, i) => (
                        <div key={`l-${i}`} className="grid grid-cols-12 px-3.5 py-2 bg-white">
                          <div className="col-span-6 font-semibold text-[#07291B]">{item.name}</div>
                          <div className="col-span-3 text-[#594D35]">Rau lá tự chọn</div>
                          <div className="col-span-3 text-right font-mono font-bold text-[#006543]">{item.weightLabel}</div>
                        </div>
                      ))}
                      <div className="grid grid-cols-12 px-3.5 py-2 bg-[#E2EFDC]/30">
                        <div className="col-span-6 font-semibold text-[#006543] flex items-center gap-1">
                          <Gift className="w-3.5 h-3.5" /> Gói Hành lá + Ngò rí + Ớt
                        </div>
                        <div className="col-span-3 text-[#006543]">Quà tặng</div>
                        <div className="col-span-3 text-right font-mono font-bold text-[#006543]">100g (0đ)</div>
                      </div>
                      {order.addonsSummary.map((addon, i) => (
                        <div key={`a-${i}`} className="grid grid-cols-12 px-3.5 py-2 bg-white">
                          <div className="col-span-6 font-semibold text-[#07291B]">{addon.name}</div>
                          <div className="col-span-3 text-[#594D35]">Mua kèm</div>
                          <div className="col-span-3 text-right font-mono font-bold text-[#72371E]">+{fmtVND(addon.price)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Totals */}
                <div className="border-t border-[#006543]/12 pt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#594D35]">
                    <span>Tạm tính ({order.planName})</span>
                    <span className="font-mono font-semibold">{fmtVND(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#594D35]">
                    <span>Phí vận chuyển ({order.district})</span>
                    <span className="font-mono font-semibold text-[#006543]">
                      {order.shippingFee === 0 ? 'Miễn phí (0đ)' : fmtVND(order.shippingFee)}
                    </span>
                  </div>
                  {order.discountAmount > 0 && (
                    <div className="flex justify-between text-[#006543]">
                      <span>Ưu đãi mã {order.referralCode}</span>
                      <span className="font-mono font-bold">-{fmtVND(order.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline pt-2 border-t border-dashed border-[#006543]/20">
                    <span className="font-bold text-sm text-[#07291B]">Tổng thanh toán</span>
                    <span className="font-display font-extrabold text-xl text-[#006543] font-mono">
                      {fmtVND(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#E2EFDC]/50 text-[11px] text-[#07291B] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#006543] shrink-0" />
                  <span>
                    Cam kết <strong>1 đổi 1 trong 24 giờ</strong> nếu rau bị dập hoặc thiếu định lượng. Kiểm hàng tươi ngon trước khi nhận.
                  </span>
                </div>

                {/* QR Info Block under Email */}
                <div className="p-4 rounded-2xl bg-[#FAF8F4] border-2 border-[#006543] flex items-center gap-4">
                  <div className="p-2 rounded-xl bg-white shadow-xs shrink-0">
                    <QRCodeSVG value={buildOrderTrackingUrl(order)} size={96} fgColor="#006543" />
                  </div>
                  <div className="text-xs space-y-1">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#E88A24]">
                      Mã QR thông tin & Truy xuất
                    </div>
                    <div className="font-display font-extrabold text-sm text-[#07291B]">
                      Quét QR xem hành trình đơn #{order.id}
                    </div>
                    <div className="text-[11px] text-[#594D35]">
                      Mã lô QC: <strong className="font-mono text-[#006543]">{order.lotCode}</strong> • VietGAP TCVN 11892-1:2017
                    </div>
                    <div className="text-[11px] text-[#594D35]">
                      Hotline: <strong>1900 6868</strong> • Zalo OA GreenBox
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 bg-white border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-full border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                Đóng hộp thư
              </button>
              {onGoToTracking && (
                <button
                  onClick={() => {
                    onClose();
                    onGoToTracking();
                  }}
                  className="px-5 py-2 rounded-full bg-[#006543] hover:bg-[#07291B] text-white text-xs font-bold transition"
                >
                  Theo dõi hành trình đơn #{order.id} →
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
