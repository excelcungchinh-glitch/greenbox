import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../../data/greenboxData';
import { CART_ADDONS, useGreenboxStore } from '../../store/useGreenboxStore';

const NAV_LINKS = [
  { id: 'services', href: '#services', label: 'Dịch vụ' },
  { id: 'order', href: '#order', label: 'Sản phẩm & Đặt hộp' },
  { id: 'b2b-banner', href: '#b2b-banner', label: 'Đối tác B2B' },
  { id: 'tracking', href: '#tracking', label: 'Theo dõi đơn' },
];

function fmtVND(n: number) {
  return n.toLocaleString('vi-VN') + 'đ';
}

export function Navbar() {
  const setCartOpen = useGreenboxStore((s) => s.setCartOpen);
  const selectedLeafyIds = useGreenboxStore((s) => s.selectedLeafyIds);
  const selectedAddonIds = useGreenboxStore((s) => s.selectedAddonIds);
  const selectedPlanId = useGreenboxStore((s) => s.selectedPlanId);

  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('services');
  const [mobileOpen, setMobileOpen] = useState(false);

  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ?? SUBSCRIPTION_PLANS[0];
  const addonsTotal = selectedAddonIds.reduce(
    (s, id) => s + (CART_ADDONS.find((a) => a.id === id)?.price ?? 0),
    0
  );
  const totalCartItems = 4 + selectedLeafyIds.length + selectedAddonIds.length;
  const totalPrice = plan.priceTotal + addonsTotal;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Auto Scroll-Spy with IntersectionObserver
  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.id);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.3, 0.6] }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`no-print sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'py-2 px-3 sm:px-6'
          : 'py-0 px-0 border-b border-[#006543]/10 bg-[#F5F0E6]/88 backdrop-blur-lg'
      }`}
    >
      <div
        className={`max-w-7xl mx-auto transition-all duration-300 flex items-center justify-between gap-3 ${
          scrolled
            ? 'px-4 sm:px-6 py-2 rounded-full bg-white/88 backdrop-blur-xl shadow-xl shadow-[#07291B]/8 border border-[#006543]/12'
            : 'px-5 sm:px-8 py-3'
        }`}
      >
        {/* Official Logo */}
        <a href="#top" className="flex items-center gap-2.5 shrink-0">
          <img
            src="images/logo-greenbox.jpeg"
            alt="GreenBox"
            className="h-10 w-10 rounded-xl object-contain bg-white p-0.5 shadow-xs border border-[#006543]/10"
          />
          <div className="leading-none">
            <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-[#006543]">
              Green<span className="text-[#4BA83B]">Box</span>
            </span>
            <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-[#72371E] mt-0.5">
              Farm to Table
            </span>
          </div>
        </a>

        {/* Desktop Scroll-Spy Navigation */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#F5F0E6]/80 p-1 rounded-full border border-[#006543]/10">
          {NAV_LINKS.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setActiveSection(item.id)}
                className={`relative px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  active ? 'text-white' : 'text-[#07291B]/75 hover:text-[#006543]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-scrollspy-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#006543] shadow-xs"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Right Cart Button (Exact Count + Live Price + Spring Pop) & Mobile Menu Toggle */}
        <div className="flex items-center gap-2">
          <motion.button
            key={totalCartItems}
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 22 }}
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-[#006543] hover:bg-[#07291B] text-white text-xs font-bold shadow-gb transition"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#FFCE49]" />
            <span className="hidden sm:inline font-mono tabular-nums">{fmtVND(totalPrice)}</span>
            <span className="px-1.5 py-0.5 rounded-full bg-white text-[#006543] font-mono text-[11px] font-extrabold tabular-nums">
              {totalCartItems}
            </span>
          </motion.button>

          <button
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Mở menu"
            className="lg:hidden w-9 h-9 rounded-full bg-white border border-[#006543]/15 text-[#006543] flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Glass Menu Sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="lg:hidden mt-2 mx-3 p-3 rounded-2xl bg-white/95 backdrop-blur-xl border border-[#006543]/15 shadow-2xl flex flex-col gap-1"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-4 py-2.5 rounded-xl text-sm font-bold transition ${
                  activeSection === item.id
                    ? 'bg-[#E2EFDC] text-[#006543]'
                    : 'text-[#07291B] hover:bg-[#F5F0E6]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
