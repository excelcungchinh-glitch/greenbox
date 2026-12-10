import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ToastStack } from './components/ui/ToastStack';
import { GmailLoginModal } from './components/ui/GmailLoginModal';
import { CheckoutDrawer } from './components/b2c/CheckoutDrawer';
import { GreenboxLanding } from './features/onepage/GreenboxLanding';

export default function App() {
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
