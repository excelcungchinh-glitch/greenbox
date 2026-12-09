import { ShoppingBag } from 'lucide-react';
import { useGreenboxStore } from '../../store/useGreenboxStore';

const NAV_LINKS = [
  { href: '#services', label: 'Dịch vụ' },
  { href: '#order', label: 'Sản phẩm & Đặt hộp' },
  { href: '#tracking', label: 'Theo dõi đơn hàng' },
];

export function Navbar() {
  const setCartOpen = useGreenboxStore((s) => s.setCartOpen);
  const selectedLeafyIds = useGreenboxStore((s) => s.selectedLeafyIds);

  return (
    <header className="no-print sticky top-0 z-40 bg-[#F5F0E6]/92 backdrop-blur-lg border-b border-[#006543]/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-18 py-2.5 flex items-center justify-between gap-4">
        {/* Official GreenBox Logo from Team Presentation */}
        <a href="#top" className="flex items-center gap-2.5 shrink-0">
          <img
            src="images/logo-greenbox.jpeg"
            alt="GreenBox Logo"
            className="h-11 w-11 rounded-xl object-contain bg-white p-0.5 shadow-xs border border-[#006543]/10"
          />
          <div className="leading-none">
            <span className="font-display font-extrabold text-xl tracking-tight text-[#006543]">
              Green<span className="text-[#4BA83B]">Box</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#72371E] mt-0.5">
              Farm to Table
            </span>
          </div>
        </a>

        {/* Single-Page Smooth Scroll Anchor Links */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-4 py-2 rounded-full text-sm font-semibold text-[#112305]/80 hover:text-[#006543] hover:bg-[#E2EFDC]/70 transition"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <a
            href="#order"
            className="hidden sm:inline-flex px-4 py-2.5 rounded-full bg-[#006543] hover:bg-[#0A3D28] text-white text-xs font-bold shadow-gb transition"
          >
            Đặt hộp ngay
          </a>
          <button
            onClick={() => setCartOpen(true)}
            aria-label="Mở giỏ hộp"
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-white hover:bg-[#E2EFDC] text-[#006543] border border-[#006543]/15 text-xs font-bold transition shadow-xs"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="font-mono font-extrabold">{4 + selectedLeafyIds.length}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
