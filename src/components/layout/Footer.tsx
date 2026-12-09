import { RotateCcw } from 'lucide-react';
import { useGreenboxStore } from '../../store/useGreenboxStore';

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    href: 'https://facebook.com',
    bg: 'hover:border-[#1877F2]/40 hover:bg-white',
    icon: (
      <span className="w-6 h-6 rounded-full bg-[#1877F2] text-white flex items-center justify-center shrink-0">
        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
          <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V22h3.3z" />
        </svg>
      </span>
    ),
  },
  {
    name: 'Zalo OA',
    href: 'https://zalo.me',
    bg: 'hover:border-[#0068FF]/40 hover:bg-white',
    icon: (
      <span className="w-6 h-6 rounded-full bg-[#0068FF] text-white flex items-center justify-center text-[9px] font-black shrink-0">
        Zalo
      </span>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://instagram.com',
    bg: 'hover:border-pink-400/40 hover:bg-white',
    icon: (
      <span
        className="w-6 h-6 rounded-full text-white flex items-center justify-center shrink-0"
        style={{ background: 'linear-gradient(135deg, #f9ce34, #ee2a7b, #6228d7)' }}
      >
        <svg className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2.2" viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
        </svg>
      </span>
    ),
  },
  {
    name: 'TikTok',
    href: 'https://tiktok.com',
    bg: 'hover:border-slate-900/40 hover:bg-white',
    icon: (
      <span className="w-6 h-6 rounded-full bg-[#111827] text-white flex items-center justify-center shrink-0">
        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z" />
        </svg>
      </span>
    ),
  },
];

export function Footer() {
  const resetDemo = useGreenboxStore((s) => s.resetDemo);

  return (
    <footer className="no-print bg-[#006543] text-[#F5F0E6] mt-20 pt-14 pb-24 sm:pb-10 px-5 sm:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-white/15">
          {/* Brand Column */}
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src="images/logo-greenbox.jpeg"
                alt="GreenBox"
                className="w-12 h-12 rounded-xl bg-white p-0.5 object-contain shadow-sm"
              />
              <div>
                <div className="font-display font-extrabold text-xl text-white">GreenBox</div>
                <div className="text-xs text-[#DEEEB5]">Từ nông trang đến bàn ăn • Farm to Table</div>
              </div>
            </div>

            <p className="text-xs text-[#F5F0E6]/85 max-w-md leading-relaxed">
              Dịch vụ cung cấp gói rau củ an toàn định kỳ theo quy trình VietGAP (TCVN 11892-1:2017), kết nối trực tiếp vùng trồng liên kết Đắk Lắk và hệ thống nông trại đạt chuẩn đến từng gia đình hiện đại, trường học, nhà hàng và bếp ăn doanh nghiệp tại TP.HCM.
            </p>

            {/* Upgraded Brand-Colored Pill Social Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full bg-white/95 text-[#112305] border border-white/20 text-xs font-bold shadow-sm hover:-translate-y-0.5 transition-all ${s.bg}`}
                >
                  {s.icon}
                  <span>{s.name}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#FFCE49] mb-3.5">
              Khám phá GreenBox
            </h4>
            <ul className="space-y-2.5 text-xs text-[#F5F0E6]/85">
              <li><a href="#services" className="hover:text-white transition">Dịch vụ & Quy trình VietGAP</a></li>
              <li><a href="#order" className="hover:text-white transition">Tùy chỉnh phần rau của bạn</a></li>
              <li><a href="#b2b-banner" className="hover:text-white transition">Cung ứng Đối tác Doanh nghiệp (B2B)</a></li>
              <li><a href="#tracking" className="hover:text-white transition">Tra cứu hành trình đơn & QR</a></li>
            </ul>
          </div>

          {/* Service Coverage Column */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#FFCE49]">
              Khu vực phục vụ tại TP.HCM
            </h4>
            <div className="space-y-2 text-xs text-[#F5F0E6]/85 leading-relaxed">
              <div>
                <strong className="text-white">Giao gói định kỳ (B2C):</strong> TP. Thủ Đức, Quận 1, Quận 3, Quận 4, Quận 7, Bình Thạnh, Phú Nhuận & Tân Bình.
              </div>
              <div>
                <strong className="text-white">Cung ứng đối tác (B2B):</strong> Phủ sóng toàn TP.HCM cho Trường học, Nhà hàng, Khách sạn, Chuỗi F&B và Bếp ăn doanh nghiệp.
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F5F0E6]/70">
          <div>© 2026 GreenBox Vietnam — Dịch vụ cung ứng rau củ an toàn định kỳ Farm-to-Table</div>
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
