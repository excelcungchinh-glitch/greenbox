import { motion } from 'framer-motion';
import { QrCode, School, ShoppingBag, Sprout, UserCheck } from 'lucide-react';
import { useGreenboxStore } from '../../store/useGreenboxStore';
import type { PortalMode } from '../../types/greenbox';

const CUSTOMER_TABS: { id: PortalMode; label: string; shortLabel: string }[] = [
  { id: 'b2c', label: 'Menu Hộp 70/30', shortLabel: 'Menu' },
  { id: 'member', label: 'Hội Viên', shortLabel: 'Hội viên' },
  { id: 'trace', label: 'Truy Xuất QR', shortLabel: 'QR' },
  { id: 'b2b', label: 'B2B Trường Học', shortLabel: 'B2B' },
];

export function Navbar() {
  const portal = useGreenboxStore((s) => s.portal);
  const setPortal = useGreenboxStore((s) => s.setPortal);
  const setCartOpen = useGreenboxStore((s) => s.setCartOpen);
  const selectedLeafyIds = useGreenboxStore((s) => s.selectedLeafyIds);

  return (
    <header className="no-print sticky top-0 z-40 bg-white/90 backdrop-blur-lg border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <button
          onClick={() => setPortal('b2c')}
          className="flex items-center gap-2.5 text-left shrink-0"
        >
          <div className="w-8 h-8 rounded-xl bg-[#0F7C39] text-white flex items-center justify-center">
            <Sprout className="w-4 h-4" />
          </div>
          <span className="font-display font-extrabold text-lg tracking-tight text-[#0B2416]">
            GREEN<span className="text-[#0F7C39]">BOX</span>
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-1">
          {CUSTOMER_TABS.map((tab) => {
            const active = portal === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setPortal(tab.id)}
                className={`relative px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                  active ? 'text-[#0F7C39]' : 'text-slate-500 hover:text-[#0B2416]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#EAF6EE]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {portal === 'ops' && (
            <button
              onClick={() => setPortal('b2c')}
              className="px-3.5 py-2 rounded-full bg-slate-100 text-[#0B2416] text-xs font-bold hover:bg-slate-200 transition"
            >
              ← Trang chủ
            </button>
          )}
          <button
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0B2416] hover:bg-[#0F7C39] text-white text-xs font-bold transition"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Giỏ hộp</span>
            <span className="font-mono text-[#84CC16]">{4 + selectedLeafyIds.length}</span>
          </button>
        </div>
      </div>

      {/* Mobile Subnav */}
      <div className="md:hidden border-t border-slate-100 px-2 py-1.5 flex items-center justify-around bg-white">
        {CUSTOMER_TABS.map((tab) => {
          const active = portal === tab.id;
          const Icon =
            tab.id === 'b2c'
              ? Sprout
              : tab.id === 'member'
              ? UserCheck
              : tab.id === 'trace'
              ? QrCode
              : School;
          return (
            <button
              key={tab.id}
              onClick={() => setPortal(tab.id)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold ${
                active ? 'bg-[#EAF6EE] text-[#0F7C39]' : 'text-slate-500'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
