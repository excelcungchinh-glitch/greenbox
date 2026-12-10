import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Mail, ShieldCheck, X } from 'lucide-react';
import { useGreenboxStore } from '../../store/useGreenboxStore';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function GmailLoginModal() {
  const isOpen = useGreenboxStore((s) => s.isLoginModalOpen);
  const setOpen = useGreenboxStore((s) => s.setLoginModalOpen);
  const loginWithEmail = useGreenboxStore((s) => s.loginWithEmail);

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_REGEX.test(trimmed)) {
      setError('Vui lòng nhập địa chỉ Gmail hợp lệ (VD: tenban@gmail.com)');
      return;
    }
    setError('');
    loginWithEmail(trimmed);
    setEmail('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Đăng nhập bằng Gmail"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="no-print fixed inset-0 z-50 bg-[#07291B]/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#F5F0E6] border border-[#006543]/18 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-5 bg-[#006543] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-[#FFCE49]" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-lg leading-tight">
                    Đăng nhập bằng Gmail
                  </h3>
                  <p className="text-xs text-[#DEEEB5]">Chỉ cần email hợp lệ — không cần mật khẩu</p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Đóng"
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#07291B]">
                  Địa chỉ Gmail của bạn
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#006543] absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    autoFocus
                    placeholder="vidu.khachhang@gmail.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-[#006543]/20 focus:border-[#006543] outline-none text-sm font-medium text-[#07291B]"
                  />
                </div>
                {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
              </div>

              {/* Quick Demo Email Chips */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-[#594D35] font-medium">Điền nhanh demo:</span>
                {['khachhang.greenbox@gmail.com', 'minhthu.nguyen@gmail.com'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setEmail(sample);
                      setError('');
                    }}
                    className="px-2.5 py-1 rounded-full bg-white hover:bg-[#E2EFDC] border border-[#006543]/15 text-[#006543] font-semibold transition"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[#006543]/12 space-y-1.5 text-xs text-[#594D35]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#006543] shrink-0" />
                  <span>Tự động gửi <strong>Email xác nhận đơn hàng</strong> kèm bảng định lượng rau.</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#006543] shrink-0" />
                  <span>Lưu lịch sử đơn hàng & theo dõi hành trình xe lạnh Đắk Lắk → TP.HCM.</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#006543] hover:bg-[#07291B] text-white font-bold text-sm shadow-gb transition flex items-center justify-center gap-2"
              >
                <span>Tiếp tục với Gmail</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
