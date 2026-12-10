import { useEffect } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ToastStack } from './components/ui/ToastStack';
import { GmailLoginModal } from './components/ui/GmailLoginModal';
import { CheckoutDrawer } from './components/b2c/CheckoutDrawer';
import { GreenboxLanding } from './features/onepage/GreenboxLanding';
import { useGreenboxStore } from './store/useGreenboxStore';
import { parseTrackedOrderFromUrl } from './utils/sendOrderEmail';

export default function App() {
  const importTrackedOrder = useGreenboxStore((s) => s.importTrackedOrder);
  const setSelectedOrderId = useGreenboxStore((s) => s.setSelectedOrderId);
  const setActiveTab = useGreenboxStore((s) => s.setActiveTab);
  const pushToast = useGreenboxStore((s) => s.pushToast);

  useEffect(() => {
    const tracked = parseTrackedOrderFromUrl();
    if (!tracked) return;

    if (tracked.order) {
      importTrackedOrder(tracked.order);
      pushToast(`Đang mở hành trình đơn #${tracked.trackId} từ Email xác nhận`, 'success');
    } else {
      setSelectedOrderId(tracked.trackId);
      setActiveTab('tracking');
      pushToast(`Đang tra cứu đơn #${tracked.trackId}`, 'info');
    }

    // Dọn URL cho gọn sau khi đã nạp đơn vào màn hình Tracking
    if (window.history?.replaceState) {
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, document.title, cleanUrl);
    }
  }, [importTrackedOrder, setSelectedOrderId, setActiveTab, pushToast]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F0E6] text-[#112305]">
      <Navbar />
      <main className="flex-1">
        <GreenboxLanding />
      </main>
      <Footer />
      <CheckoutDrawer />
      <GmailLoginModal />
      <ToastStack />
    </div>
  );
}
