import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChefHat,
  FileCheck2,
  Gift,
  MapPin,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import {
  BASE_ITEMS_70,
  LEAFY_ITEMS_30,
  LOT_PASSPORTS,
  SUBSCRIPTION_PLANS,
  generateDynamicMeals,
} from '../../data/greenboxData';
import { CART_ADDONS, useGreenboxStore } from '../../store/useGreenboxStore';
import { ProduceQuickViewModal } from '../../components/ui/ProduceQuickViewModal';
import type { ProduceItem } from '../../types/greenbox';

function fmtVND(n: number) {
  return n.toLocaleString('vi-VN') + 'đ';
}

const SERVICE_PILLARS = [
  {
    tag: '01 • Nguồn gốc minh bạch',
    title: 'Vùng trồng liên kết Đắk Lắk & Nông trại VietGAP',
    desc: 'Canh tác theo quy trình VietGAP TCVN 11892-1:2017, có nhật ký đồng ruộng và kiểm soát chất lượng trực tiếp từ vườn.',
    image: 'images/farm-diary.jpeg',
  },
  {
    tag: '02 • Chuỗi tươi 24 giờ',
    title: 'Thu hoạch theo đơn, không tồn kệ',
    desc: 'Chỉ cắt vườn khi khách hàng đã chốt lịch giao. Giữ mát chuỗi lạnh 10–15°C từ nông trang đến tận tay người dùng.',
    image: 'images/farm-harvest-team.jpeg',
  },
  {
    tag: '03 • Tiện lợi & An tâm',
    title: 'Đổi món mỗi tuần, truy xuất QR từng lô',
    desc: 'Linh hoạt đổi rau xanh theo khẩu vị, tạm dừng 1 chạm khi đi vắng và quét QR xem phiếu test nhanh & QUATEST 3.',
    image: 'images/hero-box.jpg',
  },
];

const TRACKING_STEPS = [
  { title: 'Đã tiếp nhận & Chốt đơn', time: 'Trước 12:00 D-2', detail: 'Hệ thống gửi lệnh thu hoạch trực tiếp về vùng trồng liên kết.' },
  { title: 'Thu hoạch tại vùng trồng Đắk Lắk', time: '15:30 D-1', detail: 'Kiểm định nhanh tại vườn, đóng thùng mát lên xe lạnh đêm.' },
  { title: 'Cắt rau ăn liền & Test nhanh BVTV', time: '03:00 sáng D', detail: '100% lô rau xanh test nhanh dư lượng BVTV/Nitrat âm tính.' },
  { title: 'Đóng hộp tiêu chuẩn & Dán tem QR', time: '04:30 sáng D', detail: 'Kiểm nhiệt kho mát 12.4°C, niêm phong mã lô truy xuất.' },
  { title: 'Giao tận nơi theo tuyến TP.HCM', time: '06:30 sáng D', detail: 'Bàn giao đúng hẹn kèm gói hành ngò ớt tặng miễn phí.' },
];

export function GreenboxLanding() {
  const selectedPlanId = useGreenboxStore((s) => s.selectedPlanId);
  const setPlan = useGreenboxStore((s) => s.setPlan);
  const selectedClusterId = useGreenboxStore((s) => s.selectedClusterId);
  const setCluster = useGreenboxStore((s) => s.setCluster);
  const clusters = useGreenboxStore((s) => s.clusters);
  const selectedLeafyIds = useGreenboxStore((s) => s.selectedLeafyIds);
  const toggleOrSwapLeafy = useGreenboxStore((s) => s.toggleOrSwapLeafy);
  const swappedBaseMap = useGreenboxStore((s) => s.swappedBaseMap);
  const swapBaseItem = useGreenboxStore((s) => s.swapBaseItem);
  const selectedAddonIds = useGreenboxStore((s) => s.selectedAddonIds);
  const setCartOpen = useGreenboxStore((s) => s.setCartOpen);
  const orders = useGreenboxStore((s) => s.orders);
  const memberTrackingStep = useGreenboxStore((s) => s.memberTrackingStep);
  const advanceMemberTracking = useGreenboxStore((s) => s.advanceMemberTracking);
  const isNextWeekPaused = useGreenboxStore((s) => s.isNextWeekPaused);
  const toggleNextWeekPaused = useGreenboxStore((s) => s.toggleNextWeekPaused);

  const [quickViewItem, setQuickViewItem] = useState<ProduceItem | null>(null);
  const [searchCode, setSearchCode] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(orders[0]?.id ?? 'GB-8841');
  const [labModalOpen, setLabModalOpen] = useState(false);

  // Auto-focus newest order whenever a new order is placed!
  useEffect(() => {
    if (orders[0]?.id) {
      setSelectedOrderId(orders[0].id);
    }
  }, [orders]);

  useEffect(() => {
    if (!labModalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLabModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [labModalOpen]);

  const currentPlan = SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ?? SUBSCRIPTION_PLANS[0];
  const currentCluster = clusters.find((c) => c.id === selectedClusterId) ?? clusters[2];
  const clusterUnlocked = currentCluster.orders >= currentCluster.target;
  const dynamicMeals = generateDynamicMeals(selectedLeafyIds);

  const addonsTotal = selectedAddonIds.reduce(
    (s, id) => s + (CART_ADDONS.find((a) => a.id === id)?.price ?? 0),
    0
  );
  const displayTotal = currentPlan.priceTotal + addonsTotal;

  const trackedOrder =
    orders.find((o) => o.id.toLowerCase() === (searchCode.trim() || selectedOrderId).toLowerCase()) ??
    orders[0];

  const mainLot = LOT_PASSPORTS[0];
  const qrUrl =
    typeof window !== 'undefined' && window.location.protocol.startsWith('http')
      ? `${window.location.origin}${window.location.pathname}#tracking`
      : `GREENBOX|ORDER:${trackedOrder?.id ?? 'GB-8841'}|LOT:${mainLot.code}`;

  return (
    <div id="top">
      {/* ================================================================= */}
      {/* SECTION 1: COMMERCIAL BRAND HERO (Synced with Trang's PPTX Slide) */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-16 lg:pt-14 lg:pb-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E2EFDC] text-[#006543] text-xs font-bold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-[#4BA83B]" />
              GREENBOX • FARM TO TABLE
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[52px] font-extrabold text-[#112305] leading-[1.1] tracking-tight">
              Từ nông trang đến bàn ăn —{' '}
              <span className="text-[#006543]">trọn vị xanh cho mỗi bữa cơm nhà.</span>
            </h1>

            <p className="text-[#594D35] text-base sm:text-lg leading-relaxed max-w-xl">
              Dịch vụ cung cấp gói rau củ an toàn định kỳ theo quy trình VietGAP, kết nối trực tiếp vùng trồng liên kết Đắk Lắk và hệ thống nông trại đạt chuẩn đến từng gia đình hiện đại và đối tác doanh nghiệp tại TP.HCM.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3.5">
              <a
                href="#order"
                className="px-7 py-3.5 rounded-full bg-[#006543] hover:bg-[#0A3D28] active:scale-[0.98] text-white text-sm font-bold shadow-gb transition inline-flex items-center gap-2"
              >
                <span>Khám phá & Đặt hộp</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#tracking"
                className="px-6 py-3.5 rounded-full bg-white hover:bg-[#E2EFDC] text-[#006543] border border-[#006543]/20 text-sm font-bold transition"
              >
                Theo dõi đơn hàng
              </a>
            </div>
          </div>

          {/* Editorial Dual-Photo Collage from Official Presentation */}
          <div className="lg:col-span-6 relative">
            <div className="rounded-[28px] overflow-hidden shadow-2xl shadow-[#006543]/15 aspect-[16/11] bg-[#E2EFDC]">
              <img
                src="images/hero-lettuce.jpg"
                alt="Thu hoạch rau sạch GreenBox tại nông trang"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Subtle overlapping farm-diary portrait */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="hidden sm:flex items-center gap-3 bg-white/95 backdrop-blur-md p-2.5 pr-4 rounded-2xl shadow-xl border border-[#006543]/10 absolute -bottom-5 -left-5 max-w-[270px]"
            >
              <img
                src="images/farm-diary.jpeg"
                alt="Nhật ký đồng ruộng GreenBox"
                className="w-14 h-14 rounded-xl object-cover shrink-0"
              />
              <div>
                <div className="text-xs font-extrabold text-[#006543]">Kiểm soát tại vườn</div>
                <div className="text-[11px] text-[#594D35] leading-snug">
                  Nhật ký đồng ruộng & test nhanh 100% lô rau
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 2: SERVICE MARKETING STORYTELLING (#services)             */}
      {/* ================================================================= */}
      <section id="services" className="scroll-mt-20 bg-white py-16 lg:py-20 border-y border-[#006543]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#E88A24] mb-2">
                Dịch vụ GreenBox
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#112305] leading-tight">
                Giải pháp đi chợ hiện đại
                <span className="block">cho gia đình bận rộn</span>
              </h2>
            </div>

            <a
              href="#order"
              className="px-6 py-3.5 rounded-full bg-[#006543] hover:bg-[#0A3D28] active:scale-[0.98] text-white text-xs sm:text-sm font-extrabold tracking-wide shadow-gb transition inline-flex items-center gap-2 self-start md:self-auto shrink-0"
            >
              <span>CHỌN RAU CHO BỮA ĂN CỦA BẠN</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid md:grid-cols-3 gap-7">
            {SERVICE_PILLARS.map((pillar) => (
              <div
                key={pillar.tag}
                className="group rounded-3xl overflow-hidden bg-[#F5F0E6]/65 border border-[#006543]/10 hover:shadow-gb transition-all flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#E2EFDC]">
                  <img
                    src={pillar.image}
                    alt={pillar.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#006543]">
                    {pillar.tag}
                  </div>
                  <h3 className="font-display font-extrabold text-lg text-[#112305]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#594D35] leading-relaxed">{pillar.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Brand Promise Strip (Official PPTX Green #006543 + Gold #FFCE49) */}
          <div className="rounded-3xl bg-[#006543] text-[#F5F0E6] p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6 shadow-gb">
            <div>
              <div className="font-display font-extrabold text-2xl text-[#FFCE49]">Chuẩn VietGAP</div>
              <div className="text-xs text-[#DEEEB5] mt-1">Vùng trồng Đắk Lắk & đối tác đạt chuẩn</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-2xl text-[#FFCE49]">100% Test nhanh</div>
              <div className="text-xs text-[#DEEEB5] mt-1">Âm tính BVTV & Nitrat theo từng lô</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-2xl text-[#FFCE49]">Phủ sóng TP.HCM</div>
              <div className="text-xs text-[#DEEEB5] mt-1">Giao định kỳ B2C & B2B toàn thành phố</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-2xl text-[#FFCE49]">1 Đổi 1 trong 24h</div>
              <div className="text-xs text-[#DEEEB5] mt-1">Hoàn tiền / bù ngay nếu rau dập héo</div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 3: PRODUCT LIST & DIRECT ORDERING (#order)                */}
      {/* ================================================================= */}
      <section id="order" className="scroll-mt-20 max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20 space-y-10">
        {/* Heading + Structured Plan Selector (Trial + Family & Eat-Clean Week/Month/Quarter) */}
        <div className="grid lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-5">
            <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#E88A24] mb-2">
              Danh sách sản phẩm & Đặt hộp
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#112305]">
              Tùy chỉnh phần rau của bạn
            </h2>
            <p className="text-sm text-[#594D35] mt-2">
              Chọn dòng hộp và chu kỳ phù hợp — chiết khấu đến 10% khi đăng ký theo Quý.
            </p>
          </div>

          <div className="lg:col-span-7 bg-white rounded-3xl p-4 sm:p-5 border border-[#006543]/15 shadow-xs space-y-3">
            {/* Row 0: Dùng thử 1 hộp */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F5F0E6]">
              <span className="text-xs font-extrabold text-[#112305]">Trải nghiệm lần đầu</span>
              <button
                onClick={() => setPlan('trial_1w')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                  selectedPlanId === 'trial_1w'
                    ? 'bg-[#006543] text-white shadow-xs'
                    : 'bg-[#F5F0E6] text-[#112305] hover:bg-[#E2EFDC]'
                }`}
              >
                Dùng thử 1 hộp • <span className="font-mono">169.000đ</span>
              </button>
            </div>

            {/* Row 1: Hộp Gia đình trẻ (Tuần / Tháng / Quý) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-display font-bold text-sm text-[#006543]">Hộp Gia đình trẻ</div>
                <div className="text-[11px] text-[#594D35]">3,0 kg/tuần • Đủ 3–4 bữa cơm nhà</div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SUBSCRIPTION_PLANS.filter((p) => p.line === 'family').map((p) => {
                  const active = p.id === selectedPlanId;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setPlan(p.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition border ${
                        active
                          ? 'bg-[#006543] text-white border-[#006543] shadow-xs'
                          : 'bg-[#F5F0E6]/70 text-[#112305] border-transparent hover:border-[#006543]/30'
                      }`}
                    >
                      <span>{p.shortPeriod}: </span>
                      <span className="font-mono">{fmtVND(p.priceTotal)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 2: Hộp "Eat-Clean & Gym" (Tuần / Tháng / Quý) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-[#F5F0E6]">
              <div className="min-w-0">
                <div className="font-display font-bold text-sm text-[#E88A24]">Hộp “Eat-Clean & Gym”</div>
                <div className="text-[11px] text-[#594D35]">2,5 kg/tuần • Giàu xơ, kiểm soát calo</div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SUBSCRIPTION_PLANS.filter((p) => p.line === 'eatclean').map((p) => {
                  const active = p.id === selectedPlanId;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setPlan(p.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition border ${
                        active
                          ? 'bg-[#E88A24] text-white border-[#E88A24] shadow-xs'
                          : 'bg-[#F5F0E6]/70 text-[#112305] border-transparent hover:border-[#E88A24]/40'
                      }`}
                    >
                      <span>{p.shortPeriod}: </span>
                      <span className="font-mono">{fmtVND(p.priceTotal)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 3-Second Apartment Geo-Check Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#006543]/12 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#112305] mr-1">
              <MapPin className="w-4 h-4 text-[#006543]" /> Khu vực giao hàng:
            </span>
            {clusters.map((c) => {
              const active = c.id === selectedClusterId;
              return (
                <button
                  key={c.id}
                  onClick={() => setCluster(c.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                    active
                      ? 'bg-[#006543] text-white'
                      : 'bg-[#F5F0E6] text-[#594D35] hover:bg-[#E2EFDC] hover:text-[#006543]'
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
          <div
            className={`text-xs font-bold shrink-0 ${
              clusterUnlocked ? 'text-[#006543]' : 'text-[#E88A24]'
            }`}
          >
            {clusterUnlocked
              ? `✓ ${currentCluster.deliveryDays} (${currentCluster.deliveryWindow}) • Miễn phí ship (${currentCluster.orders}/${currentCluster.target} hộ)`
              : `✓ ${currentCluster.deliveryDays} • Thiếu ${currentCluster.target - currentCluster.orders} hộ để Freeship cả tòa (${currentCluster.orders}/${currentCluster.target})`}
          </div>
        </div>

        {/* Main 12-Col Product Grid + Sticky Order Summary */}
        <div className="grid lg:grid-cols-12 gap-9 items-start">
          <div className="lg:col-span-8 space-y-10">
            {/* 4 Củ quả nền Đắk Lắk */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <h3 className="font-display text-lg font-extrabold text-[#112305]">
                  4 món củ quả nền — Bảo quản 10 ngày không héo
                </h3>
                <span className="text-xs text-[#72371E] font-medium">Bấm ảnh xem chi tiết • Bấm Đổi nếu không ăn</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {BASE_ITEMS_70.map((item) => {
                  const swappedName = swappedBaseMap[item.id];
                  return (
                    <div key={item.id} className="group bg-white rounded-2xl p-2.5 border border-[#006543]/10 space-y-2.5">
                      <div
                        onClick={() => setQuickViewItem(item)}
                        className="relative aspect-square rounded-xl overflow-hidden bg-[#F5F0E6] cursor-pointer"
                      >
                        <img
                          src={swappedName ? 'images/cachua.jpg' : item.image}
                          alt={swappedName ?? item.shortName}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        {swappedName && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#006543] text-white text-[10px] font-bold">
                            Đã đổi
                          </span>
                        )}
                      </div>
                      <div className="flex items-start justify-between gap-1 px-0.5">
                        <div className="min-w-0">
                          <div className="font-bold text-xs sm:text-sm text-[#112305] truncate">
                            {swappedName ? 'Cà chua bi chùm' : item.shortName}
                          </div>
                          <div className="text-xs text-[#594D35] font-mono">{item.weightLabel}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => swapBaseItem(item.id)}
                          className="text-[11px] font-bold text-[#72371E] hover:text-[#006543] inline-flex items-center gap-1 shrink-0 pt-0.5"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>{swappedName ? 'Hoàn' : 'Đổi'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3 Rau xanh ăn liền Củ Chi */}
            <div>
              <div className="flex items-baseline justify-between mb-4">
                <h3 className="font-display text-lg font-extrabold text-[#112305]">
                  3 món rau xanh ăn liền — Tự chọn đổi món
                </h3>
                <span className="font-mono text-xs font-extrabold text-[#006543]">
                  {selectedLeafyIds.length}/3 đã chọn
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {LEAFY_ITEMS_30.map((item) => {
                  const selected = selectedLeafyIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`group rounded-2xl p-2.5 transition-all bg-white border-2 ${
                        selected
                          ? 'border-[#006543] shadow-gb'
                          : 'border-transparent hover:border-[#006543]/25'
                      }`}
                    >
                      <div
                        onClick={() => setQuickViewItem(item)}
                        className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#F5F0E6] cursor-pointer mb-3"
                      >
                        <img
                          src={item.image}
                          alt={item.shortName}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        {selected && (
                          <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#006543] text-white flex items-center justify-center shadow">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 px-1">
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-[#112305] truncate">
                            {item.shortName}
                          </div>
                          <div className="text-xs text-[#594D35] font-mono">{item.weightLabel}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleOrSwapLeafy(item.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold transition shrink-0 ${
                            selected
                              ? 'bg-[#E2EFDC] text-[#006543]'
                              : 'bg-[#F5F0E6] hover:bg-[#006543] hover:text-white text-[#112305]'
                          }`}
                        >
                          {selected ? 'Đã chọn' : 'Chọn'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Dynamic 3-Meal Strip */}
              <div className="mt-5 p-4 rounded-2xl bg-[#E2EFDC] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                <span className="font-extrabold text-[#006543] inline-flex items-center gap-1.5 shrink-0">
                  <ChefHat className="w-4 h-4" /> Thực đơn gợi ý:
                </span>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedLeafyIds.join('-')}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#112305] font-semibold"
                  >
                    {dynamicMeals.map((m) => (
                      <span key={m.day}>• {m.title.split('•')[0].trim()}</span>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Sticky Order Box */}
          <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white rounded-3xl p-6 border border-[#006543]/15 shadow-xl shadow-[#006543]/8 space-y-5">
              <div className="flex items-baseline justify-between">
                <span className="font-display font-extrabold text-lg text-[#112305]">Hộp của bạn</span>
                <span className="font-mono text-xs text-[#594D35]">{currentPlan.weightLabel} • 7 món</span>
              </div>

              <div className="flex items-center -space-x-2">
                {BASE_ITEMS_70.map((it) => (
                  <img
                    key={it.id}
                    src={swappedBaseMap[it.id] ? 'images/cachua.jpg' : it.image}
                    alt={it.shortName}
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-white"
                  />
                ))}
                {selectedLeafyIds.map((id) => {
                  const it = LEAFY_ITEMS_30.find((l) => l.id === id);
                  return it ? (
                    <img
                      key={it.id}
                      src={it.image}
                      alt={it.shortName}
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-[#006543]"
                    />
                  ) : null;
                })}
              </div>

              <div className="px-3.5 py-2.5 rounded-xl bg-[#E2EFDC] text-[#006543] text-xs font-bold flex items-center gap-2">
                <Gift className="w-4 h-4 shrink-0" />
                <span>Tặng kèm: Gói Hành lá + Ngò rí + Ớt (0đ)</span>
              </div>

              <div className="space-y-2 text-xs text-[#594D35] pt-2 border-t border-[#F5F0E6]">
                <div className="flex justify-between">
                  <span>Gói dịch vụ</span>
                  <span className="font-bold text-[#112305]">{currentPlan.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Giao tại</span>
                  <span className="font-bold text-[#112305]">{currentCluster.name}</span>
                </div>
                {addonsTotal > 0 && (
                  <div className="flex justify-between">
                    <span>Mua kèm ({selectedAddonIds.length} món)</span>
                    <span className="font-mono font-bold text-[#112305]">+{fmtVND(addonsTotal)}</span>
                  </div>
                )}
              </div>

              <div className="flex items-baseline justify-between pt-3 border-t border-[#F5F0E6]">
                <span className="text-xs text-[#594D35]">Tổng cộng</span>
                <span className="font-display font-extrabold text-2xl text-[#006543] tabular-nums">
                  {fmtVND(displayTotal)}
                </span>
              </div>

              <button
                onClick={() => setCartOpen(true)}
                className="w-full py-3.5 rounded-full bg-[#006543] hover:bg-[#0A3D28] active:scale-[0.98] text-white font-bold text-sm shadow-gb transition flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" /> Đặt hộp ngay
              </button>

              <p className="text-[11px] text-center text-[#594D35] leading-relaxed">
                <strong className="text-[#112305]">Cam kết 1 đổi 1 trong 24h:</strong> Rau dập, héo — chụp 1 ảnh gửi Zalo hoàn tiền ngay.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* B2B PARTNER BANNER (All-HCM Schools, Restaurants & Corporate)     */}
      {/* ================================================================= */}
      <section id="b2b-banner" className="scroll-mt-20 max-w-7xl mx-auto px-5 sm:px-8 pb-16">
        <div className="rounded-[28px] bg-gradient-to-r from-[#006543] via-[#0A4F34] to-[#0A3D28] p-7 sm:p-10 text-[#F5F0E6] shadow-gb flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 text-[#FFCE49] text-[11px] font-extrabold uppercase tracking-wider">
              Đối tác B2B • Toàn TP.HCM
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-snug">
              Cung ứng nông sản định kỳ cho Trường học, Nhà hàng & Bếp ăn Doanh nghiệp
            </h3>
            <p className="text-xs sm:text-sm text-[#DEEEB5] leading-relaxed">
              Giao bếp đúng 05:30 sáng trên toàn TP.HCM • Đầy đủ Hồ sơ Kiểm thực 3 bước (QĐ 1246/QĐ-BYT), hóa đơn VAT & chính sách ổn định giá theo kỳ.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="https://zalo.me"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3.5 rounded-full bg-[#FFCE49] hover:bg-amber-300 text-[#112305] text-xs sm:text-sm font-extrabold shadow-lg transition inline-flex items-center gap-2"
            >
              <span>Nhận báo giá B2B qua Zalo</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 4: LIVE ORDER TRACKING & QR PASSPORT (#tracking)          */}
      {/* ================================================================= */}
      <section id="tracking" className="scroll-mt-20 bg-white py-16 lg:py-20 border-t border-[#006543]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#E88A24] mb-2">
                Theo dõi đơn hàng & Truy xuất nguồn gốc
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#112305]">
                Hành trình hộp rau của bạn
              </h2>
            </div>

            {/* Search by Order ID */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="w-4 h-4 text-[#006543] absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Nhập mã đơn (VD: GB-8841)"
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-full bg-[#F5F0E6] border border-[#006543]/15 focus:border-[#006543] outline-none text-xs font-mono font-bold text-[#112305]"
                />
              </div>
              <button
                onClick={advanceMemberTracking}
                className="px-4 py-2.5 rounded-full bg-[#006543] hover:bg-[#0A3D28] text-white text-xs font-bold transition inline-flex items-center gap-1.5 shrink-0"
              >
                <Truck className="w-3.5 h-3.5" /> Cập nhật chặng
              </button>
            </div>
          </div>

          {/* Quick Select Recent Orders */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#594D35] font-semibold">Đơn gần nhất:</span>
            {orders.slice(0, 4).map((o) => {
              const active = trackedOrder?.id === o.id;
              return (
                <button
                  key={o.id}
                  onClick={() => {
                    setSelectedOrderId(o.id);
                    setSearchCode('');
                  }}
                  className={`px-3 py-1 rounded-full font-mono font-bold transition ${
                    active
                      ? 'bg-[#006543] text-white'
                      : 'bg-[#F5F0E6] text-[#112305] hover:bg-[#E2EFDC]'
                  }`}
                >
                  {o.id} ({o.clusterName.split(' ')[0]})
                </button>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* LEFT 8 COLS: 5-STEP LIVE TRACKING */}
            <div className="lg:col-span-8 bg-[#F5F0E6]/70 rounded-3xl p-6 sm:p-8 border border-[#006543]/12 space-y-6">
              {trackedOrder && (
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#006543]/12">
                  <div>
                    <div className="font-mono text-xs font-extrabold text-[#006543]">
                      MÃ ĐƠN: {trackedOrder.id} • {trackedOrder.planName}
                    </div>
                    <div className="font-display font-bold text-lg text-[#112305] mt-0.5">
                      {trackedOrder.clusterName} ({trackedOrder.apartment})
                    </div>
                    <div className="text-xs text-[#594D35] mt-0.5">
                      Rau xanh đã chọn: <strong className="text-[#112305]">{trackedOrder.leafyNames.join(', ')}</strong>
                    </div>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full bg-[#006543] text-[#FFCE49] text-xs font-extrabold">
                    {TRACKING_STEPS[memberTrackingStep].title}
                  </span>
                </div>
              )}

              <div className="space-y-3.5">
                {TRACKING_STEPS.map((st, idx) => {
                  const done = idx <= memberTrackingStep;
                  const current = idx === memberTrackingStep;
                  return (
                    <div
                      key={st.title}
                      className={`p-4 rounded-2xl border transition-all flex items-start gap-4 ${
                        current
                          ? 'bg-white border-[#006543] shadow-gb'
                          : done
                          ? 'bg-white/80 border-[#006543]/20'
                          : 'bg-white/40 border-transparent opacity-55'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-mono text-xs font-extrabold ${
                          done ? 'bg-[#006543] text-white' : 'bg-[#E2EFDC] text-[#594D35]'
                        }`}
                      >
                        {done ? <CheckCircle2 className="w-4 h-4" /> : `0${idx + 1}`}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-display font-bold text-sm text-[#112305]">{st.title}</span>
                          <span className="font-mono text-[11px] font-bold text-[#006543]">{st.time}</span>
                        </div>
                        <p className="text-xs text-[#594D35] mt-0.5">{st.detail}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT 4 COLS: QR PASSPORT & SKIP WEEK */}
            <div className="lg:col-span-4 space-y-5">
              <div className="bg-[#F5F0E6]/70 rounded-3xl p-6 border border-[#006543]/12 text-center space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2EFDC] text-[#006543] text-[11px] font-extrabold">
                  <ShieldCheck className="w-3.5 h-3.5" /> Hộ chiếu QR lô {mainLot.code}
                </div>

                <div className="relative mx-auto w-44 h-44 rounded-2xl bg-white border border-[#006543]/20 p-3 flex items-center justify-center overflow-hidden">
                  <div className="qr-laser-gpu" />
                  <QRCodeSVG value={qrUrl} size={144} fgColor="#006543" level="M" />
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-left text-xs">
                  <div className="p-3 rounded-xl bg-white border border-[#006543]/10">
                    <div className="text-[10px] text-[#594D35]">Nhiệt độ lạnh</div>
                    <div className="font-display font-extrabold text-base text-[#006543]">{mainLot.temp}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-[#006543]/10">
                    <div className="text-[10px] text-[#594D35]">Test Nitrat</div>
                    <div className="font-display font-extrabold text-base text-[#006543]">Âm tính</div>
                  </div>
                </div>

                <button
                  onClick={() => setLabModalOpen(true)}
                  className="w-full py-2.5 rounded-full bg-[#006543] hover:bg-[#0A3D28] text-white text-xs font-bold transition inline-flex items-center justify-center gap-1.5"
                >
                  <FileCheck2 className="w-3.5 h-3.5" /> Xem Phiếu QUATEST 3
                </button>
              </div>

              {/* Quick Skip Week Toggle */}
              <div className="bg-white rounded-2xl p-5 border border-[#006543]/12 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-xs text-[#112305]">
                    {isNextWeekPaused ? 'Đang tạm dừng tuần tới' : 'Đi vắng tuần tới?'}
                  </div>
                  <div className="text-[11px] text-[#594D35]">Bảo lưu 100% hộp sang tuần sau</div>
                </div>
                <button
                  onClick={toggleNextWeekPaused}
                  className="px-3.5 py-2 rounded-full bg-[#E2EFDC] hover:bg-[#006543] hover:text-white text-[#006543] text-xs font-bold transition inline-flex items-center gap-1 shrink-0"
                >
                  {isNextWeekPaused ? (
                    <>
                      <PlayCircle className="w-3.5 h-3.5" /> Mở lại
                    </>
                  ) : (
                    <>
                      <PauseCircle className="w-3.5 h-3.5" /> Tạm dừng
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MOBILE STICKY ORDER BAR */}
      <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-[#006543]/15 px-4 py-3 flex items-center justify-between">
        <div>
          <div className="text-[11px] text-[#594D35]">{currentPlan.name}</div>
          <div className="font-display font-extrabold text-lg text-[#006543] tabular-nums">
            {fmtVND(displayTotal)}
          </div>
        </div>
        <button
          onClick={() => setCartOpen(true)}
          className="px-5 py-2.5 rounded-full bg-[#006543] text-white font-bold text-xs shadow-gb"
        >
          Đặt hộp ngay
        </button>
      </div>

      {/* QUICK-VIEW PRODUCE MODAL */}
      <ProduceQuickViewModal
        item={quickViewItem}
        isSelected={quickViewItem ? selectedLeafyIds.includes(quickViewItem.id) : false}
        onClose={() => setQuickViewItem(null)}
        onSelectLeafy={toggleOrSwapLeafy}
      />

      {/* QUATEST 3 LAB CERT MODAL */}
      <AnimatePresence>
        {labModalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLabModalOpen(false)}
            className="fixed inset-0 z-50 bg-[#112305]/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between border-b border-slate-200 pb-4 mb-5">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#006543]">
                    ISO/IEC 17025 • QUATEST 3
                  </div>
                  <h3 className="font-display font-extrabold text-xl text-[#112305] mt-1">
                    Phiếu Kiểm Nghiệm An Toàn Thực Phẩm
                  </h3>
                  <div className="text-xs text-[#594D35]">Số phiếu: {mainLot.qcGate3.certNo}</div>
                </div>
                <button
                  onClick={() => setLabModalOpen(false)}
                  className="p-2 rounded-full hover:bg-slate-100 text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-[#E2EFDC] rounded-2xl p-4 mb-5 flex items-center justify-between gap-3">
                <div className="text-xs text-[#112305] space-y-1">
                  <div><strong>Mã lô:</strong> <span className="font-mono font-bold text-[#006543]">{mainLot.code}</span></div>
                  <div><strong>Vùng trồng:</strong> {mainLot.farmName}</div>
                </div>
                <span className="stamp-official px-3 py-1 rounded text-[10px] shrink-0">ĐẠT CHUẨN ATTP</span>
              </div>

              <table className="w-full text-xs mb-5">
                <thead>
                  <tr className="border-b border-slate-200 text-[#594D35]">
                    <th className="py-2 text-left">Chỉ tiêu</th>
                    <th className="py-2 text-left">Kết quả</th>
                    <th className="py-2 text-right">Đánh giá</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr><td className="py-2.5 font-medium">42 hoạt chất BVTV</td><td className="py-2.5 font-mono">Không phát hiện</td><td className="py-2.5 text-right font-bold text-[#006543]">ĐẠT</td></tr>
                  <tr><td className="py-2.5 font-medium">Nitrat (NO₃⁻)</td><td className="py-2.5 font-mono">112 mg/kg</td><td className="py-2.5 text-right font-bold text-[#006543]">ĐẠT</td></tr>
                  <tr><td className="py-2.5 font-medium">Kim loại nặng (Pb, Cd)</td><td className="py-2.5 font-mono">&lt; 0.01 mg/kg</td><td className="py-2.5 text-right font-bold text-[#006543]">ĐẠT</td></tr>
                  <tr><td className="py-2.5 font-medium">Vi sinh (E.coli, Salmonella)</td><td className="py-2.5 font-mono">Âm tính / 25g</td><td className="py-2.5 text-right font-bold text-[#006543]">ĐẠT</td></tr>
                </tbody>
              </table>

              <div className="flex justify-end">
                <button
                  onClick={() => setLabModalOpen(false)}
                  className="px-5 py-2.5 rounded-full bg-[#006543] text-white text-xs font-bold"
                >
                  Đóng
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
