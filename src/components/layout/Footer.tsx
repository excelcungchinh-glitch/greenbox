import { Clock, PhoneCall, RotateCcw, ShieldCheck } from 'lucide-react';
import { useGreenboxStore } from '../../store/useGreenboxStore';

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    href: 'https://facebook.com',
    dot: 'bg-[#1877F2]',
    icon: (
      <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
        <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V22h3.3z" />
      </svg>
    ),
  },
  {
    name: 'Zalo OA',
    href: 'https://zalo.me',
    dot: 'bg-[#0068FF]',
    icon: <span className="text-[9px] font-black tracking-tighter">Zalo</span>,
  },
  {
    name: 'Instagram',
    href: 'https://instagram.com',
    dot: 'bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]',
    icon: (
      <svg className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2.2" viewBox="0 0 24 24">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
      </svg>
    ),
  },
  {
    name: 'TikTok',
    href: 'https://tiktok.com',
    dot: 'bg-black/80',
    icon: (
      <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z" />
      </svg>
    ),
  },
];

export function Footer() {
  const resetDemo = useGreenboxStore((s) => s.resetDemo);

  return (
    <footer className="no-print bg-gradient-to-b from-[#07291B] to-[#004D33] text-[#F5F0E6] mt-16 pt-16 pb-24 sm:pb-10 px-5 sm:px-8 relative overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-[#4BA83B]/15 blur-3xl"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-12 border-b border-white/12">
          {/* Brand Column */}
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src="images/logo-greenbox.jpeg"
                alt="GreenBox"
                className="w-12 h-12 rounded-xl bg-white p-0.5 object-contain shadow-md"
              />
              <div>
                <div className="font-display font-extrabold text-xl text-white">GreenBox</div>
                <div className="text-xs text-[#DEEEB5]">Từ nông trang đến bàn ăn • Farm to Table</div>
              </div>
            </div>

            <p className="text-xs text-[#F5F0E6]/80 max-w-md leading-relaxed">
              Dịch vụ cung cấp gói rau củ an toàn định kỳ theo quy trình VietGAP (TCVN 11892-1:2017), kết nối trực tiếp vùng trồng liên kết Đắk Lắk và hệ thống nông trại đạt chuẩn đến từng gia đình hiện đại, trường học, nhà hàng và bếp ăn doanh nghiệp tại TP.HCM.
            </p>

            {/* Dark Botanical Glassmorphic Social Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 text-[#F5F0E6] text-xs font-semibold hover:-translate-y-0.5 transition-all"
                >
                  <span className={`w-6 h-6 rounded-full ${s.dot} text-white flex items-center justify-center shrink-0 shadow-xs`}>
                    {s.icon}
                  </span>
                  <span>{s.name}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Contact & Operations Column */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#FFCE49]">
              Liên hệ & Giao hàng
            </h4>
            <div className="space-y-2.5 text-xs text-[#F5F0E6]/85">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-3.5 h-3.5 text-[#FFCE49] shrink-0" />
                <span>Hotline / Zalo OA: <strong className="text-white">1900 6868</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#FFCE49] shrink-0" />
                <span>Giao sáng: <strong className="text-white">05:30 – 09:00 hằng ngày</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FFCE49] shrink-0" />
                <span>Chuẩn VietGAP • TCVN 11892-1:2017</span>
              </div>
            </div>
          </div>

          {/* Coverage Column */}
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

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F5F0E6]/65">
          <div>© 2026 GreenBox Vietnam — Dịch vụ cung ứng rau củ an toàn định kỳ Farm-to-Table</div>
          <button
            onClick={resetDemo}
            className="inline-flex items-center gap-1.5 text-[#F5F0E6]/65 hover:text-white transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Làm mới dữ liệu mẫu
          </button>
        </div>
      </div>
    </footer>
  );
}
