import { Radar, RotateCcw, ShieldCheck, Sprout } from 'lucide-react';
import { useGreenboxStore } from '../../store/useGreenboxStore';

export function Footer() {
  const portal = useGreenboxStore((s) => s.portal);
  const setPortal = useGreenboxStore((s) => s.setPortal);
  const resetDemo = useGreenboxStore((s) => s.resetDemo);

  return (
    <footer className="no-print bg-white border-t border-emerald-950/8 mt-16 pt-12 pb-24 sm:pb-10 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-100">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#0F7C39] text-white flex items-center justify-center">
                <Sprout className="w-4 h-4" />
              </div>
              <span className="font-display font-extrabold text-lg text-[#0B2416]">
                GREEN<span className="text-[#0F7C39]">BOX</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Dịch vụ hộp rau an toàn định kỳ theo quy trình VietGAP (TCVN 11892-1:2017). Thu hoạch theo đơn chốt D-2, giao tận sảnh chung cư TP.HCM trong 24 giờ.
            </p>
          </div>

          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#0B2416] mb-3">
              Khách hàng gia đình
            </h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <button onClick={() => setPortal('b2c')} className="hover:text-[#0F7C39] transition">
                  Đặt Hộp 70/30 (169.000đ)
                </button>
              </li>
              <li>
                <button onClick={() => setPortal('member')} className="hover:text-[#0F7C39] transition">
                  Cổng Hội Viên & Tạm dừng gói
                </button>
              </li>
              <li>
                <button onClick={() => setPortal('trace')} className="hover:text-[#0F7C39] transition">
                  Tra cứu Hộ chiếu QR & QC 3 Chốt
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#0B2416] mb-3">
              Đối tác B2B
            </h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <button onClick={() => setPortal('b2b')} className="hover:text-[#0F7C39] transition">
                  Cung ứng Trường Mầm non & Nhà hàng
                </button>
              </li>
              <li>
                <button onClick={() => setPortal('b2b')} className="hover:text-[#0F7C39] transition">
                  Hồ sơ Kiểm thực 3 bước (QĐ 1246)
                </button>
              </li>
              <li>
                <button onClick={() => setPortal('b2b')} className="hover:text-[#0F7C39] transition">
                  Đăng ký nhận mẫu thử miễn phí
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#0B2416] mb-3">
              Cam kết chất lượng
            </h4>
            <div className="p-3.5 rounded-2xl bg-[#EAF6EE] border border-[#0F7C39]/15 text-xs text-[#0B2416] space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-[#0F7C39]">
                <ShieldCheck className="w-4 h-4" /> 1 Đổi 1 trong 24 giờ
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                100% lô rau ăn lá test nhanh âm tính BVTV/Nitrat trước khi xuất vườn. Kiểm nghiệm định kỳ QUATEST 3.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Discreet Internal Ops Switcher (Hidden from main customer nav!) */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>© 2026 GREENBOX Vietnam • Chuỗi cung ứng rau an toàn Đắk Lắk – Củ Chi – TP.HCM</div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={resetDemo}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-700 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset dữ liệu
            </button>
            <span className="text-slate-200">|</span>
            <button
              onClick={() => setPortal(portal === 'ops' ? 'b2c' : 'ops')}
              title="Phím tắt: Ctrl + Shift + O"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition ${
                portal === 'ops'
                  ? 'bg-[#0B2416] text-[#84CC16]'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              <Radar className="w-3.5 h-3.5" />
              {portal === 'ops' ? 'Đang xem Cổng Vận Hành (Ops)' : 'Cổng Vận Hành (Demo)'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
