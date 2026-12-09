import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ToastStack } from './components/ui/ToastStack';
import { CheckoutDrawer } from './components/b2c/CheckoutDrawer';
import { B2CStorefront } from './features/b2c/B2CStorefront';
import { MemberPortal } from './features/member/MemberPortal';
import { QrPassportPortal } from './features/trace/QrPassportPortal';
import { B2BPortal } from './features/b2b/B2BPortal';
import { OpsControlTower } from './features/ops/OpsControlTower';
import { LOT_PASSPORTS } from './data/greenboxData';
import { useGreenboxStore } from './store/useGreenboxStore';
import type { PortalMode } from './types/greenbox';

export default function App() {
  const portal = useGreenboxStore((s) => s.portal);
  const setPortal = useGreenboxStore((s) => s.setPortal);
  const setLotCode = useGreenboxStore((s) => s.setLotCode);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab') as PortalMode | null;
    const modeParam = params.get('mode') as PortalMode | null;
    const lotParam = params.get('lot');

    if (lotParam && LOT_PASSPORTS.some((l) => l.code === lotParam)) {
      setLotCode(lotParam);
    }
    const target = modeParam ?? tabParam;
    if (target && ['b2c', 'member', 'trace', 'b2b', 'ops'].includes(target)) {
      setPortal(target);
    }
  }, [setLotCode, setPortal]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        setPortal(portal === 'ops' ? 'b2c' : 'ops');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [portal, setPortal]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF7] text-[#0B2416]">
      <Navbar />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={portal}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
          >
            {portal === 'b2c' && <B2CStorefront />}
            {portal === 'member' && <MemberPortal />}
            {portal === 'trace' && <QrPassportPortal />}
            {portal === 'b2b' && <B2BPortal />}
            {portal === 'ops' && <OpsControlTower />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
      <CheckoutDrawer />
      <ToastStack />
    </div>
  );
}
