import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  FileCheck2,
  Gift,
  MapPin,
  Pause,
  PauseCircle,
  Play,
  PlayCircle,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  ThermometerSnowflake,
  X,
} from 'lucide-react';
import {
  BASE_ITEMS_70,
  LEAFY_ITEMS_30,
  LOT_PASSPORTS,
  RESIDENT_REVIEWS,
  SUBSCRIPTION_PLANS,
  generateDynamicMeals,
} from '../../data/greenboxData';
import {
  BASE_SWAP_OPTIONS,
  CART_ADDONS,
  useGreenboxStore,
} from '../../store/useGreenboxStore';
import { ProduceQuickViewModal } from '../../components/ui/ProduceQuickViewModal';
import { Tilt3DCard } from '../../components/ui/Tilt3DCard';
import type { ProduceItem, SubscriptionPlanId } from '../../types/greenbox';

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

const MARQUEE_REVIEWS = [
  ...RESIDENT_REVIEWS,
  {
    name: 'Chị Mỹ Linh',
    apartment: 'Sala Đại Quang Minh • TP. Thủ Đức',
    rating: 5,
    quote: 'Mình chọn gói Eat-Clean & Gym theo quý, xà lách và bông cải giòn ngọt hẳn so với mua siêu thị. Giao 6h30 sáng rất đúng giờ.',
  },
  {
    name: 'Anh Đức Huy',
    apartment: 'Sunrise City • Quận 7',
    rating: 5,
    quote: 'Quét mã QR trên hộp thấy rõ phiếu QUATEST 3 và nhiệt độ xe lạnh 12.4°C, mua cho con nhỏ ăn dặm cực kỳ an tâm.',
  },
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
  const pushToast = useGreenboxStore((s) => s.pushToast);

  const [quickViewItem, setQuickViewItem] = useState<ProduceItem | null>(null);
  const [searchCode, setSearchCode] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(orders[0]?.id ?? 'GB-8841');
  const [labModalOpen, setLabModalOpen] = useState(false);
  const [billingPeriod, setBillingPeriod] = useState<'week' | 'month' | 'quarter'>('month');
  const [dietFilter, setDietFilter] = useState<'all' | 'family' | 'mom_baby' | 'eatclean'>('all');
  const [isAutoPlayingTrack, setIsAutoPlayingTrack] = useState(false);
  const [countdownSec, setCountdownSec] = useState(3 * 3600 + 28 * 60 + 45);
  const trackTimerRef = useRef<number | null>(null);

  // Live Harvest Countdown
  useEffect(() => {
    const t = window.setInterval(() => {
      setCountdownSec((s) => (s > 0 ? s - 1 : 4 * 3600));
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  // Auto-focus newest order
  useEffect(() => {
    if (orders[0]?.id) setSelectedOrderId(orders[0].id);
  }, [orders]);

  // Auto-play 24h Tracking simulation
  useEffect(() => {
    if (!isAutoPlayingTrack) {
      if (trackTimerRef.current) window.clearInterval(trackTimerRef.current);
      return;
    }
    trackTimerRef.current = window.setInterval(() => {
      advanceMemberTracking();
    }, 1450);
    return () => {
      if (trackTimerRef.current) window.clearInterval(trackTimerRef.current);
    };
  }, [isAutoPlayingTrack, advanceMemberTracking]);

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
  const clusterPct = Math.min(100, Math.round((currentCluster.orders / currentCluster.target) * 100));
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

  const cdH = String(Math.floor(countdownSec / 3600)).padStart(2, '0');
  const cdM = String(Math.floor((countdownSec % 3600) / 60)).padStart(2, '0');
  const cdS = String(countdownSec % 60).padStart(2, '0');

  const handleSelectLine = (line: 'trial' | 'family' | 'eatclean') => {
    if (line === 'trial') {
      setPlan('trial_1w');
      return;
    }
    const targetId = `${line}_${billingPeriod}` as SubscriptionPlanId;
    setPlan(targetId);
  };

  const handleChangePeriod = (period: 'week' | 'month' | 'quarter') => {
    setBillingPeriod(period);
    if (currentPlan.line === 'family' || currentPlan.line === 'eatclean') {
      setPlan(`${currentPlan.line}_${period}` as SubscriptionPlanId);
    }
  };

  const shareClusterGroupBuy = () => {
    const msg = `Mình đang đặt hộp rau an toàn GreenBox giao sáng ${currentCluster.deliveryDays} tại ${currentCluster.name}, rủ thêm hàng xóm đặt chung mã CUDANMOI giảm 20k & Freeship nhé!`;
    navigator.clipboard?.writeText(msg).catch(() => {});
    pushToast('Đã copy tin nhắn rủ hàng xóm chốt Freeship! Dán vào nhóm Zalo cư dân ngay.', 'success');
  };

  const familyPlanForPeriod =
    SUBSCRIPTION_PLANS.find((p) => p.id === `family_${billingPeriod}`) ?? SUBSCRIPTION_PLANS[2];
  const eatcleanPlanForPeriod =
    SUBSCRIPTION_PLANS.find((p) => p.id === `eatclean_${billingPeriod}`) ?? SUBSCRIPTION_PLANS[5];

  return (
    <div id="top" className="botanical-canvas">
      {/* ================================================================= */}
      {/* SECTION 1: 3D SPATIAL LAYERED HERO + LIVE HARVEST COUNTDOWN       */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-16 lg:pt-14 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            {/* Live Harvest Countdown Pill */}
            <div className="inline-flex flex-wrap items-center gap-2 px-4 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#006543]/15 shadow-xs text-xs font-bold text-[#006543]">
              <span className="w-2 h-2 rounded-full bg-[#4BA83B] animate-pulse" />
              <span>Chốt lệnh cắt vườn đợt kế tiếp sau</span>
              <span className="font-mono font-extrabold text-[#E88A24] tabular-nums">
                {cdH}:{cdM}:{cdS}
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#07291B] leading-[1.08] tracking-tight">
              Từ nông trang đến bàn ăn —{' '}
              <span className="font-editorial text-[#006543] font-bold">trọn vị xanh</span>{' '}
              cho mỗi bữa cơm nhà.
            </h1>

            <p className="text-[#594D35] text-base sm:text-lg leading-relaxed max-w-xl">
              Dịch vụ cung cấp gói rau củ an toàn định kỳ theo quy trình VietGAP, kết nối trực tiếp vùng trồng liên kết Đắk Lắk và hệ thống nông trại đạt chuẩn đến từng gia đình hiện đại và đối tác doanh nghiệp tại TP.HCM.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3.5">
              <a
                href="#order"
                className="px-7 py-4 rounded-full bg-[#006543] hover:bg-[#07291B] active:scale-[0.98] text-white text-sm font-bold shadow-gb transition inline-flex items-center gap-2"
              >
                <span>Khám phá & Đặt hộp</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#tracking"
                className="px-6 py-4 rounded-full bg-white/90 hover:bg-[#E2EFDC] text-[#006543] border border-[#006543]/20 text-sm font-bold transition"
              >
                Theo dõi đơn hàng
              </a>
            </div>
          </div>

          {/* 3D Spatial Layered Hero Collage */}
          <div className="lg:col-span-6">
            <Tilt3DCard maxTilt={6} specular className="rounded-[32px]">
              <div className="relative rounded-[32px] overflow-visible">
                <div className="rounded-[32px] overflow-hidden shadow-2xl shadow-[#07291B]/20 aspect-[16/11] bg-[#E2EFDC] border-2 border-white/80">
                  <img
                    src="images/hero-lettuce.jpg"
                    alt="Thu hoạch rau sạch GreenBox tại nông trang"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Floating 3D Glass Pill Top-Right */}
                <motion.div
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18 }}
                  style={{ transform: 'translateZ(42px)' }}
                  className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/90 backdrop-blur-xl border border-white shadow-xl absolute -top-4 right-5 text-xs font-bold text-[#07291B]"
                >
                  <ThermometerSnowflake className="w-4 h-4 text-[#006543]" />
                  <span>12.4°C Chuỗi lạnh • 100% Test âm tính</span>
                </motion.div>

                {/* Floating 3D Farm Diary Card Bottom-Left */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  style={{ transform: 'translateZ(50px)' }}
                  className="hidden sm:flex items-center gap-3 bg-white/92 backdrop-blur-xl p-2.5 pr-4 rounded-2xl shadow-2xl border border-white absolute -bottom-5 -left-4 max-w-[275px]"
                >
                  <img
                    src="images/farm-diary.jpeg"
                    alt="Nhật ký đồng ruộng GreenBox"
                    className="w-14 h-14 rounded-xl object-cover shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-1 text-[11px] font-extrabold text-[#E88A24]">
                      <Star className="w-3.5 h-3.5 fill-current" /> 4.9/5 • 1.240+ gia đình
                    </div>
                    <div className="text-xs font-extrabold text-[#07291B] mt-0.5">Kiểm soát tại vườn</div>
                    <div className="text-[11px] text-[#594D35]">Nhật ký đồng ruộng & QR từng lô</div>
                  </div>
                </motion.div>
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 2: ASYMMETRIC BENTO GRID 3D TILT (#services)              */}
      {/* ================================================================= */}
      <section id="services" className="scroll-mt-20 bg-white py-16 lg:py-22 border-y border-[#006543]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#E88A24] mb-2">
                Dịch vụ GreenBox
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#07291B] leading-tight">
                Giải pháp đi chợ hiện đại
                <span className="block font-editorial text-[#006543] font-bold">
                  cho gia đình bận rộn
                </span>
              </h2>
            </div>

            <a
              href="#order"
              className="px-6 py-3.5 rounded-full bg-[#006543] hover:bg-[#07291B] active:scale-[0.98] text-white text-xs sm:text-sm font-extrabold tracking-wide shadow-gb transition inline-flex items-center gap-2 self-start md:self-auto shrink-0"
            >
              <span>CHỌN RAU CHO BỮA ĂN CỦA BẠN</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          {/* Asymmetric Bento Grid with 3D Tilt + Specular Lighting */}
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Large Featured Bento Card (5 cols) */}
            <div className="lg:col-span-5">
              <Tilt3DCard maxTilt={5} specular className="rounded-3xl">
                <div className="h-full rounded-3xl overflow-hidden bg-[#F5F0E6]/75 border border-[#006543]/12 flex flex-col shadow-sm">
                  <div className="aspect-[4/3] overflow-hidden bg-[#E2EFDC]">
                    <img
                      src={SERVICE_PILLARS[0].image}
                      alt={SERVICE_PILLARS[0].title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-2">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#006543]">
                      {SERVICE_PILLARS[0].tag}
                    </div>
                    <h3 className="font-display font-extrabold text-xl text-[#07291B]">
                      {SERVICE_PILLARS[0].title}
                    </h3>
                    <p className="text-sm text-[#594D35] leading-relaxed">
                      {SERVICE_PILLARS[0].desc}
                    </p>
                  </div>
                </div>
              </Tilt3DCard>
            </div>

            {/* Right 7 Cols: 2 Stacked / Paired Bento Cards */}
            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
              {SERVICE_PILLARS.slice(1).map((pillar) => (
                <Tilt3DCard key={pillar.tag} maxTilt={6} specular className="rounded-3xl">
                  <div className="h-full rounded-3xl overflow-hidden bg-[#F5F0E6]/75 border border-[#006543]/12 flex flex-col shadow-sm">
                    <div className="aspect-[16/11] overflow-hidden bg-[#E2EFDC]">
                      <img
                        src={pillar.image}
                        alt={pillar.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-2">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#006543]">
                        {pillar.tag}
                      </div>
                      <h3 className="font-display font-extrabold text-lg text-[#07291B]">
                        {pillar.title}
                      </h3>
                      <p className="text-sm text-[#594D35] leading-relaxed">{pillar.desc}</p>
                    </div>
                  </div>
                </Tilt3DCard>
              ))}
            </div>
          </div>

          {/* Cam kết 4 KHÔNG của GreenBox (Inspired by Organica 5 KHÔNG) */}
          <div className="rounded-3xl bg-gradient-to-r from-[#07291B] via-[#006543] to-[#0A4F34] text-[#F5F0E6] p-6 sm:p-8 shadow-gb space-y-4">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FFCE49]">
              Cam kết 4 KHÔNG của GreenBox • Chuẩn VietGAP TCVN 11892-1:2017
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              <div>
                <div className="font-display font-extrabold text-xl text-white">Không tồn kệ &gt;24h</div>
                <div className="text-xs text-[#DEEEB5] mt-1">Thu hoạch theo đơn chốt, tươi nguyên từ vườn</div>
              </div>
              <div>
                <div className="font-display font-extrabold text-xl text-white">Không dư lượng BVTV</div>
                <div className="text-xs text-[#DEEEB5] mt-1">100% lô test nhanh âm tính & kiểm QUATEST 3</div>
              </div>
              <div>
                <div className="font-display font-extrabold text-xl text-white">Không chất bảo quản</div>
                <div className="text-xs text-[#DEEEB5] mt-1">Giữ tươi hoàn toàn bằng chuỗi lạnh 10–15°C</div>
              </div>
              <div>
                <div className="font-display font-extrabold text-xl text-white">Không ép gói đi vắng</div>
                <div className="text-xs text-[#DEEEB5] mt-1">Tạm dừng 1 chạm, bảo lưu 100% sang tuần sau</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 3: 2-STEP PLAN SELECTOR + LIVE UNLOCK + 3D CRATE (#order) */}
      {/* ================================================================= */}
      <section id="order" className="scroll-mt-20 max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20 space-y-10">
        {/* Heading + Clean Period Switcher (Tuần / Tháng -5% / Quý -10%) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#E88A24] mb-2">
              Danh sách sản phẩm & Đặt hộp
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#07291B]">
              Tùy chỉnh phần rau của bạn
            </h2>
          </div>

          {/* Step 2: Period Switcher */}
          <div className="inline-flex p-1.5 rounded-full bg-white border border-[#006543]/15 shadow-xs self-start md:self-auto">
            {[
              { id: 'week', label: 'Theo Tuần', tag: '' },
              { id: 'month', label: 'Theo Tháng', tag: '-5%' },
              { id: 'quarter', label: 'Theo Quý', tag: '-10%' },
            ].map((per) => {
              const active = billingPeriod === per.id;
              return (
                <button
                  key={per.id}
                  onClick={() => handleChangePeriod(per.id as 'week' | 'month' | 'quarter')}
                  className={`relative px-4 py-2 rounded-full text-xs font-bold transition-colors flex items-center gap-1.5 ${
                    active ? 'text-white' : 'text-[#594D35] hover:text-[#006543]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="period-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#006543]"
                    />
                  )}
                  <span className="relative z-10">{per.label}</span>
                  {per.tag && (
                    <span
                      className={`relative z-10 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        active ? 'bg-[#FFCE49] text-[#07291B]' : 'bg-[#E2EFDC] text-[#006543]'
                      }`}
                    >
                      {per.tag}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 1: 3 Elegant 3D Plan Cards (Per-Week & Per-Meal Anchoring!) */}
        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              line: 'trial' as const,
              title: 'Dùng thử 1 hộp',
              sub: '3,0 kg • Giao 1 lần trải nghiệm',
              pricePerWeek: 169000,
              priceTotal: 169000,
              perMeal: '~42k / bữa',
              badge: '',
              active: currentPlan.line === 'trial',
            },
            {
              line: 'family' as const,
              title: 'Hộp Gia đình trẻ',
              sub: `3,0 kg/tuần • ${familyPlanForPeriod.frequency}`,
              pricePerWeek: familyPlanForPeriod.pricePerBox,
              priceTotal: familyPlanForPeriod.priceTotal,
              perMeal: `~${Math.round(familyPlanForPeriod.pricePerBox / 4 / 1000)}k / bữa`,
              badge: 'Phổ biến nhất',
              active: currentPlan.line === 'family',
            },
            {
              line: 'eatclean' as const,
              title: 'Hộp “Eat-Clean & Gym”',
              sub: `2,5 kg/tuần • ${eatcleanPlanForPeriod.frequency}`,
              pricePerWeek: eatcleanPlanForPeriod.pricePerBox,
              priceTotal: eatcleanPlanForPeriod.priceTotal,
              perMeal: 'Giàu xơ • Ít calo',
              badge: 'Tự chọn rau Eat-Clean',
              active: currentPlan.line === 'eatclean',
            },
          ].map((card) => (
            <Tilt3DCard key={card.line} maxTilt={4} specular className="rounded-3xl">
              <button
                type="button"
                onClick={() => handleSelectLine(card.line)}
                className={`relative w-full h-full text-left p-6 rounded-3xl border-2 transition-all flex flex-col justify-between ${
                  card.active
                    ? 'bg-white border-[#006543] shadow-gb ring-4 ring-[#006543]/10'
                    : 'bg-white/85 border-[#006543]/12 hover:border-[#006543]/40'
                }`}
              >
                {card.badge && (
                  <span
                    className={`absolute -top-3 right-5 px-3 py-1 rounded-full text-[10px] font-extrabold shadow ${
                      card.line === 'family'
                        ? 'bg-[#006543] text-[#FFCE49]'
                        : 'bg-[#E88A24] text-white'
                    }`}
                  >
                    {card.badge}
                  </span>
                )}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-display font-extrabold text-lg text-[#07291B]">
                      {card.title}
                    </span>
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        card.active ? 'bg-[#006543] text-white' : 'border-2 border-slate-300'
                      }`}
                    >
                      {card.active && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </div>
                  <div className="text-xs text-[#594D35] mb-4">{card.sub}</div>
                </div>

                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display font-extrabold text-3xl text-[#006543] tabular-nums">
                      {fmtVND(card.pricePerWeek)}
                    </span>
                    <span className="text-xs text-[#594D35]">/ hộp</span>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#F5F0E6] text-xs">
                    <span className="font-semibold text-[#72371E]">{card.perMeal}</span>
                    <span className="font-mono font-bold text-[#07291B]">
                      Tổng: {fmtVND(card.priceTotal)}
                    </span>
                  </div>
                </div>
              </button>
            </Tilt3DCard>
          ))}
        </div>

        {/* Live Cluster Unlock Bar with Liquid-Fill Shimmer (Creative Director #6) */}
        <div className="bg-white rounded-3xl p-5 border border-[#006543]/15 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#07291B] mr-1">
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
                        ? 'bg-[#006543] text-white shadow-xs'
                        : 'bg-[#F5F0E6] text-[#594D35] hover:bg-[#E2EFDC] hover:text-[#006543]'
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={shareClusterGroupBuy}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E2EFDC] hover:bg-[#006543] hover:text-white text-[#006543] text-xs font-bold transition self-start lg:self-auto shrink-0"
            >
              <Share2 className="w-3.5 h-3.5" /> Rủ hàng xóm chốt Freeship
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="space-y-0.5">
                <div className={`font-bold ${clusterUnlocked ? 'text-[#006543]' : 'text-[#E88A24]'}`}>
                  {clusterUnlocked
                    ? `✓ Tuyến ${currentCluster.name} đã mở khóa Freeship • Giao ${currentCluster.deliveryDays} (${currentCluster.deliveryWindow})`
                    : `Tuyến ${currentCluster.name}: Còn thiếu ${currentCluster.target - currentCluster.orders} hộ nữa để mở khóa Freeship toàn tuyến!`}
                </div>
                <div className="text-[11px] text-[#594D35]">
                  Độ phủ phường: <strong className="text-[#07291B]">{currentCluster.district}</strong> • B2B giao toàn TP.HCM
                </div>
              </div>
              <span className="font-mono font-bold text-[#07291B] tabular-nums">
                {currentCluster.orders}/{currentCluster.target} hộ/tuyến
              </span>
            </div>
            <div className="relative w-full h-2.5 rounded-full bg-[#F5F0E6] overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${clusterPct}%` }}
                transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                className={`relative h-full rounded-full overflow-hidden ${
                  clusterUnlocked
                    ? 'bg-gradient-to-r from-[#006543] to-[#4BA83B] shimmer-bar'
                    : 'bg-gradient-to-r from-[#E88A24] to-[#FFCE49]'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Product Grids + Interactive 3D Vegetable Crate */}
        <div className="grid lg:grid-cols-12 gap-9 items-start">
          <div className="lg:col-span-8 space-y-10">
            {/* 4 Củ quả nền (Real Per-Item Swap + Clean White Studio Photos + VietGAP Badge!) */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <h3 className="font-display text-lg font-extrabold text-[#07291B]">
                  4 món củ quả nền — Bảo quản 10 ngày không héo
                </h3>
                <span className="text-xs text-[#72371E] font-medium">
                  Bấm ảnh xem test nhanh • Bấm Đổi nếu không ăn
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {BASE_ITEMS_70.map((item) => {
                  const swappedName = swappedBaseMap[item.id];
                  const swapOption = BASE_SWAP_OPTIONS[item.id];
                  const displayImg = swappedName && swapOption ? swapOption.image : item.image;
                  return (
                    <div
                      key={item.id}
                      className="group bg-white rounded-2xl p-2.5 border border-[#006543]/12 hover:border-[#006543]/40 hover:shadow-gb transition-all space-y-2.5"
                    >
                      <div
                        onClick={() => setQuickViewItem(item)}
                        className="relative aspect-square rounded-xl overflow-hidden bg-white border border-slate-100 cursor-pointer"
                      >
                        <img
                          src={displayImg}
                          alt={swappedName ?? item.shortName}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#006543]/90 text-white text-[9px] font-extrabold tracking-wide shadow-xs">
                          VietGAP ✓
                        </span>
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-[#07291B]/75 backdrop-blur text-white text-[10px] font-semibold">
                          {swappedName ? 'Đã đổi món' : item.shelfLife.replace('Để mát ', '')}
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-1 px-0.5">
                        <div className="min-w-0">
                          <div className="font-bold text-xs sm:text-sm text-[#07291B] truncate">
                            {swappedName ?? item.shortName}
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

            {/* 8 Rau xanh ăn liền — Organica-inspired Diet Filter Tabs */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#07291B]">
                    3 món rau xanh ăn liền — Tự chọn từ 8 loại rau sạch
                  </h3>
                </div>
                <span className="font-mono text-xs font-extrabold text-[#006543]">
                  {selectedLeafyIds.length}/3 đã chọn
                </span>
              </div>

              {/* Diet Filter Pills */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {[
                  { id: 'all', label: 'Tất cả (8)' },
                  { id: 'family', label: 'Cơm gia đình 15p' },
                  { id: 'mom_baby', label: 'Mẹ & Bé ăn dặm' },
                  { id: 'eatclean', label: 'Eat-Clean & Gym' },
                ].map((f) => {
                  const active = dietFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setDietFilter(f.id as 'all' | 'family' | 'mom_baby' | 'eatclean')}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                        active
                          ? 'bg-[#006543] text-white shadow-xs'
                          : 'bg-white text-[#594D35] border border-[#006543]/15 hover:border-[#006543]'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {LEAFY_ITEMS_30.filter(
                  (it) => dietFilter === 'all' || it.tags?.includes(dietFilter)
                ).map((item) => {
                  const selected = selectedLeafyIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`group rounded-2xl p-2.5 transition-all bg-white border-2 ${
                        selected
                          ? 'border-[#006543] shadow-gb'
                          : 'border-[#006543]/10 hover:border-[#006543]/35'
                      }`}
                    >
                      <div
                        onClick={() => setQuickViewItem(item)}
                        className="relative aspect-square rounded-xl overflow-hidden bg-white border border-slate-100 cursor-pointer mb-2.5"
                      >
                        <img
                          src={item.image}
                          alt={item.shortName}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#006543]/90 text-white text-[9px] font-extrabold shadow-xs">
                          Test âm tính
                        </span>
                        {selected && (
                          <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#006543] text-white flex items-center justify-center shadow">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>

                      <div className="space-y-2 px-0.5">
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-[#07291B] truncate">
                            {item.shortName}
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-[#594D35] font-mono">
                            <span>{item.weightLabel}</span>
                            {item.retailRefPrice && (
                              <span className="line-through text-slate-400">
                                {fmtVND(item.retailRefPrice)}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleOrSwapLeafy(item.id)}
                          className={`w-full py-1.5 rounded-full text-xs font-bold transition ${
                            selected
                              ? 'bg-[#E2EFDC] text-[#006543]'
                              : 'bg-[#F5F0E6] hover:bg-[#006543] hover:text-white text-[#07291B]'
                          }`}
                        >
                          {selected ? '✓ Đã chọn' : '+ Chọn'}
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
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#07291B] font-semibold"
                  >
                    {dynamicMeals.map((m) => (
                      <span key={m.day}>• {m.title.split('•')[0].trim()}</span>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* RIGHT 4 COLS: INTERACTIVE 3D VEGETABLE CRATE (Creative Director #5) */}
          <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24">
            <Tilt3DCard maxTilt={4} specular className="rounded-3xl">
              <div className="crate-3d rounded-3xl p-6 space-y-5">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#006543]">
                      Khay hộp 3D trực quan
                    </span>
                    <div className="font-display font-extrabold text-lg text-[#07291B]">
                      {currentPlan.name}
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-[#E2EFDC] text-[#006543]">
                    {currentPlan.weightLabel}
                  </span>
                </div>

                {/* 7-Slot 3D Crate Grid — items bounce in when swapped! */}
                <div className="p-3 rounded-2xl bg-[#006543]/6 border border-[#006543]/15 grid grid-cols-4 gap-2">
                  {BASE_ITEMS_70.map((it) => {
                    const swapped = swappedBaseMap[it.id];
                    const img = swapped && BASE_SWAP_OPTIONS[it.id] ? BASE_SWAP_OPTIONS[it.id].image : it.image;
                    return (
                      <motion.div
                        key={`${it.id}-${swapped ?? 'base'}`}
                        initial={{ scale: 0.82, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                        className="aspect-square rounded-xl overflow-hidden bg-white ring-2 ring-white shadow-xs"
                        title={swapped ?? it.shortName}
                      >
                        <img src={img} alt={swapped ?? it.shortName} className="w-full h-full object-cover" />
                      </motion.div>
                    );
                  })}
                  {selectedLeafyIds.map((id) => {
                    const it = LEAFY_ITEMS_30.find((l) => l.id === id);
                    if (!it) return null;
                    return (
                      <motion.div
                        key={it.id}
                        layout
                        initial={{ scale: 0.75, y: -12, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                        className="aspect-square rounded-xl overflow-hidden bg-white ring-2 ring-[#006543] shadow-sm"
                        title={it.shortName}
                      >
                        <img src={it.image} alt={it.shortName} className="w-full h-full object-cover" />
                      </motion.div>
                    );
                  })}
                  <div className="aspect-square rounded-xl bg-[#E2EFDC] border border-dashed border-[#006543]/40 flex flex-col items-center justify-center text-[9px] font-extrabold text-[#006543] text-center p-1">
                    <Gift className="w-3.5 h-3.5 mb-0.5" />
                    Hành ngò
                  </div>
                </div>

                <div className="space-y-2 text-xs text-[#594D35] pt-1">
                  <div className="flex justify-between">
                    <span>Khu vực giao</span>
                    <span className="font-bold text-[#07291B]">{currentCluster.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Lịch giao sáng</span>
                    <span className="font-bold text-[#006543]">{currentCluster.deliveryDays}</span>
                  </div>
                  {addonsTotal > 0 && (
                    <div className="flex justify-between">
                      <span>Mua kèm ({selectedAddonIds.length} món)</span>
                      <span className="font-mono font-bold text-[#07291B]">+{fmtVND(addonsTotal)}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-baseline justify-between pt-3 border-t border-[#006543]/10">
                  <div>
                    <span className="text-xs text-[#594D35] block">Tổng thanh toán</span>
                    <span className="text-[10px] text-[#006543] font-bold">
                      Mua lẻ tương đương <span className="line-through font-mono">~{fmtVND(currentPlan.boxes * 245000)}</span>
                    </span>
                  </div>
                  <span className="font-display font-extrabold text-2xl text-[#006543] tabular-nums">
                    {fmtVND(displayTotal)}
                  </span>
                </div>

                <button
                  onClick={() => setCartOpen(true)}
                  className="w-full py-3.5 rounded-full bg-[#006543] hover:bg-[#07291B] active:scale-[0.98] text-white font-bold text-sm shadow-gb transition flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4 text-[#FFCE49]" /> Đặt hộp ngay
                </button>

                <p className="text-[11px] text-center text-[#594D35] leading-relaxed">
                  <strong className="text-[#07291B]">Cam kết 1 đổi 1 trong 24h:</strong> Rau dập, héo — chụp 1 ảnh gửi Zalo hoàn tiền ngay.
                </p>
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* B2B PARTNER BANNER (All-HCM Schools, Restaurants & Corporate)     */}
      {/* ================================================================= */}
      <section id="b2b-banner" className="scroll-mt-20 max-w-7xl mx-auto px-5 sm:px-8 pb-16">
        <div className="rounded-[32px] bg-gradient-to-r from-[#07291B] via-[#006543] to-[#0A4F34] p-7 sm:p-10 text-[#F5F0E6] shadow-gb flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 text-[#FFCE49] text-[11px] font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Đối tác B2B • Phủ sóng toàn TP.HCM
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-snug">
              Cung ứng nông sản định kỳ cho Trường học, Nhà hàng & Bếp ăn Doanh nghiệp
            </h3>
            <p className="text-xs sm:text-sm text-[#DEEEB5] leading-relaxed">
              Giao bếp đúng 05:30 sáng trên toàn TP.HCM • Đầy đủ Hồ sơ Kiểm thực 3 bước (QĐ 1246/QĐ-BYT), hóa đơn VAT & chính sách ổn định giá theo kỳ.
            </p>
          </div>
          <a
            href="https://zalo.me"
            target="_blank"
            rel="noreferrer"
            className="px-6 py-3.5 rounded-full bg-[#FFCE49] hover:bg-amber-300 text-[#07291B] text-xs sm:text-sm font-extrabold shadow-lg transition inline-flex items-center gap-2 self-start lg:self-auto shrink-0"
          >
            <span>Nhận báo giá B2B qua Zalo</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 4: COLD-CHAIN BEAM TRACKING & 3D HOLOGRAPHIC QR (#tracking) */}
      {/* ================================================================= */}
      <section id="tracking" className="scroll-mt-20 bg-white py-16 lg:py-20 border-t border-[#006543]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#E88A24] mb-2">
                Theo dõi đơn hàng & Truy xuất nguồn gốc
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#07291B]">
                Hành trình hộp rau của bạn
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-56">
                <Search className="w-4 h-4 text-[#006543] absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Mã đơn (VD: GB-8841)"
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-full bg-[#F5F0E6] border border-[#006543]/15 focus:border-[#006543] outline-none text-xs font-mono font-bold text-[#07291B]"
                />
              </div>
              <button
                onClick={() => setIsAutoPlayingTrack((p) => !p)}
                className={`px-4 py-2.5 rounded-full text-xs font-bold transition inline-flex items-center gap-1.5 shrink-0 ${
                  isAutoPlayingTrack
                    ? 'bg-[#E88A24] text-white shadow-sm'
                    : 'bg-[#006543] hover:bg-[#07291B] text-white'
                }`}
              >
                {isAutoPlayingTrack ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isAutoPlayingTrack ? 'Đang chạy mô phỏng...' : 'Xem mô phỏng hành trình 24h'}</span>
              </button>
            </div>
          </div>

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
                    active ? 'bg-[#006543] text-white' : 'bg-[#F5F0E6] text-[#07291B] hover:bg-[#E2EFDC]'
                  }`}
                >
                  {o.id} ({o.clusterName.split(' ')[0]})
                </button>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* LEFT 8 COLS: ANIMATED VERTICAL COLD-CHAIN BEAM */}
            <div className="lg:col-span-8 bg-[#F5F0E6]/70 rounded-3xl p-6 sm:p-8 border border-[#006543]/12 space-y-6">
              {trackedOrder && (
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#006543]/12">
                  <div>
                    <div className="font-mono text-xs font-extrabold text-[#006543]">
                      MÃ ĐƠN: {trackedOrder.id} • {trackedOrder.planName}
                    </div>
                    <div className="font-display font-bold text-lg text-[#07291B] mt-0.5">
                      {trackedOrder.clusterName} ({trackedOrder.apartment})
                    </div>
                    <div className="text-xs text-[#594D35] mt-0.5">
                      Rau xanh đã chọn: <strong className="text-[#07291B]">{trackedOrder.leafyNames.join(', ')}</strong>
                    </div>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full bg-[#006543] text-[#FFCE49] text-xs font-extrabold">
                    {TRACKING_STEPS[memberTrackingStep].title}
                  </span>
                </div>
              )}

              {/* Connected Vertical Beam Timeline */}
              <div className="relative pl-6 sm:pl-8 space-y-4">
                {/* Background Track Line */}
                <div className="absolute left-[15px] sm:left-[19px] top-4 bottom-4 w-0.5 bg-[#006543]/15" />
                {/* Active Animated Glowing Beam */}
                <motion.div
                  initial={false}
                  animate={{ height: `${(memberTrackingStep / (TRACKING_STEPS.length - 1)) * 100}%` }}
                  transition={{ type: 'spring', stiffness: 200, damping: 26 }}
                  className="absolute left-[15px] sm:left-[19px] top-4 w-0.5 bg-gradient-to-b from-[#006543] to-[#4BA83B] shadow-[0_0_10px_#4BA83B]"
                />

                {TRACKING_STEPS.map((st, idx) => {
                  const done = idx <= memberTrackingStep;
                  const current = idx === memberTrackingStep;
                  return (
                    <div
                      key={st.title}
                      className={`relative p-4 rounded-2xl border transition-all ${
                        current
                          ? 'bg-white border-[#006543] shadow-gb'
                          : done
                          ? 'bg-white/85 border-[#006543]/20'
                          : 'bg-white/45 border-transparent opacity-55'
                      }`}
                    >
                      <span
                        className={`absolute -left-[25px] sm:-left-[29px] top-5 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center ${
                          current
                            ? 'bg-[#4BA83B] ring-4 ring-[#4BA83B]/30 animate-pulse'
                            : done
                            ? 'bg-[#006543]'
                            : 'bg-slate-300'
                        }`}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display font-bold text-sm text-[#07291B] inline-flex items-center gap-1.5">
                          {done && <CheckCircle2 className="w-4 h-4 text-[#006543]" />}
                          {st.title}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[#006543] inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {st.time}
                        </span>
                      </div>
                      <p className="text-xs text-[#594D35] mt-1">{st.detail}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT 4 COLS: 3D HOLOGRAPHIC PASSPORT CARD (Apple Wallet Style!) */}
            <div className="lg:col-span-4 space-y-5">
              <Tilt3DCard maxTilt={9} holographic className="rounded-3xl">
                <div className="rounded-3xl p-6 bg-gradient-to-br from-[#07291B] via-[#005538] to-[#0A3D28] text-[#F5F0E6] border border-[#FFCE49]/30 shadow-2xl text-center space-y-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 text-[#FFCE49] text-[11px] font-extrabold">
                    <ShieldCheck className="w-3.5 h-3.5" /> Hộ chiếu QR • {mainLot.code}
                  </div>

                  <div className="relative mx-auto w-44 h-44 rounded-2xl bg-white p-3 flex items-center justify-center overflow-hidden shadow-lg">
                    <div className="qr-laser-gpu" />
                    <QRCodeSVG value={qrUrl} size={144} fgColor="#006543" level="M" />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-left text-xs">
                    <div className="p-3 rounded-xl bg-white/10 backdrop-blur border border-white/15">
                      <div className="text-[10px] text-[#DEEEB5]">Nhiệt độ lạnh</div>
                      <div className="font-display font-extrabold text-base text-[#FFCE49]">{mainLot.temp}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/10 backdrop-blur border border-white/15">
                      <div className="text-[10px] text-[#DEEEB5]">Test Nitrat</div>
                      <div className="font-display font-extrabold text-base text-[#FFCE49]">Âm tính</div>
                    </div>
                  </div>

                  <button
                    onClick={() => setLabModalOpen(true)}
                    className="w-full py-2.5 rounded-full bg-[#FFCE49] hover:bg-amber-300 text-[#07291B] text-xs font-extrabold transition inline-flex items-center justify-center gap-1.5"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" /> Xem Phiếu QUATEST 3
                  </button>
                </div>
              </Tilt3DCard>

              <div className="bg-[#F5F0E6]/70 rounded-2xl p-5 border border-[#006543]/12 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-xs text-[#07291B]">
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

      {/* ================================================================= */}
      {/* SECTION 5: INFINITE MARQUEE RESIDENT REVIEWS (Creative Director #10) */}
      {/* ================================================================= */}
      <section className="py-14 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 mb-6 flex items-baseline justify-between">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#E88A24] mb-1">
              Đánh giá thực tế
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#07291B]">
              Được tin chọn bởi gia đình trẻ TP.HCM
            </h3>
          </div>
          <span className="hidden sm:inline text-xs text-[#594D35]">Rê chuột để dừng đọc</span>
        </div>

        <div className="marquee-track gap-5 px-5">
          {[...MARQUEE_REVIEWS, ...MARQUEE_REVIEWS].map((r, i) => (
            <div
              key={`${r.name}-${i}`}
              className="w-[320px] sm:w-[360px] shrink-0 bg-white rounded-3xl p-6 border border-[#006543]/12 shadow-sm"
            >
              <div className="flex items-center gap-1 text-[#E88A24] mb-3">
                {Array.from({ length: r.rating }).map((_, idx) => (
                  <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-[#594D35] leading-relaxed mb-4">“{r.quote}”</p>
              <div className="font-display font-bold text-sm text-[#07291B]">{r.name}</div>
              <div className="text-[11px] text-[#006543] font-semibold">{r.apartment}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FLOATING QUICK SUPPORT (Zalo OA + Hotline — Organica-style conversion boost) */}
      <div className="no-print hidden sm:flex fixed bottom-6 right-6 z-30 flex-col gap-2.5">
        <a
          href="https://zalo.me"
          target="_blank"
          rel="noreferrer"
          title="Chat Zalo OA GreenBox"
          className="h-11 px-4 rounded-full bg-[#0068FF] hover:bg-blue-600 text-white text-xs font-extrabold shadow-xl flex items-center gap-2 transition hover:-translate-y-0.5"
        >
          <span>Zalo Tư vấn</span>
        </a>
        <a
          href="tel:19006868"
          title="Gọi Hotline 1900 6868"
          className="h-11 px-4 rounded-full bg-[#006543] hover:bg-[#07291B] text-[#FFCE49] text-xs font-extrabold shadow-xl flex items-center gap-2 transition hover:-translate-y-0.5"
        >
          <span>1900 6868</span>
        </a>
      </div>

      {/* MOBILE STICKY ORDER BAR */}
      <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#006543]/15 px-4 py-3 flex items-center justify-between">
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

      {/* QUATEST 3 LAB MODAL */}
      <AnimatePresence>
        {labModalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLabModalOpen(false)}
            className="fixed inset-0 z-50 bg-[#07291B]/65 backdrop-blur-sm flex items-center justify-center p-4"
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
                  <h3 className="font-display font-extrabold text-xl text-[#07291B] mt-1">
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
                <div className="text-xs text-[#07291B] space-y-1">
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
