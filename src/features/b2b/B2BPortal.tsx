import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  Calculator,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Lock,
  Printer,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { B2B_PARTNERS } from '../../data/greenboxData';
import { useGreenboxStore } from '../../store/useGreenboxStore';
import type { B2BPartner } from '../../types/greenbox';

function fmtVND(n: number) {
  return n.toLocaleString('vi-VN') + 'đ';
}

export function B2BPortal() {
  const addB2BLead = useGreenboxStore((s) => s.addB2BLead);

  // Commercial B2B Calculator state
  const [mealsSlider, setMealsSlider] = useState(280);
  const estimatedKg = Math.round(mealsSlider * 0.16);
  const estimatedDailyCost = estimatedKg * 23000;

  // Lead Capture Form
  const [orgName, setOrgName] = useState('');
  const [district, setDistrict] = useState('Quận 7 / TP. Thủ Đức');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');

  // Partner Login Demo (Shows ONLY 1 logged-in partner, never leaks other schools!)
  const [loggedInPartner, setLoggedInPartner] = useState<B2BPartner | null>(null);
  const [printModalOpen, setPrintModalOpen] = useState(false);

  const todayStr = new Date().toLocaleDateString('vi-VN');

  useEffect(() => {
    if (!printModalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPrintModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [printModalOpen]);

  const handleSubmitLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !phone.trim()) return;
    addB2BLead({
      orgName: orgName.trim(),
      district: district.trim(),
      mealsPerDay: mealsSlider,
      estimatedKg,
      contactName: contactName.trim() || 'Quản lý bếp',
      phone: phone.trim(),
    });
    setOrgName('');
    setContactName('');
    setPhone('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* 1. COMMERCIAL B2B HERO (Zero internal profit/other client leaks) */}
      <div className="no-print rounded-3xl bg-gradient-to-br from-[#0B2416] via-[#0F4D2A] to-[#0F7C39] p-7 sm:p-10 text-white shadow-xl">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#84CC16] text-xs font-bold">
              <Building2 className="w-3.5 h-3.5" /> Giải pháp cung ứng Trường Mầm non & Nhà hàng
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
              Giao bếp đúng 05:30 sáng • Trọn bộ Hồ sơ Kiểm thực 3 bước QĐ 1246
            </h2>
            <p className="text-sm text-emerald-100/90 leading-relaxed">
              Nguồn rau củ an toàn truy xuất từng lô từ Đắk Lắk & Củ Chi, hóa đơn VAT đầy đủ, cơ chế ổn định giá ±15% và cam kết cứu đơn 45 phút không đứt bếp.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
            {[
              { icon: Clock, title: 'Đúng 05:30 sáng', sub: 'Kịp giờ kiểm thực bếp trường' },
              { icon: ShieldCheck, title: 'Chuẩn QĐ 1246', sub: 'Kèm phiếu test & QUATEST 3' },
              { icon: FileSpreadsheet, title: 'Hóa đơn VAT', sub: 'Công nợ minh bạch 30 ngày' },
              { icon: CheckCircle2, title: 'Cứu đơn 45 phút', sub: 'Kho đệm & MOU dự phòng' },
            ].map((item) => (
              <div key={item.title} className="p-4 rounded-2xl bg-white/10 backdrop-blur border border-white/15">
                <item.icon className="w-5 h-5 text-[#84CC16] mb-2" />
                <div className="font-bold text-sm">{item.title}</div>
                <div className="text-emerald-100/75 text-[11px] mt-0.5">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. B2B CALCULATOR + SAMPLE REQUEST FORM */}
      <div className="no-print grid lg:grid-cols-12 gap-6 items-start">
        {/* Calculator */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-7 border border-emerald-950/10 shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-[#0F7C39] font-bold text-xs uppercase tracking-wider">
            <Calculator className="w-4 h-4" /> Ước tính nhanh sản lượng & báo giá
          </div>
          <h3 className="font-display font-extrabold text-xl text-[#0B2416]">
            Bếp của bạn phục vụ bao nhiêu suất ăn/ngày?
          </h3>

          <div>
            <div className="flex justify-between text-xs font-bold mb-2">
              <span className="text-slate-500">Quy mô bếp ăn:</span>
              <span className="font-mono text-lg text-[#0F7C39] tabular-nums">{mealsSlider} suất/ngày</span>
            </div>
            <input
              type="range"
              min={100}
              max={600}
              step={20}
              value={mealsSlider}
              onChange={(e) => setMealsSlider(Number(e.target.value))}
              className="w-full accent-[#0F7C39] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1">
              <span>100 suất</span>
              <span>350 suất</span>
              <span>600 suất</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-[#EAF6EE] border border-[#0F7C39]/15">
              <div className="text-xs text-slate-500">Sản lượng rau củ ước tính</div>
              <div className="font-display font-extrabold text-2xl text-[#0F7C39] tabular-nums mt-0.5">
                {estimatedKg} kg/ngày
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#F6FAF7] border border-emerald-950/10">
              <div className="text-xs text-slate-500">Dự toán (từ 23.000đ/kg)</div>
              <div className="font-display font-extrabold text-2xl text-[#0B2416] tabular-nums mt-0.5">
                {fmtVND(estimatedDailyCost)}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            * Giá tham chiếu theo giá sỉ đầu mối tuần trước + biên cố định, tự điều chỉnh khi thị trường biến động &gt; ±15%.
          </p>
        </div>

        {/* Lead Capture Form */}
        <form
          onSubmit={handleSubmitLead}
          className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-7 border border-emerald-950/10 shadow-sm space-y-4"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#EA580C] mb-1">
              Miễn phí giỏ mẫu thử 5kg + Hồ sơ năng lực
            </div>
            <h3 className="font-display font-extrabold text-xl text-[#0B2416]">
              Đăng ký nhận mẫu thử cho bếp trường / nhà hàng
            </h3>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-500 mb-1">Tên Trường Mầm non / Nhà hàng *</label>
              <input
                type="text"
                required
                placeholder="VD: Trường Mầm non Hoa Mai"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0F7C39] outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-500 mb-1">Khu vực / Quận</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0F7C39] outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-500 mb-1">Người liên hệ</label>
              <input
                type="text"
                placeholder="Hiệu trưởng / Quản lý bếp"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0F7C39] outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-500 mb-1">Số điện thoại / Zalo *</label>
              <input
                type="tel"
                required
                placeholder="090x xxx xxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0F7C39] outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-full bg-[#0F7C39] hover:bg-[#16A34A] text-white font-bold text-sm shadow-brand transition flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" /> Gửi yêu cầu nhận mẫu thử miễn phí
          </button>
        </form>
      </div>

      {/* 3. PARTNER PORTAL DEMO LOGIN (Privacy-first: only shows logged-in partner!) */}
      <div className="no-print bg-white rounded-3xl p-6 sm:p-8 border border-emerald-950/10 shadow-sm">
        {!loggedInPartner ? (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F7C39] mb-1">
                <Lock className="w-3.5 h-3.5" /> Cổng Đối Tác B2B Đã Ký Hợp Đồng
              </div>
              <h3 className="font-display font-extrabold text-xl text-[#0B2416]">
                Xem thử giao diện tải Hồ sơ Kiểm thực 3 bước (QĐ 1246)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Mỗi trường chỉ xem được đơn hàng, công nợ và biên bản QĐ 1246 của riêng đơn vị mình (bảo mật tuyệt đối).
              </p>
            </div>
            <button
              onClick={() => setLoggedInPartner(B2B_PARTNERS[0])}
              className="px-6 py-3 rounded-full bg-[#0B2416] hover:bg-[#0F7C39] text-white text-xs font-bold transition shrink-0"
            >
              Đăng nhập tài khoản Trường mẫu →
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-[#0F7C39] uppercase">
                  Đang đăng nhập đối tác • Giao {loggedInPartner.deliveryTime}
                </span>
                <h3 className="font-display font-extrabold text-xl text-[#0B2416]">
                  {loggedInPartner.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {loggedInPartner.address} • {loggedInPartner.mealsPerDay} suất ăn/ngày ({loggedInPartner.dailyKg} kg/ngày)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPrintModalOpen(true)}
                  className="px-5 py-2.5 rounded-full bg-[#0F7C39] hover:bg-[#16A34A] text-white text-xs font-bold shadow-brand transition inline-flex items-center gap-2"
                >
                  <FileSpreadsheet className="w-4 h-4" /> Xuất Hồ sơ QĐ 1246 (PDF)
                </button>
                <button
                  onClick={() => setLoggedInPartner(null)}
                  className="px-3.5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition"
                >
                  Đăng xuất
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-[#F6FAF7] border border-emerald-950/10">
                <div className="text-slate-500">Đơn hàng sáng nay</div>
                <div className="font-display font-extrabold text-xl text-[#0B2416] mt-0.5">
                  {loggedInPartner.dailyKg} kg ({loggedInPartner.items.length} SKU)
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#F6FAF7] border border-emerald-950/10">
                <div className="text-slate-500">Công nợ hiện tại / Hạn mức 30 ngày</div>
                <div className="font-display font-extrabold text-xl text-[#0F7C39] mt-0.5 tabular-nums">
                  {fmtVND(loggedInPartner.currentDebtVnd)}{' '}
                  <span className="text-xs font-normal text-slate-400">
                    / {fmtVND(loggedInPartner.creditLimitVnd)}
                  </span>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#EAF6EE] border border-[#0F7C39]/20">
                <div className="text-[#0F7C39] font-bold">Trạng thái Kiểm thực Bước 1</div>
                <div className="font-display font-extrabold text-lg text-[#0B2416] mt-0.5">
                  ✓ Đủ hồ sơ lô & Test âm tính
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. CLEAN A4 PRINT PORTAL MODAL FOR QĐ 1246 (Fixes DEF-08!) */}
      <AnimatePresence>
        {printModalOpen && loggedInPartner && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPrintModalOpen(false)}
            className="fixed inset-0 z-50 bg-[#0B2416]/60 backdrop-blur-sm flex items-center justify-center p-4 print:static print:bg-white print:p-0"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="print-only-sheet bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto text-[#0B2416]"
            >
              <div className="flex items-start justify-between border-b-2 border-[#0B2416] pb-4 mb-5">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    Theo Quyết định 1246/QĐ-BYT của Bộ Y Tế
                  </div>
                  <h3 className="font-display font-extrabold text-xl mt-1">
                    HỒ SƠ KIỂM THỰC 3 BƯỚC & BÀN GIAO NGUYÊN LIỆU
                  </h3>
                  <div className="text-xs text-slate-500 mt-0.5">
                    GREENBOX • Ngày giao: <strong>{todayStr}</strong> ({loggedInPartner.deliveryTime})
                  </div>
                </div>
                <button
                  onClick={() => setPrintModalOpen(false)}
                  className="no-print p-2 rounded-full hover:bg-slate-100 text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-[#F6FAF7] rounded-2xl p-4 border border-slate-200 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs space-y-1">
                  <div><strong>Đơn vị tiếp nhận:</strong> {loggedInPartner.name}</div>
                  <div><strong>Địa chỉ:</strong> {loggedInPartner.address} ({loggedInPartner.mealsPerDay} suất/ngày)</div>
                  <div><strong>Tổng khối lượng:</strong> {loggedInPartner.dailyKg} kg (Đủ hóa đơn VAT & mã lô QR)</div>
                </div>
                <span className="stamp-official inline-block px-3 py-1 rounded text-[10px] self-start sm:self-center shrink-0">
                  ĐẠT CHUẨN ATTP
                </span>
              </div>

              <div className="overflow-x-auto mb-5">
                <table className="w-full text-xs border border-slate-200 min-w-[460px]">
                  <thead className="bg-[#EAF6EE] text-[#0B2416]">
                    <tr>
                      <th className="p-2.5 border border-slate-200 text-left">Nguyên liệu (Bước 1)</th>
                      <th className="p-2.5 border border-slate-200 text-center">KL</th>
                      <th className="p-2.5 border border-slate-200 text-center">Mã lô QR</th>
                      <th className="p-2.5 border border-slate-200 text-center">Nhiệt độ</th>
                      <th className="p-2.5 border border-slate-200 text-center">Test BVTV</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loggedInPartner.items.map((it) => (
                      <tr key={it.name}>
                        <td className="p-2.5 border border-slate-200 font-medium">{it.name}</td>
                        <td className="p-2.5 border border-slate-200 text-center font-mono">{it.kg} kg</td>
                        <td className="p-2.5 border border-slate-200 text-center font-mono font-bold text-[#0F7C39]">
                          {it.lotCode}
                        </td>
                        <td className="p-2.5 border border-slate-200 text-center">{it.temp}</td>
                        <td className="p-2.5 border border-slate-200 text-center font-bold text-[#0F7C39]">
                          {it.testResult}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs mb-6">
                <div className="p-3.5 rounded-xl bg-[#F6FAF7] border border-slate-200">
                  <div className="font-bold mb-1">Bước 2 • Trong quá trình chế biến</div>
                  <div className="text-slate-600">Bếp trưởng xác nhận sơ chế sạch, tách sống/chín đúng chuẩn QĐ 1246.</div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F6FAF7] border border-slate-200">
                  <div className="font-bold mb-1">Bước 3 • Lưu mẫu thức ăn 24 giờ</div>
                  <div className="text-slate-600">Niêm phong mẫu lưu ≥ 100g/món ở 2°C – 8°C trong 24 giờ.</div>
                </div>
              </div>

              <div className="no-print flex items-center justify-between pt-3 border-t border-slate-200">
                <button
                  onClick={() => window.print()}
                  className="px-5 py-2.5 rounded-full bg-[#0B2416] hover:bg-[#0F7C39] text-white text-xs font-bold transition inline-flex items-center gap-2"
                >
                  <Printer className="w-4 h-4" /> In / Xuất PDF Chuẩn A4
                </button>
                <button
                  onClick={() => setPrintModalOpen(false)}
                  className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Đóng
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
