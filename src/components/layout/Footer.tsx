import { RotateCcw } from 'lucide-react';
import { useGreenboxStore } from '../../store/useGreenboxStore';

export function Footer() {
  const resetDemo = useGreenboxStore((s) => s.resetDemo);

  return (
    <footer className="no-print bg-[#006543] text-[#F5F0E6] mt-20 pt-12 pb-24 sm:pb-10 px-5 sm:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/15">
          <div className="space-y-3 lg:col-span-2">
            <div className="flex items-center gap-3">
              <img
                src="images/logo-greenbox.jpeg"
                alt="GreenBox"
                className="w-11 h-11 rounded-xl bg-white p-0.5 object-contain"
              />
              <div>
                <div className="font-display font-extrabold text-xl text-white">GreenBox</div>
                <div className="text-xs text-[#DEEEB5]">Từ nông trang đến bàn ăn • Farm to Table</div>
              </div>
            </div>
            <p className="text-xs text-[#F5F0E6]/80 max-w-md leading-relaxed">
              Dịch vụ cung cấp gói rau củ an toàn định kỳ theo quy trình VietGAP (TCVN 11892-1:2017), kết nối trực tiếp vùng trồng Đắk Lắk & Củ Chi đến căn hộ và trường mầm non tại TP.HCM.
            </p>
          </div>

          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#FFCE49] mb-3">
              Điều hướng nhanh
            </h4>
            <ul className="space-y-2 text-xs text-[#F5F0E6]/85">
              <li><a href="#services" className="hover:text-white transition">Dịch vụ GreenBox</a></li>
              <li><a href="#order" className="hover:text-white transition">Danh sách sản phẩm & Đặt hộp</a></li>
              <li><a href="#tracking" className="hover:text-white transition">Tra cứu hành trình đơn hàng</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#FFCE49] mb-3">
              Khu vực phục vụ
            </h4>
            <p className="text-xs text-[#F5F0E6]/85 leading-relaxed">
              Vinhomes Central Park • Masteri Thảo Điền • Sky Garden Phú Mỹ Hưng • Sunrise City và hệ thống trường mầm non TP.HCM.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F5F0E6]/70">
          <div>© 2026 GreenBox Vietnam — Dịch vụ cung ứng rau sạch định kỳ Farm-to-Table</div>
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
