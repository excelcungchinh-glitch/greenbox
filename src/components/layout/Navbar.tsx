import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Leaf,
  LogOut,
  Mail,
  Menu,
  PackageSearch,
  ShoppingBag,
  Sprout,
  Store,
  X,
} from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../../data/greenboxData';
import { CART_ADDONS, useGreenboxStore } from '../../store/useGreenboxStore';
import type { ActiveTab } from '../../types/greenbox';

const TAB_ITEMS: { id: ActiveTab; label: string; sub: string; icon: typeof Leaf; highlight?: boolean }[] = [
  { id: 'about', label: 'Về GreenBox', sub: 'Dịch vụ • Cam kết • Năng lực', icon: Leaf },
  { id: 'shop', label: 'Đặt hộp rau', sub: '4 Gói hộp & Tùy chỉnh', icon: Store },
  { id: 'garden', label: 'Vườn rau gia đình', sub: 'Bạn chọn rau – GreenBox trồng', icon: Sprout, highlight: true },
  { id: 'tracking', label: 'Tra cứu đơn', sub: 'Lộ trình Đắk Lắk → HCM', icon: PackageSearch },
];

function fmtVND(n: number) {
  return n.toLocaleString('vi-VN') + 'đ';
}

export function Navbar() {
  const activeTab = useGreenboxStore((s) => s.activeTab);
  const setActiveTab = useGreenboxStore((s) => s.setActiveTab);
  const userEmail = useGreenboxStore((s) => s.userEmail);
  const setLoginModalOpen = useGreenboxStore((s) => s.setLoginModalOpen);
  const logout = useGreenboxStore((s) => s.logout);
  const orders = useGreenboxStore((s) => s.orders);

  const setCartOpen = useGreenboxStore((s) => s.setCartOpen);
  const selectedLeafyIds = useGreenboxStore((s) => s.selectedLeafyIds);
  const selectedAddonIds = useGreenboxStore((s) => s.selectedAddonIds);
  const selectedPlanId = useGreenboxStore((s) => s.selectedPlanId);

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ?? SUBSCRIPTION_PLANS[0];
  const addonsTotal = selectedAddonIds.reduce(
    (s, id) => s + (CART_ADDONS.find((a) => a.id === id)?.price ?? 0),
    0
  );
  const totalCartItems = plan.baseCount + selectedLeafyIds.length + selectedAddonIds.length;
  const totalPrice = plan.priceTotal + addonsTotal;

  const myOrdersCount = userEmail
    ? orders.filter((o) => o.customerEmail.toLowerCase() === userEmail.toLowerCase()).length
    : 0;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`no-print sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'py-2 px-3 sm:px-6'
          : 'py-0 px-0 border-b border-[#006543]/10 bg-[#F5F0E6]/92 backdrop-blur-lg'
      }`}
    >
      <div
        className={`max-w-7xl mx-auto transition-all duration-300 flex items-center justify-between gap-2.5 ${
          scrolled
            ? 'px-4 sm:px-6 py-2 rounded-full bg-white/92 backdrop-blur-xl shadow-xl shadow-[#07291B]/8 border border-[#006543]/12'
            : 'px-4 sm:px-8 py-3'
        }`}
      >
        {/* Official Logo */}
        <button
          onClick={() => setActiveTab('about')}
          className="flex items-center gap-2.5 shrink-0 text-left"
        >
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
        </button>

        {/* Desktop 4-Tab Switcher (with highlighted 'Vườn rau gia đình') */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#F5F0E6]/90 p-1 rounded-full border border-[#006543]/12">
          {TAB_ITEMS.map((item) => {
            const active = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative px-3.5 py-2 rounded-full text-xs font-bold transition-colors flex items-center gap-1.5 ${
                  active
                    ? 'text-white'
                    : item.highlight
                    ? 'text-[#006543] bg-[#FFCE49]/35 hover:bg-[#FFCE49]/60'
                    : 'text-[#07291B]/75 hover:text-[#006543]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#006543] shadow-xs"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{item.label}</span>
                {item.highlight && !active && (
                  <span className="relative z-10 px-1.5 py-0.5 rounded-full bg-[#E88A24] text-white text-[9px] font-extrabold leading-none">
                    MỚI
                  </span>
                )}
                {item.id === 'tracking' && myOrdersCount > 0 && (
                  <span
                    className={`relative z-10 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-extrabold ${
                      active ? 'bg-[#FFCE49] text-[#07291B]' : 'bg-[#006543] text-white'
                    }`}
                  >
                    {myOrdersCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions: Gmail Login + Cart + Mobile Menu */}
        <div className="flex items-center gap-2">
          {userEmail ? (
            <div className="hidden sm:flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full bg-[#E2EFDC] border border-[#006543]/20 text-xs">
              <span className="w-6 h-6 rounded-full bg-[#006543] text-white font-bold text-[11px] flex items-center justify-center uppercase">
                {userEmail[0]}
              </span>
              <span className="max-w-[110px] truncate font-bold text-[#07291B]" title={userEmail}>
                {userEmail.split('@')[0]}
              </span>
              <button
                onClick={logout}
                title="Đăng xuất Gmail"
                className="p-1 rounded-full hover:bg-white/70 text-[#72371E] transition"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setLoginModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white hover:bg-[#E2EFDC] border border-[#006543]/20 text-[#006543] text-xs font-bold transition"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Gmail</span>
            </button>
          )}

          <motion.button
            key={totalCartItems}
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 22 }}
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#006543] hover:bg-[#07291B] text-white text-xs font-bold shadow-gb transition"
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
            className="lg:hidden mt-2 mx-3 p-3 rounded-2xl bg-white/95 backdrop-blur-xl border border-[#006543]/15 shadow-2xl flex flex-col gap-1.5"
          >
            {TAB_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileOpen(false);
                  }}
                  className={`px-4 py-3 rounded-xl text-left flex items-center justify-between transition ${
                    activeTab === item.id
                      ? 'bg-[#E2EFDC] text-[#006543]'
                      : item.highlight
                      ? 'bg-[#FFCE49]/25 text-[#07291B]'
                      : 'text-[#07291B] hover:bg-[#F5F0E6]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-[#006543]" />
                    <div>
                      <div className="text-sm font-bold flex items-center gap-1.5">
                        {item.label}
                        {item.highlight && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#E88A24] text-white text-[9px] font-extrabold">
                            MỚI
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] opacity-75">{item.sub}</div>
                    </div>
                  </div>
                  {item.id === 'tracking' && myOrdersCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#006543] text-white text-[11px] font-mono font-bold">
                      {myOrdersCount} đơn
                    </span>
                  )}
                </button>
              );
            })}

            <div className="pt-2 mt-1 border-t border-[#006543]/10">
              {userEmail ? (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F5F0E6] text-xs">
                  <span className="font-bold text-[#07291B] truncate">{userEmail}</span>
                  <button onClick={logout} className="text-[#72371E] font-bold shrink-0 ml-2">
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    setLoginModalOpen(true);
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#006543] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" /> Đăng nhập bằng Gmail (không cần mật khẩu)
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
