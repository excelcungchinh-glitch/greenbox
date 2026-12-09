import { RotateCcw } from 'lucide-react';
import { useGreenboxStore } from '../../store/useGreenboxStore';

export function Footer() {
  const resetDemo = useGreenboxStore((s) => s.resetDemo);

  return (
    <footer className="no-print bg-[#006543] text-[#F5F0E6] mt-20 pt-12 pb-24 sm:pb-10 px-5 sm:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/15">
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center gap-3">
              <img
                src="images/logo-greenbox.jpeg"
                alt="GreenBox"
                className="w-11 h-11 rounded-xl bg-white p-0.5 object-contain"
              />
              <div>
                <div className="font-display font-extrabold text-xl text-white">GreenBox</div>
                <div className="text-xs text-[#DEEEB5]">Từ nông trang đến bàn ăn • Farm to Table</div>
              </div>
            </div>
            <p className="text-xs text-[#F5F0E6]/80 max-w-md leading-relaxed">
              Dịch vụ cung cấp gói rau củ an toàn định kỳ theo quy trình VietGAP (TCVN 11892-1:2017), kết nối trực tiếp vùng trồng Đắk Lắk & Củ Chi đến căn hộ và trường mầm non tại TP.HCM.
            </p>

            {/* Social Media Icons (Facebook, Zalo OA, Instagram, TikTok) */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook GreenBox"
                title="Facebook GreenBox"
                className="w-9 h-9 rounded-full bg-white/12 hover:bg-[#FFCE49] hover:text-[#006543] text-white flex items-center justify-center transition"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V22h3.3z" />
                </svg>
              </a>
              <a
                href="https://zalo.me"
                target="_blank"
                rel="noreferrer"
                aria-label="Zalo OA GreenBox"
                title="Zalo OA GreenBox"
                className="px-3 h-9 rounded-full bg-white/12 hover:bg-[#FFCE49] hover:text-[#006543] text-white flex items-center justify-center text-[11px] font-extrabold tracking-tight transition"
              >
                Zalo
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram GreenBox"
                title="Instagram GreenBox"
                className="w-9 h-9 rounded-full bg-white/12 hover:bg-[#FFCE49] hover:text-[#006543] text-white flex items-center justify-center transition"
              >
                <svg className="w-4 h-4 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
                </svg>
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok GreenBox"
                title="TikTok GreenBox"
                className="w-9 h-9 rounded-full bg-white/12 hover:bg-[#FFCE49] hover:text-[#006543] text-white flex items-center justify-center transition"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z" />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#FFCE49] mb-3">
              Điều hướng nhanh
            </h4>
            <ul className="space-y-2 text-xs text-[#F5F0E6]/85">
              <li><a href="#services" className="hover:text-white transition">Dịch vụ GreenBox</a></li>
              <li><a href="#order" className="hover:text-white transition">Tùy chỉnh phần rau của bạn</a></li>
              <li><a href="#tracking" className="hover:text-white transition">Tra cứu hành trình đơn hàng</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#FFCE49] mb-3">
              Khu vực phục vụ
            </h4>
            <p className="text-xs text-[#F5F0E6]/85 leading-relaxed">
              Vinhomes Central Park • Masteri Thảo Điền • Sky Garden Phú Mỹ Hưng • Sunrise City và hệ thống trường mầm non TP.HCM.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F5F0E6]/70">
          <div>© 2026 GreenBox Vietnam — Dịch vụ cung ứng rau sạch định kỳ Farm-to-Table</div>
          <button
            onClick={resetDemo}
            className="inline-flex items-center gap-1.5 text-[#F5F0E6]/70 hover:text-white transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Làm mới dữ liệu mẫu
          </button>
        </div>
      </div>
    </footer>
  );
}
