import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  ArrowRight,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  FileCheck2,
  Gift,
  Mail,
  MapPin,
  Package,
  PauseCircle,
  Play,
  PlayCircle,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  ThermometerSnowflake,
  X,
} from 'lucide-react';
import {
  BASE_ITEMS_70,
  FREESHIP_THRESHOLD,
  HCM_DISTRICTS,
  LEAFY_ITEMS_30,
  LOT_PASSPORTS,
  ORDER_TRACKING_STAGES,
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
import { OrderEmailPreviewModal } from '../../components/ui/OrderEmailPreviewModal';
import { Tilt3DCard } from '../../components/ui/Tilt3DCard';
import { FamilyGardenTab } from '../garden/FamilyGardenTab';
import type { B2COrder, ProduceItem, SubscriptionPlanId } from '../../types/greenbox';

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
    title: 'Thu hoạch theo đơn, 0% rau tồn kệ',
    desc: 'Chỉ phát lệnh cắt vườn đúng sản lượng khách đã đặt. Vận chuyển xe lạnh 10–15°C xuyên đêm từ Đắk Lắk về TP.HCM.',
    image: 'images/farm-harvest-team.jpeg',
  },
  {
    tag: '03 • Kiểm định QC 3 Chốt',
    title: 'Test nhanh BVTV & Truy xuất QR từng lô',
    desc: '100% lô rau test nhanh dư lượng thuốc BVTV/Nitrat âm tính tại vườn và kiểm nghiệm định kỳ tại trung tâm QUATEST 3.',
    image: 'images/hero-box.jpg',
  },
];

const MARQUEE_REVIEWS = [
  ...RESIDENT_REVIEWS,
  {
    name: 'Chị Mỹ Linh',
    apartment: 'Phường Thủ Thiêm • TP. Thủ Đức',
    rating: 5,
    quote: 'Chọn gói Eat-Clean 2,5kg có bảng định lượng từng gram rõ ràng, xà lách và cải bó xôi giòn ngọt hơn hẳn mua siêu thị.',
  },
  {
    name: 'Anh Đức Huy',
    apartment: 'Phường Tân Hưng • Quận 7',
    rating: 5,
    quote: 'Đặt hàng xong nhận email xác nhận ngay, tra mã đơn biết rõ lúc nào xe lạnh từ Đắk Lắk về tới kho HCM rất chuyên nghiệp.',
  },
];

export function GreenboxLanding() {
  const activeTab = useGreenboxStore((s) => s.activeTab);
  const setActiveTab = useGreenboxStore((s) => s.setActiveTab);
  const userEmail = useGreenboxStore((s) => s.userEmail);
  const setLoginModalOpen = useGreenboxStore((s) => s.setLoginModalOpen);

  const selectedPlanId = useGreenboxStore((s) => s.selectedPlanId);
  const setPlan = useGreenboxStore((s) => s.setPlan);
  const selectedDistrictId = useGreenboxStore((s) => s.selectedDistrictId);
  const setDistrict = useGreenboxStore((s) => s.setDistrict);
  const selectedWard = useGreenboxStore((s) => s.selectedWard);
  const setWard = useGreenboxStore((s) => s.setWard);

  const selectedLeafyIds = useGreenboxStore((s) => s.selectedLeafyIds);
  const toggleOrSwapLeafy = useGreenboxStore((s) => s.toggleOrSwapLeafy);
  const swappedBaseMap = useGreenboxStore((s) => s.swappedBaseMap);
  const swapBaseItem = useGreenboxStore((s) => s.swapBaseItem);
  const selectedAddonIds = useGreenboxStore((s) => s.selectedAddonIds);
  const setCartOpen = useGreenboxStore((s) => s.setCartOpen);

  const orders = useGreenboxStore((s) => s.orders);
  const selectedOrderId = useGreenboxStore((s) => s.selectedOrderId);
  const setSelectedOrderId = useGreenboxStore((s) => s.setSelectedOrderId);
  const advanceOrderTracking = useGreenboxStore((s) => s.advanceOrderTracking);
  const isNextWeekPaused = useGreenboxStore((s) => s.isNextWeekPaused);
  const toggleNextWeekPaused = useGreenboxStore((s) => s.toggleNextWeekPaused);
  const submitQualityTicket = useGreenboxStore((s) => s.submitQualityTicket);
  const qualityTickets = useGreenboxStore((s) => s.qualityTickets);
  const pushToast = useGreenboxStore((s) => s.pushToast);

  const [quickViewItem, setQuickViewItem] = useState<ProduceItem | null>(null);
  const [emailPreviewOrder, setEmailPreviewOrder] = useState<B2COrder | null>(null);
  const [labModalOpen, setLabModalOpen] = useState(false);
  const [issueModalOpen, setIssueModalOpen] = useState(false);
  const [issueItemName, setIssueItemName] = useState('Rau ăn lá trong hộp');
  const [issueReason, setIssueReason] = useState('Rau bị dập nhẹ trong quá trình vận chuyển');

  const [billingPeriod, setBillingPeriod] = useState<'week' | 'month' | 'quarter'>('week');
  const [dietFilter, setDietFilter] = useState<'all' | 'family' | 'mom_baby' | 'eatclean'>('all');
  const [searchCode, setSearchCode] = useState('');
  const [countdownSec, setCountdownSec] = useState(3 * 3600 + 28 * 60 + 45);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdownSec((prev) => (prev > 0 ? prev - 1 : 3 * 3600 + 59 * 60));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const cdH = String(Math.floor(countdownSec / 3600)).padStart(2, '0');
  const cdM = String(Math.floor((countdownSec % 3600) / 60)).padStart(2, '0');
  const cdS = String(countdownSec % 60).padStart(2, '0');

  const currentPlan = SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ?? SUBSCRIPTION_PLANS[0];
  const currentDistrict = HCM_DISTRICTS.find((d) => d.id === selectedDistrictId) ?? HCM_DISTRICTS[0];
  const currentWard = currentDistrict.wards.includes(selectedWard)
    ? selectedWard
    : currentDistrict.wards[0];

  const addonsTotal = selectedAddonIds.reduce(
    (s, id) => s + (CART_ADDONS.find((a) => a.id === id)?.price ?? 0),
    0
  );
  const totalPrice = currentPlan.priceTotal + addonsTotal;
  const dynamicMeals = generateDynamicMeals(selectedLeafyIds);
  const filteredLeafy =
    dietFilter === 'all'
      ? LEAFY_ITEMS_30
      : LEAFY_ITEMS_30.filter((item) => item.tags?.includes(dietFilter));

  const currentOrder = orders.find((o) => o.id === selectedOrderId) ?? orders[0];
  const myOrders = userEmail
    ? orders.filter((o) => o.customerEmail.toLowerCase() === userEmail.toLowerCase())
    : [];
  const primaryLot = LOT_PASSPORTS[0];

  const handleSelectLine = (line: 'trial' | 'family' | 'eatclean' | 'readytocook') => {
    if (line === 'trial') {
      setPlan('trial_1w');
      return;
    }
    const targetId = `${line}_${billingPeriod}` as SubscriptionPlanId;
    setPlan(targetId);
  };

  const handleSelectPeriod = (period: 'week' | 'month' | 'quarter') => {
    setBillingPeriod(period);
    if (
      currentPlan.line === 'family' ||
      currentPlan.line === 'eatclean' ||
      currentPlan.line === 'readytocook'
    ) {
      setPlan(`${currentPlan.line}_${period}` as SubscriptionPlanId);
    } else {
      setPlan(`family_${period}` as SubscriptionPlanId);
    }
  };

  const handleSearchOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = searchCode.trim().toUpperCase();
    if (!clean) return;
    const found = orders.find((o) => o.id.toUpperCase() === clean);
    if (found) {
      setSelectedOrderId(found.id);
      pushToast(`Đã tìm thấy vận đơn ${found.id} (${found.status})`, 'success');
    } else {
      pushToast(`Không tìm thấy mã đơn "${clean}". Thử nhập ${orders[0]?.id ?? 'GB-8841'}`, 'warning');
    }
  };

  const handleSubmitIssue = (e: React.FormEvent) => {
    e.preventDefault();
    submitQualityTicket(issueItemName, issueReason, currentOrder?.id);
    setIssueModalOpen(false);
  };

  const familyActivePlan =
    SUBSCRIPTION_PLANS.find((p) => p.line === 'family' && p.period === billingPeriod) ??
    SUBSCRIPTION_PLANS[1];
  const eatcleanActivePlan =
    SUBSCRIPTION_PLANS.find((p) => p.line === 'eatclean' && p.period === billingPeriod) ??
    SUBSCRIPTION_PLANS[4];
  const readyToCookActivePlan =
    SUBSCRIPTION_PLANS.find((p) => p.line === 'readytocook' && p.period === billingPeriod) ??
    SUBSCRIPTION_PLANS[7];

  return (
    <div id="top" className="relative">
      <AnimatePresence mode="wait">
        {/* ================================================================
            TAB 1: VỀ GREENBOX (GIỚI THIỆU • CAM KẾT • NĂNG LỰC • B2B)
        ================================================================ */}
        {activeTab === 'about' && (
          <motion.div
            key="tab-about"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {/* HERO */}
            <section className="relative overflow-hidden bg-gradient-to-b from-[#E2EFDC]/65 via-[#F5F0E6] to-[#F5F0E6] pt-10 pb-16 lg:pt-14 lg:pb-20">
              <div className="pointer-events-none absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#4BA83B]/15 blur-3xl" />
              <div className="pointer-events-none absolute bottom-0 -left-24 w-[360px] h-[360px] rounded-full bg-[#FFCE49]/20 blur-3xl" />

              <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center relative z-10">
                <div className="lg:col-span-6 space-y-6">
                  <div className="inline-flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#006543]/15 text-[#006543] text-xs font-bold shadow-xs">
                      <span className="w-2 h-2 rounded-full bg-[#4BA83B] animate-pulse" />
                      VietGAP TCVN 11892-1:2017 • Đắk Lắk → TP.HCM
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#07291B] text-[#FFCE49] text-xs font-mono font-bold">
                      <Clock className="w-3.5 h-3.5" />
                      Chốt đơn cắt vườn: {cdH}:{cdM}:{cdS}
                    </span>
                  </div>

                  <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[54px] text-[#07291B] leading-[1.08] tracking-tight">
                    Từ nông trang đến bàn ăn —{' '}
                    <span className="font-editorial italic font-semibold text-[#006543]">
                      trọn vị xanh
                    </span>{' '}
                    cho mỗi bữa cơm nhà.
                  </h1>

                  <p className="text-base sm:text-lg text-[#594D35] leading-relaxed max-w-xl">
                    Dịch vụ cung cấp gói rau củ an toàn định kỳ theo quy trình VietGAP, kết nối trực tiếp vùng trồng Đắk Lắk và nông trại đối tác đến hộ gia đình &amp; bếp ăn doanh nghiệp tại TP.HCM —{' '}
                    <strong className="text-[#006543]">Freeship đơn trên 500.000đ</strong>, kiểm hàng tươi ngon mới thanh toán.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      onClick={() => setActiveTab('shop')}
                      className="px-6 py-3.5 rounded-full bg-[#006543] hover:bg-[#07291B] text-white font-bold text-sm shadow-gb transition inline-flex items-center gap-2"
                    >
                      <span>Đặt hộp rau ngay</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setActiveTab('garden')}
                      className="px-6 py-3.5 rounded-full bg-[#FFCE49] hover:bg-[#E88A24] text-[#07291B] font-extrabold text-sm shadow-sm transition inline-flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Vườn rau gia đình</span>
                    </button>
                  </div>

                  {/* Key Capability Stats */}
                  <div className="grid grid-cols-3 gap-3 pt-2 max-w-lg">
                    {[
                      { num: '24 giờ', label: 'Từ vườn đến bếp' },
                      { num: '0% tồn kệ', label: 'Cắt đúng theo đơn' },
                      { num: '100% QC', label: 'Test nhanh & QUATEST 3' },
                    ].map((s) => (
                      <div
                        key={s.label}
                        className="p-3 rounded-2xl bg-white/85 border border-[#006543]/12 text-center"
                      >
                        <div className="font-display font-extrabold text-lg text-[#006543]">{s.num}</div>
                        <div className="text-[11px] font-semibold text-[#594D35]">{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right 3D Hero Card */}
                <div className="lg:col-span-6">
                  <Tilt3DCard maxTilt={8} className="rounded-[32px]">
                    <div className="relative rounded-[32px] overflow-hidden border-2 border-white shadow-2xl shadow-[#07291B]/15 bg-[#07291B] aspect-[4/3]">
                      <img
                        src="images/hero-lettuce.jpg"
                        alt="Nông trang GreenBox VietGAP"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#07291B]/80 via-transparent to-transparent" />
                      <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
                        <div className="px-4 py-3 rounded-2xl bg-white/92 backdrop-blur-md shadow-lg">
                          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#006543]">
                            Giá sát thị trường VietGAP
                          </div>
                          <div className="font-display font-extrabold text-xl text-[#07291B]">
                            Chỉ từ 154.000đ / hộp
                          </div>
                          <div className="text-[11px] text-[#594D35]">
                            Freeship đơn &gt; 500k • Dưới 500k đồng giá 15k ship
                          </div>
                        </div>
                        <div className="px-3.5 py-2 rounded-2xl bg-[#006543] text-white text-xs font-bold flex items-center gap-1.5 shadow-lg">
                          <ThermometerSnowflake className="w-4 h-4 text-[#FFCE49]" />
                          Chuỗi lạnh 12.4°C
                        </div>
                      </div>
                    </div>
                  </Tilt3DCard>
                </div>
              </div>
            </section>

            {/* 4 KHÔNG PROMISE STRIP */}
            <section className="py-6 bg-[#006543] text-white">
              <div className="max-w-7xl mx-auto px-5 sm:px-8">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { title: 'KHÔNG dư lượng thuốc BVTV', sub: 'Test nhanh 100% lô & kiểm định QUATEST 3' },
                    { title: 'KHÔNG chất bảo quản', sub: 'Giữ tươi hoàn toàn bằng chuỗi lạnh 10–15°C' },
                    { title: 'KHÔNG rau tồn kho kệ', sub: 'Chốt đơn xong mới cắt tại vườn Đắk Lắk' },
                    { title: 'KHÔNG qua thương lái', sub: 'Kết nối trực tiếp vùng trồng — giá tốt hơn siêu thị' },
                  ].map((item) => (
                    <div key={item.title} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-[#FFCE49] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs sm:text-sm font-extrabold">{item.title}</div>
                        <div className="text-[11px] text-[#DEEEB5]/90 mt-0.5">{item.sub}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* CAPABILITIES & QUALITY PILLARS */}
            <section className="py-16 lg:py-20 bg-white">
              <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E88A24]">
                      DỊCH VỤ & NĂNG LỰC GREENBOX
                    </div>
                    <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#07291B] mt-2 leading-tight">
                      Giải pháp đi chợ hiện đại
                      <br />
                      cho gia đình bận rộn
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      onClick={() => setLabModalOpen(true)}
                      className="px-5 py-3 rounded-full bg-[#F5F0E6] hover:bg-[#E2EFDC] text-[#006543] text-xs font-bold border border-[#006543]/15 transition inline-flex items-center gap-1.5"
                    >
                      <FileCheck2 className="w-4 h-4" /> Xem phiếu kiểm nghiệm QUATEST 3
                    </button>
                    <button
                      onClick={() => setActiveTab('shop')}
                      className="px-6 py-3 rounded-full bg-[#006543] hover:bg-[#07291B] text-white text-xs font-extrabold tracking-wide shadow-gb transition inline-flex items-center gap-2"
                    >
                      <span>CHỌN RAU CHO BỮA ĂN CỦA BẠN</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  {SERVICE_PILLARS.map((pillar) => (
                    <div
                      key={pillar.tag}
                      className="rounded-3xl overflow-hidden bg-[#F5F0E6]/75 border border-[#006543]/10 flex flex-col hover:shadow-xl hover:shadow-[#006543]/8 transition"
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-[#E2EFDC]">
                        <img
                          src={pillar.image}
                          alt={pillar.title}
                          className="w-full h-full object-cover hover:scale-105 transition duration-500"
                        />
                      </div>
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#006543]">
                          {pillar.tag}
                        </div>
                        <h3 className="font-display font-extrabold text-xl text-[#07291B] mt-1.5">
                          {pillar.title}
                        </h3>
                        <p className="text-sm text-[#594D35] leading-relaxed mt-2">{pillar.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* COVERAGE + B2B CAPABILITY */}
            <section className="py-16 bg-[#F5F0E6]">
              <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-6 items-stretch">
                {/* B2C Coverage */}
                <div className="lg:col-span-7 rounded-3xl bg-white p-7 border border-[#006543]/12 flex flex-col justify-between space-y-5">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#006543]">
                      Mạng lưới giao sáng TP.HCM (06:00 – 08:30)
                    </div>
                    <h3 className="font-display font-extrabold text-2xl text-[#07291B] mt-1">
                      Phủ sóng 10+ Quận/TP & Giao tận cửa theo Phường/Xã
                    </h3>
                    <p className="text-sm text-[#594D35] mt-2">
                      Khách hàng chọn trực tiếp Quận/Huyện và Phường/Xã khi đặt hàng. Miễn phí giao hàng cho mọi đơn trên 500.000đ (dưới 500k đồng giá 15.000đ ship).
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {HCM_DISTRICTS.map((d) => (
                      <span
                        key={d.id}
                        className="px-3 py-1.5 rounded-full bg-[#E2EFDC]/75 text-[#07291B] text-xs font-bold border border-[#006543]/15"
                      >
                        {d.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* B2B Capability */}
                <div className="lg:col-span-5 rounded-3xl bg-[#07291B] text-white p-7 flex flex-col justify-between space-y-5 relative overflow-hidden">
                  <div className="pointer-events-none absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-[#4BA83B]/20 blur-2xl" />
                  <div className="space-y-2.5 relative z-10">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#FFCE49] text-[11px] font-bold">
                      <Building2 className="w-3.5 h-3.5" /> Cung ứng B2B toàn TP.HCM
                    </span>
                    <h3 className="font-display font-extrabold text-2xl">
                      Trường mầm non, Nhà hàng & Bếp ăn doanh nghiệp
                    </h3>
                    <p className="text-xs text-[#DEEEB5]/90 leading-relaxed">
                      Cung ứng sỉ rau củ VietGAP từ 30–500 kg/ngày, giao trước 05:30 sáng kèm đầy đủ hóa đơn VAT, biên bản test nhanh & hồ sơ truy xuất nguồn gốc.
                    </p>
                  </div>
                  <a
                    href="tel:19006868"
                    className="relative z-10 w-full py-3 rounded-full bg-[#FFCE49] hover:bg-[#E88A24] text-[#07291B] font-extrabold text-xs text-center transition"
                  >
                    Liên hệ báo giá B2B — Hotline 1900 6868
                  </a>
                </div>
              </div>
            </section>

            {/* REVIEWS MARQUEE */}
            <section className="py-14 bg-white overflow-hidden border-t border-[#006543]/10">
              <div className="max-w-7xl mx-auto px-5 sm:px-8 mb-8 text-center">
                <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E88A24]">
                  KHÁCH HÀNG NÓI GÌ VỀ GREENBOX
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#07291B] mt-1">
                  Hơn 1.200+ bữa cơm sạch mỗi tuần tại TP.HCM
                </h2>
              </div>
              <div className="flex gap-5 px-5 overflow-x-auto pb-2 max-w-7xl mx-auto">
                {MARQUEE_REVIEWS.slice(0, 3).map((r, i) => (
                  <div
                    key={i}
                    className="min-w-[300px] flex-1 p-6 rounded-3xl bg-[#F5F0E6]/70 border border-[#006543]/12 space-y-3"
                  >
                    <div className="flex items-center gap-0.5 text-[#E88A24]">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-[#07291B] leading-relaxed italic">“{r.quote}”</p>
                    <div className="pt-2 border-t border-[#006543]/10">
                      <div className="font-bold text-xs text-[#006543]">{r.name}</div>
                      <div className="text-[11px] text-[#594D35]">{r.apartment}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </motion.div>
        )}

        {/* ================================================================
            TAB 2: ĐẶT HỘP RAU (DANH MỤC SẢN PHẨM • GIÁ SÁT THỊ TRƯỜNG • ĐỊNH LƯỢNG RÕ RÀNG)
        ================================================================ */}
        {activeTab === 'shop' && (
          <motion.div
            key="tab-shop"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="py-10 lg:py-14 bg-[#F5F0E6]"
          >
            <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
              {/* Top Heading + District/Ward Bar */}
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E88A24]">
                    DANH MỤC SẢN PHẨM & ĐẶT HỘP RAU
                  </div>
                  <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#07291B] mt-1">
                    Chọn gói rau & Tùy chỉnh thực đơn
                  </h1>
                  <p className="text-sm text-[#594D35] mt-1">
                    Giá bán sát thị trường VietGAP TP.HCM (~47k–59k/kg) • Minh bạch định lượng từng gram • Kiểm hàng mới trả tiền.
                  </p>
                </div>

                {/* Realistic District & Ward Quick Selector */}
                <div className="p-3 rounded-2xl bg-white border border-[#006543]/15 shadow-xs flex flex-wrap items-center gap-2.5 text-xs">
                  <div className="flex items-center gap-1.5 text-[#006543] font-bold">
                    <MapPin className="w-4 h-4" />
                    <span>Giao tới:</span>
                  </div>
                  <select
                    value={currentDistrict.id}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-[#F5F0E6] border border-[#006543]/15 font-bold text-[#07291B] outline-none"
                  >
                    {HCM_DISTRICTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={currentWard}
                    onChange={(e) => setWard(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-[#F5F0E6] border border-[#006543]/15 font-semibold text-[#07291B] outline-none"
                  >
                    {currentDistrict.wards.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                  <span className="px-2.5 py-1 rounded-full bg-[#E2EFDC] text-[#006543] font-bold text-[11px]">
                    {currentDistrict.deliveryDays} • Freeship &gt; 500k
                  </span>
                </div>
              </div>

              {/* STEP 1: 3 PACKAGES WITH CLEAR PRICE & CYCLE SWITCHER */}
              <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#006543]/15 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#006543]">
                      Bước 1 • Chọn gói hộp phù hợp
                    </span>
                    <h2 className="font-display font-extrabold text-xl text-[#07291B]">
                      4 Gói rau VietGAP tiêu chuẩn
                    </h2>
                  </div>

                  {/* Billing Period Switcher for Family, Eat-Clean & Ready-To-Cook */}
                  <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F5F0E6] border border-[#006543]/12 text-xs">
                    {[
                      { id: 'week', label: 'Theo Tuần' },
                      { id: 'month', label: 'Theo Tháng (4 hộp)' },
                      { id: 'quarter', label: 'Theo Quý (12 hộp)' },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectPeriod(p.id as 'week' | 'month' | 'quarter')}
                        className={`px-3.5 py-1.5 rounded-full font-bold transition ${
                          billingPeriod === p.id
                            ? 'bg-[#006543] text-white shadow-xs'
                            : 'text-[#594D35] hover:text-[#006543]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4 Plan Cards */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {/* Card 1: Trial */}
                  {(() => {
                    const trial = SUBSCRIPTION_PLANS[0];
                    const active = currentPlan.line === 'trial';
                    return (
                      <button
                        type="button"
                        onClick={() => handleSelectLine('trial')}
                        className={`text-left p-4 rounded-2xl border-2 transition flex flex-col justify-between space-y-3 ${
                          active
                            ? 'border-[#006543] bg-[#E2EFDC]/45 shadow-md'
                            : 'border-[#006543]/12 bg-[#F5F0E6]/40 hover:border-[#006543]/40'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="px-2 py-0.5 rounded-full bg-white text-[#72371E] text-[10px] font-extrabold border border-[#006543]/15">
                              {trial.weightLabel} • 5 món
                            </span>
                            {active && <CheckCircle2 className="w-4 h-4 text-[#006543]" />}
                          </div>
                          <div className="font-display font-extrabold text-base text-[#07291B]">
                            Hộp Dùng Thử Cá Nhân
                          </div>
                          <div className="text-[11px] text-[#594D35]">{trial.mealsEstimate}</div>
                        </div>
                        <div className="pt-2 border-t border-[#006543]/10">
                          <div className="flex items-baseline gap-1.5 flex-wrap">
                            <span className="font-display font-extrabold text-xl text-[#006543] font-mono">
                              {fmtVND(trial.pricePerBox)}
                            </span>
                            <span className="text-[11px] text-slate-400 line-through font-mono">
                              {fmtVND(trial.retailRefTotal)}
                            </span>
                          </div>
                          <div className="text-[10px] font-semibold text-[#594D35] mt-0.5">
                            Giao 1 lần • 3 củ quả + 2 rau lá
                          </div>
                        </div>
                      </button>
                    );
                  })()}

                  {/* Card 2: Family */}
                  {(() => {
                    const active = currentPlan.line === 'family';
                    return (
                      <button
                        type="button"
                        onClick={() => handleSelectLine('family')}
                        className={`text-left p-4 rounded-2xl border-2 transition flex flex-col justify-between space-y-3 ${
                          active
                            ? 'border-[#006543] bg-[#E2EFDC]/45 shadow-md'
                            : 'border-[#006543]/12 bg-[#F5F0E6]/40 hover:border-[#006543]/40'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="px-2 py-0.5 rounded-full bg-[#FFCE49] text-[#07291B] text-[10px] font-extrabold">
                              Bestseller • {familyActivePlan.weightLabel}
                            </span>
                            {active && <CheckCircle2 className="w-4 h-4 text-[#006543]" />}
                          </div>
                          <div className="font-display font-extrabold text-base text-[#07291B]">
                            Hộp Gia đình trẻ
                          </div>
                          <div className="text-[11px] text-[#594D35]">{familyActivePlan.mealsEstimate}</div>
                        </div>
                        <div className="pt-2 border-t border-[#006543]/10">
                          <div className="flex items-baseline gap-1.5 flex-wrap">
                            <span className="font-display font-extrabold text-xl text-[#006543] font-mono">
                              {fmtVND(familyActivePlan.pricePerBox)}
                            </span>
                            <span className="text-[10px] text-[#594D35] font-semibold">/hộp</span>
                            <span className="text-[11px] text-slate-400 line-through font-mono">
                              {fmtVND(familyActivePlan.retailRefTotal)}
                            </span>
                          </div>
                          <div className="text-[10px] font-semibold text-[#006543] mt-0.5">
                            Gói {familyActivePlan.shortPeriod}: {fmtVND(familyActivePlan.priceTotal)}
                          </div>
                        </div>
                      </button>
                    );
                  })()}

                  {/* Card 3: Eat-Clean & Gym */}
                  {(() => {
                    const active = currentPlan.line === 'eatclean';
                    return (
                      <button
                        type="button"
                        onClick={() => handleSelectLine('eatclean')}
                        className={`text-left p-4 rounded-2xl border-2 transition flex flex-col justify-between space-y-3 ${
                          active
                            ? 'border-[#006543] bg-[#E2EFDC]/45 shadow-md'
                            : 'border-[#006543]/12 bg-[#F5F0E6]/40 hover:border-[#006543]/40'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="px-2 py-0.5 rounded-full bg-white text-[#006543] text-[10px] font-extrabold border border-[#006543]/20">
                              {eatcleanActivePlan.weightLabel} • Giàu xơ
                            </span>
                            {active && <CheckCircle2 className="w-4 h-4 text-[#006543]" />}
                          </div>
                          <div className="font-display font-extrabold text-base text-[#07291B]">
                            EAT-CLEAN &amp; GYM
                          </div>
                          <div className="text-[11px] text-[#594D35]">{eatcleanActivePlan.mealsEstimate}</div>
                        </div>
                        <div className="pt-2 border-t border-[#006543]/10">
                          <div className="flex items-baseline gap-1.5 flex-wrap">
                            <span className="font-display font-extrabold text-xl text-[#006543] font-mono">
                              {fmtVND(eatcleanActivePlan.pricePerBox)}
                            </span>
                            <span className="text-[10px] text-[#594D35] font-semibold">/hộp</span>
                            <span className="text-[11px] text-slate-400 line-through font-mono">
                              {fmtVND(eatcleanActivePlan.retailRefTotal)}
                            </span>
                          </div>
                          <div className="text-[10px] font-semibold text-[#006543] mt-0.5">
                            Gói {eatcleanActivePlan.shortPeriod}: {fmtVND(eatcleanActivePlan.priceTotal)}
                          </div>
                        </div>
                      </button>
                    );
                  })()}

                  {/* Card 4: READY-TO-COOK */}
                  {(() => {
                    const active = currentPlan.line === 'readytocook';
                    return (
                      <button
                        type="button"
                        onClick={() => handleSelectLine('readytocook')}
                        className={`text-left p-4 rounded-2xl border-2 transition flex flex-col justify-between space-y-3 ${
                          active
                            ? 'border-[#006543] bg-[#E2EFDC]/45 shadow-md'
                            : 'border-[#006543]/12 bg-[#F5F0E6]/40 hover:border-[#006543]/40'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="px-2 py-0.5 rounded-full bg-[#E88A24]/15 text-[#72371E] text-[10px] font-extrabold">
                              Sơ chế sẵn • {readyToCookActivePlan.weightLabel}
                            </span>
                            {active && <CheckCircle2 className="w-4 h-4 text-[#006543]" />}
                          </div>
                          <div className="font-display font-extrabold text-base text-[#07291B]">
                            READY-TO-COOK
                          </div>
                          <div className="text-[11px] text-[#594D35]">{readyToCookActivePlan.mealsEstimate}</div>
                        </div>
                        <div className="pt-2 border-t border-[#006543]/10">
                          <div className="flex items-baseline gap-1.5 flex-wrap">
                            <span className="font-display font-extrabold text-xl text-[#006543] font-mono">
                              {fmtVND(readyToCookActivePlan.pricePerBox)}
                            </span>
                            <span className="text-[10px] text-[#594D35] font-semibold">/hộp</span>
                            <span className="text-[11px] text-slate-400 line-through font-mono">
                              {fmtVND(readyToCookActivePlan.retailRefTotal)}
                            </span>
                          </div>
                          <div className="text-[10px] font-semibold text-[#006543] mt-0.5">
                            Gói {readyToCookActivePlan.shortPeriod}: {fmtVND(readyToCookActivePlan.priceTotal)}
                          </div>
                        </div>
                      </button>
                    );
                  })()}
                </div>

                {/* TRANSPARENT WEIGHT & INGREDIENT BREAKDOWN PANEL FOR SELECTED PLAN */}
                <div className="rounded-2xl bg-[#F5F0E6]/85 border border-[#006543]/15 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#006543]/12">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-[#006543]" />
                      <span className="font-display font-extrabold text-sm text-[#07291B]">
                        Chi tiết bên trong {currentPlan.name} ({currentPlan.weightLabel}):
                      </span>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#006543] text-white text-[11px] font-bold">
                      Tiết kiệm ~{fmtVND(currentPlan.retailRefTotal - currentPlan.pricePerBox)} / hộp so với mua lẻ
                    </span>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3 pt-3 text-xs">
                    <div className="p-3 rounded-xl bg-white border border-[#006543]/10">
                      <div className="font-extrabold text-[#72371E] mb-1.5">
                        1. Củ quả nền Đắk Lắk ({currentPlan.baseCount} món)
                      </div>
                      <ul className="space-y-1 text-[#07291B]">
                        {currentPlan.includedBaseSpecs.map((spec) => {
                          const base = BASE_ITEMS_70.find((b) => b.id === spec.itemId);
                          const displayName = swappedBaseMap[spec.itemId] ?? base?.shortName ?? spec.itemId;
                          return (
                            <li key={spec.itemId} className="flex justify-between">
                              <span>• {displayName}</span>
                              <strong className="font-mono text-[#006543]">{spec.weightLabel}</strong>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-[#006543]/10">
                      <div className="font-extrabold text-[#72371E] mb-1.5">
                        2. Rau ăn lá tự chọn ({currentPlan.leafyCount} món × {currentPlan.leafyGramLabel})
                      </div>
                      <ul className="space-y-1 text-[#07291B]">
                        {selectedLeafyIds.map((id) => {
                          const leaf = LEAFY_ITEMS_30.find((l) => l.id === id);
                          return (
                            <li key={id} className="flex justify-between">
                              <span>• {leaf?.shortName ?? id}</span>
                              <strong className="font-mono text-[#006543]">{currentPlan.leafyGramLabel}</strong>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <div className="p-3 rounded-xl bg-[#E2EFDC]/60 border border-[#006543]/15 flex flex-col justify-between">
                      <div>
                        <div className="font-extrabold text-[#006543] mb-1.5 flex items-center gap-1">
                          <Gift className="w-3.5 h-3.5" /> 3. Quà tặng & Định mức
                        </div>
                        <div className="text-[#07291B]">• Tặng gói Hành lá + Ngò rí + Ớt (<strong>100g</strong>)</div>
                        <div className="text-[#594D35] mt-1">• Đủ dùng: <strong>{currentPlan.mealsEstimate}</strong></div>
                      </div>
                      <div className="pt-2 mt-2 border-t border-[#006543]/15 font-bold text-[#006543]">
                        Tổng khối lượng: {currentPlan.weightLabel} + 100g gia vị
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* STEP 2: PRODUCT CATALOG + 3D CRATE */}
              <div className="grid lg:grid-cols-12 gap-7 items-start">
                <div className="lg:col-span-8 space-y-7">
                  {/* Base Items (only those in selected plan) */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-extrabold text-lg text-[#07291B]">
                        Củ quả nền trong gói ({currentPlan.baseCount} món • Bấm đổi miễn phí nếu không thích)
                      </h3>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3.5">
                      {currentPlan.includedBaseSpecs.map((spec) => {
                        const item = BASE_ITEMS_70.find((b) => b.id === spec.itemId);
                        if (!item) return null;
                        const swappedName = swappedBaseMap[item.id];
                        const swapOpt = BASE_SWAP_OPTIONS[item.id];
                        return (
                          <div
                            key={item.id}
                            className="p-3.5 rounded-2xl bg-white border border-[#006543]/12 flex items-center gap-3.5 hover:shadow-md transition"
                          >
                            <img
                              src={swappedName && swapOpt ? swapOpt.image : item.image}
                              alt={swappedName ?? item.shortName}
                              onClick={() => setQuickViewItem(item)}
                              className="w-20 h-20 rounded-xl object-cover bg-[#F5F0E6] cursor-pointer shrink-0 border border-[#006543]/10"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-bold text-sm text-[#07291B] truncate">
                                  {swappedName ?? item.shortName}
                                </span>
                                <span className="font-mono text-xs font-extrabold text-[#006543] shrink-0">
                                  {spec.weightLabel}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 mt-1">
                                <span className="px-1.5 py-0.5 rounded bg-[#E2EFDC] text-[#006543] text-[10px] font-bold">
                                  VietGAP ✓
                                </span>
                                {item.retailRefPrice && (
                                  <span className="text-[11px] text-slate-400 line-through font-mono">
                                    Lẻ ~{fmtVND(item.retailRefPrice)}
                                  </span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => swapBaseItem(item.id)}
                                className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#E88A24] hover:text-[#72371E] transition"
                              >
                                <RefreshCw className="w-3 h-3" />
                                {swappedName
                                  ? `Đổi lại ${item.shortName}`
                                  : `Đổi sang ${swapOpt?.name ?? 'món khác'}`}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Leafy Vegetables Picker with Diet Filter */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display font-extrabold text-lg text-[#07291B]">
                          Chọn {currentPlan.leafyCount} món rau ăn liền ({currentPlan.leafyGramLabel}/món)
                        </h3>
                        <p className="text-xs text-[#594D35]">
                          Đang chọn <strong>{selectedLeafyIds.length}/{currentPlan.leafyCount}</strong> món — bấm vào ảnh để xem thông tin dinh dưỡng & test nhanh.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { id: 'all', label: `Tất cả (${LEAFY_ITEMS_30.length})` },
                          { id: 'family', label: 'Cơm gia đình 15p' },
                          { id: 'mom_baby', label: 'Mẹ & Bé ăn dặm' },
                          { id: 'eatclean', label: 'Eat-Clean & Gym' },
                        ].map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setDietFilter(f.id as typeof dietFilter)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                              dietFilter === f.id
                                ? 'bg-[#006543] text-white'
                                : 'bg-white text-[#594D35] border border-[#006543]/15 hover:border-[#006543]'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                      {filteredLeafy.map((item) => {
                        const selected = selectedLeafyIds.includes(item.id);
                        return (
                          <div
                            key={item.id}
                            className={`rounded-2xl bg-white border-2 overflow-hidden flex flex-col transition ${
                              selected
                                ? 'border-[#006543] shadow-md shadow-[#006543]/12'
                                : 'border-transparent hover:border-[#006543]/30 shadow-xs'
                            }`}
                          >
                            <div
                              onClick={() => setQuickViewItem(item)}
                              className="relative aspect-square bg-[#F5F0E6]/40 cursor-pointer overflow-hidden"
                            >
                              <img
                                src={item.image}
                                alt={item.shortName}
                                className="w-full h-full object-cover hover:scale-105 transition duration-300"
                              />
                              <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-white/92 text-[#006543] text-[9px] font-extrabold shadow-xs">
                                VietGAP ✓
                              </span>
                              {selected && (
                                <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#006543] text-white flex items-center justify-center shadow">
                                  <Check className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </div>

                            <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                              <div>
                                <div className="font-bold text-xs text-[#07291B] leading-snug">
                                  {item.shortName}
                                </div>
                                <div className="flex items-center justify-between text-[11px] mt-1">
                                  <span className="font-mono font-bold text-[#006543]">
                                    {currentPlan.leafyGramLabel}
                                  </span>
                                  {item.retailRefPrice && (
                                    <span className="font-mono text-slate-400 line-through">
                                      {fmtVND(item.retailRefPrice)}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => toggleOrSwapLeafy(item.id)}
                                className={`w-full py-1.5 rounded-xl text-[11px] font-bold transition ${
                                  selected
                                    ? 'bg-[#E2EFDC] text-[#006543]'
                                    : 'bg-[#F5F0E6] hover:bg-[#006543] text-[#07291B] hover:text-white'
                                }`}
                              >
                                {selected ? 'Đã chọn ✓' : '+ Chọn vào hộp'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Sticky Right Summary Crate */}
                <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
                  <div className="rounded-3xl bg-white border border-[#006543]/15 p-5 shadow-lg space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#E88A24]">
                          Hộp rau của bạn
                        </div>
                        <h3 className="font-display font-extrabold text-lg text-[#07291B]">
                          {currentPlan.name}
                        </h3>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#E2EFDC] text-[#006543] font-mono text-xs font-extrabold">
                        {currentPlan.weightLabel}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F5F0E6]/80 space-y-1.5 text-xs">
                      <div className="flex justify-between text-[#594D35]">
                        <span>Mua lẻ VietGAP tương đương</span>
                        <span className="font-mono line-through">
                          ~{fmtVND(currentPlan.retailRefTotal * currentPlan.boxes)}
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline">
                        <span className="font-bold text-[#07291B]">Giá tại GreenBox</span>
                        <span className="font-display font-extrabold text-2xl text-[#006543] font-mono">
                          {fmtVND(totalPrice)}
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-[#006543]">
                        {totalPrice >= FREESHIP_THRESHOLD
                          ? '✓ Miễn phí giao hàng tận cửa tại ' + currentDistrict.name
                          : '+15.000đ phí ship đồng giá (Freeship đơn > 500k)'}
                      </div>
                    </div>

                    {/* Dynamic 3-Meal Idea */}
                    <div className="space-y-2">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#72371E] flex items-center gap-1.5">
                        <ChefHat className="w-3.5 h-3.5 text-[#006543]" /> Gợi ý nấu nhanh từ hộp bạn chọn
                      </div>
                      {dynamicMeals.map((m) => (
                        <div
                          key={m.day}
                          className="px-3 py-2 rounded-xl bg-[#F5F0E6]/60 text-[11px] text-[#07291B] flex items-center justify-between gap-2"
                        >
                          <span className="truncate">
                            <strong>{m.day}:</strong> {m.title}
                          </span>
                          <span className="font-mono text-[10px] text-[#006543] shrink-0">{m.prepTime}</span>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setCartOpen(true)}
                      className="w-full py-3.5 rounded-full bg-[#006543] hover:bg-[#07291B] text-white font-bold text-sm shadow-gb transition flex items-center justify-center gap-2"
                    >
                      <ShoppingBag className="w-4 h-4 text-[#FFCE49]" />
                      <span>Đặt hộp & Chọn địa chỉ giao</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <div className="flex items-center justify-center gap-4 text-[11px] text-[#594D35] pt-1">
                      <span className="flex items-center gap-1">
                        <Banknote className="w-3.5 h-3.5 text-[#006543]" /> Hỗ trợ COD
                      </span>
                      <span className="flex items-center gap-1">
                        <QrCode className="w-3.5 h-3.5 text-[#006543]" /> VietQR 24/7
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ================================================================
            TAB 3: VƯỜN RAU GIA ĐÌNH ("BẠN CHỌN RAU – GREENBOX TRỒNG")
        ================================================================ */}
        {activeTab === 'garden' && <FamilyGardenTab />}

        {/* ================================================================
            TAB 4: TRA CỨU ĐƠN HÀNG (ORDER TRACKING THỰC TẾ 6 CHẶNG ĐẮK LẮK -> HCM)
        ================================================================ */}
        {activeTab === 'tracking' && (
          <motion.div
            key="tab-tracking"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="py-10 lg:py-14 bg-[#F5F0E6]"
          >
            <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-7">
              {/* Top Header + Order Search */}
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E88A24]">
                    TRA CỨU VẬN ĐƠN & LỘ TRÌNH DỰ KIẾN
                  </div>
                  <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#07291B] mt-1">
                    Theo dõi đơn hàng của bạn
                  </h1>
                  <p className="text-sm text-[#594D35] mt-1">
                    Nhập mã đơn hàng hoặc đăng nhập Gmail để xem chi tiết từng chặng từ lúc cắt vườn Đắk Lắk đến khi giao tận nhà.
                  </p>
                </div>

                <form onSubmit={handleSearchOrder} className="flex gap-2 w-full lg:w-auto">
                  <div className="relative flex-1 lg:w-64">
                    <Search className="w-4 h-4 text-[#006543] absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      placeholder="Nhập mã đơn (VD: GB-8841)"
                      value={searchCode}
                      onChange={(e) => setSearchCode(e.target.value)}
                      className="w-full pl-10 pr-3 py-3 rounded-full bg-white border border-[#006543]/20 focus:border-[#006543] outline-none text-xs font-mono uppercase text-[#07291B]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-3 rounded-full bg-[#006543] hover:bg-[#07291B] text-white text-xs font-bold transition shrink-0"
                  >
                    Tra cứu
                  </button>
                </form>
              </div>

              {/* Account Order Switcher Strip */}
              <div className="p-4 rounded-2xl bg-white border border-[#006543]/12 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#594D35]">
                    {userEmail ? `Đơn hàng (${userEmail}):` : 'Chọn nhanh mã đơn để xem:'}
                  </span>
                  {(myOrders.length > 0 ? myOrders : orders.slice(0, 4)).map((o) => {
                    const active = currentOrder?.id === o.id;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setSelectedOrderId(o.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-bold transition ${
                          active
                            ? 'bg-[#006543] text-white shadow-xs'
                            : 'bg-[#F5F0E6] text-[#07291B] hover:bg-[#E2EFDC]'
                        }`}
                      >
                        #{o.id} • {o.planName.split('—')[0].trim()}
                      </button>
                    );
                  })}
                </div>

                {!userEmail && (
                  <button
                    type="button"
                    onClick={() => setLoginModalOpen(true)}
                    className="px-4 py-1.5 rounded-full bg-[#E2EFDC] hover:bg-[#006543] text-[#006543] hover:text-white text-xs font-bold transition inline-flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" /> Đăng nhập Gmail để lọc đơn của bạn
                  </button>
                )}
              </div>

              {currentOrder && (
                <div className="grid lg:grid-cols-12 gap-7 items-start">
                  {/* Left: 6-Stage Realistic Logistics Timeline */}
                  <div className="lg:col-span-7 rounded-3xl bg-white border border-[#006543]/15 p-6 sm:p-7 shadow-sm space-y-6">
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#006543]/12">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#E2EFDC] text-[#006543] font-mono text-xs font-extrabold">
                            #{currentOrder.id}
                          </span>
                          <span className="text-xs font-bold text-[#594D35]">
                            Đặt lúc {currentOrder.createdAt}
                          </span>
                        </div>
                        <h2 className="font-display font-extrabold text-xl text-[#07291B] mt-1.5">
                          Lộ trình dự kiến: Đắk Lắk → {currentOrder.district}
                        </h2>
                        <p className="text-xs text-[#594D35] mt-0.5">
                          Người nhận: <strong>{currentOrder.customerName}</strong> ({currentOrder.customerEmail})
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setEmailPreviewOrder(currentOrder)}
                          className="px-3.5 py-2 rounded-full bg-[#F5F0E6] hover:bg-[#E2EFDC] text-[#006543] text-xs font-bold inline-flex items-center gap-1.5 transition"
                        >
                          <Mail className="w-3.5 h-3.5" /> Xem Email xác nhận
                        </button>
                        <button
                          type="button"
                          onClick={() => advanceOrderTracking(currentOrder.id)}
                          className="px-3.5 py-2 rounded-full bg-[#006543] hover:bg-[#07291B] text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                        >
                          <Play className="w-3.5 h-3.5 text-[#FFCE49]" /> Mô phỏng chặng tiếp theo
                        </button>
                      </div>
                    </div>

                    {/* 6-Stage Vertical Timeline */}
                    <div className="relative pl-8 space-y-6 before:content-[''] before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#006543]/15">
                      {ORDER_TRACKING_STAGES.map((stage, idx) => {
                        const isDone = idx < currentOrder.trackingStep;
                        const isCurrent = idx === currentOrder.trackingStep;
                        const locationText =
                          idx === ORDER_TRACKING_STAGES.length - 1
                            ? `${currentOrder.ward}, ${currentOrder.district}`
                            : stage.location;

                        return (
                          <div key={stage.key} className="relative">
                            <div
                              className={`absolute -left-8 top-0.5 w-6 h-6 rounded-full flex items-center justify-center border-2 transition ${
                                isDone
                                  ? 'bg-[#006543] border-[#006543] text-white'
                                  : isCurrent
                                  ? 'bg-[#FFCE49] border-[#006543] text-[#07291B] scale-110 shadow-md'
                                  : 'bg-white border-[#006543]/25 text-slate-400'
                              }`}
                            >
                              {isDone ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <span className="text-[10px] font-mono font-extrabold">{idx + 1}</span>
                              )}
                            </div>

                            <div
                              className={`p-4 rounded-2xl border transition ${
                                isCurrent
                                  ? 'bg-[#E2EFDC]/55 border-[#006543] shadow-xs'
                                  : isDone
                                  ? 'bg-[#F5F0E6]/45 border-[#006543]/12'
                                  : 'bg-white border-slate-200/80 opacity-75'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="font-display font-extrabold text-sm text-[#07291B] flex items-center gap-2">
                                  <span>{stage.title}</span>
                                  {isCurrent && (
                                    <span className="px-2 py-0.5 rounded-full bg-[#006543] text-white text-[10px] font-bold">
                                      Đang xử lý
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] font-mono font-bold text-[#006543]">
                                  {stage.etaLabel}
                                </span>
                              </div>
                              <div className="text-[11px] font-semibold text-[#72371E] mt-1 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#006543]" /> {locationText}
                              </div>
                              <p className="text-xs text-[#594D35] mt-1.5 leading-relaxed">
                                {stage.detail}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right: Order Invoice + Member Controls + QR Lot Passport */}
                  <div className="lg:col-span-5 space-y-5">
                    {/* Order Summary Card */}
                    <div className="rounded-3xl bg-white border border-[#006543]/15 p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-extrabold text-base text-[#07291B]">
                          Chi tiết đơn #{currentOrder.id}
                        </h3>
                        <span className="px-2.5 py-1 rounded-full bg-[#F5F0E6] text-[#72371E] text-[11px] font-bold">
                          {currentOrder.paymentMethod === 'cod' ? 'Trả tiền sau (COD)' : 'Chuyển khoản VietQR'}
                        </span>
                      </div>

                      <div className="text-xs text-[#594D35] space-y-1 bg-[#F5F0E6]/70 p-3.5 rounded-2xl">
                        <div className="font-bold text-[#07291B]">{currentOrder.streetAddress}</div>
                        <div>{currentOrder.ward}, {currentOrder.district}, TP.HCM</div>
                        <div>Khung giờ: <strong>{currentOrder.deliveryWindow}</strong> • SĐT: {currentOrder.phone}</div>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <div className="font-bold text-[#72371E]">
                          {currentOrder.planName} ({currentOrder.weightLabel}):
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {[...currentOrder.baseItemsSummary, ...currentOrder.leafyItemsSummary].map((it, idx) => (
                            <div
                              key={idx}
                              className="px-2.5 py-1.5 rounded-lg bg-[#F5F0E6]/60 flex justify-between text-[11px]"
                            >
                              <span className="truncate">{it.name}</span>
                              <strong className="font-mono text-[#006543] ml-1">{it.weightLabel}</strong>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#006543]/12 flex items-baseline justify-between">
                        <span className="text-xs font-bold text-[#594D35]">Tổng thanh toán</span>
                        <span className="font-display font-extrabold text-2xl text-[#006543] font-mono">
                          {fmtVND(currentOrder.totalAmount)}
                        </span>
                      </div>
                    </div>

                    {/* Member Retention Controls (Pause 1-tap & 24h 1-for-1 QC Ticket) */}
                    <div className="rounded-3xl bg-white border border-[#006543]/15 p-5 space-y-3">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#72371E]">
                        Quyền lợi & Hỗ trợ sau bán
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={toggleNextWeekPaused}
                          className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-start gap-1 transition ${
                            isNextWeekPaused
                              ? 'bg-[#FFCE49]/30 border-[#E88A24] text-[#72371E]'
                              : 'bg-[#F5F0E6]/70 border-[#006543]/15 text-[#07291B] hover:border-[#006543]'
                          }`}
                        >
                          {isNextWeekPaused ? (
                            <PlayCircle className="w-4 h-4 text-[#E88A24]" />
                          ) : (
                            <PauseCircle className="w-4 h-4 text-[#006543]" />
                          )}
                          <span>{isNextWeekPaused ? 'Mở lại tuần sau' : 'Tạm dừng tuần tới'}</span>
                          <span className="text-[10px] font-normal opacity-80">Bảo lưu 100% không mất phí</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setIssueModalOpen(true)}
                          className="p-3 rounded-2xl border bg-[#F5F0E6]/70 border-[#006543]/15 hover:border-[#006543] text-[#07291B] text-xs font-bold flex flex-col items-start gap-1 transition"
                        >
                          <AlertCircle className="w-4 h-4 text-[#E88A24]" />
                          <span>Báo lỗi 1 đổi 1 (24h)</span>
                          <span className="text-[10px] font-normal opacity-80">Truy mã lô & bù 100%</span>
                        </button>
                      </div>

                      {qualityTickets.length > 0 && (
                        <div className="p-3 rounded-xl bg-[#E2EFDC]/60 text-[11px] text-[#07291B]">
                          <strong>Phiếu gần nhất:</strong> {qualityTickets[0].id} ({qualityTickets[0].itemName}) —{' '}
                          <span className="text-[#006543] font-bold">{qualityTickets[0].status}</span>
                        </div>
                      )}
                    </div>

                    {/* Compact QR Lot Passport */}
                    <div className="rounded-3xl bg-[#07291B] text-white p-5 flex items-center gap-4">
                      <div className="p-2.5 rounded-2xl bg-white shrink-0">
                        <QRCodeSVG value={`GREENBOX|LOT:${currentOrder.lotCode}`} size={76} fgColor="#006543" />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#FFCE49]">
                          Hộ chiếu lô rau • {currentOrder.lotCode}
                        </div>
                        <div className="font-bold text-sm truncate">{primaryLot.farmName}</div>
                        <div className="text-[11px] text-[#DEEEB5]">
                          Test nhanh BVTV: Âm tính • Xe lạnh {primaryLot.temp}
                        </div>
                        <button
                          type="button"
                          onClick={() => setLabModalOpen(true)}
                          className="text-[11px] font-bold text-[#FFCE49] hover:underline inline-flex items-center gap-1 pt-0.5"
                        >
                          <FileCheck2 className="w-3.5 h-3.5" /> Xem phiếu QUATEST 3 →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING ZALO + HOTLINE QUICK SUPPORT */}
      <div className="no-print fixed bottom-5 right-5 z-30 flex flex-col gap-2">
        <a
          href="tel:19006868"
          className="px-4 py-2.5 rounded-full bg-[#07291B] hover:bg-[#006543] text-white text-xs font-bold shadow-xl flex items-center gap-2 transition"
        >
          <ShieldCheck className="w-4 h-4 text-[#FFCE49]" />
          <span className="hidden sm:inline">Hotline 1900 6868</span>
        </a>
        <button
          type="button"
          onClick={() =>
            pushToast('Zalo OA GreenBox sẵn sàng hỗ trợ 06:00 – 21:00 mỗi ngày!', 'info')
          }
          className="px-4 py-2.5 rounded-full bg-[#0068FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-xl flex items-center gap-2 transition"
        >
          <Sparkles className="w-4 h-4" />
          <span className="hidden sm:inline">Zalo Tư vấn</span>
        </button>
      </div>

      {/* MODALS */}
      <ProduceQuickViewModal item={quickViewItem} onClose={() => setQuickViewItem(null)} />

      <OrderEmailPreviewModal
        order={emailPreviewOrder}
        onClose={() => setEmailPreviewOrder(null)}
      />

      {/* QUATEST 3 LAB MODAL */}
      <AnimatePresence>
        {labModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLabModalOpen(false)}
            className="no-print fixed inset-0 z-50 bg-[#07291B]/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl bg-white p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-extrabold uppercase text-[#006543]">
                    Chứng thư kiểm nghiệm độc lập
                  </div>
                  <h3 className="font-display font-extrabold text-xl text-[#07291B]">
                    {primaryLot.qcGate3.lab}
                  </h3>
                </div>
                <button
                  onClick={() => setLabModalOpen(false)}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 rounded-2xl bg-[#F5F0E6] space-y-2 text-xs text-[#07291B]">
                <div><strong>Số phiếu:</strong> <span className="font-mono">{primaryLot.qcGate3.certNo}</span></div>
                <div><strong>Tiêu chuẩn:</strong> {primaryLot.standard}</div>
                <div><strong>Kết quả Gate 1 (Tại vườn):</strong> {primaryLot.qcGate1.nitrateValue}</div>
                <div><strong>Kết quả QUATEST 3:</strong> {primaryLot.qcGate3.summary}</div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 24H QUALITY ISSUE MODAL */}
      <AnimatePresence>
        {issueModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIssueModalOpen(false)}
            className="no-print fixed inset-0 z-50 bg-[#07291B]/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.form
              onSubmit={handleSubmitIssue}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display font-extrabold text-lg text-[#07291B]">
                  Báo lỗi 1 đổi 1 trong 24 giờ
                </h3>
                <button
                  type="button"
                  onClick={() => setIssueModalOpen(false)}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-[#07291B] mb-1">Sản phẩm gặp vấn đề</label>
                  <input
                    type="text"
                    value={issueItemName}
                    onChange={(e) => setIssueItemName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#006543]/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#07291B] mb-1">Mô tả tình trạng</label>
                  <textarea
                    rows={3}
                    value={issueReason}
                    onChange={(e) => setIssueReason(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#006543]/20 outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#006543] hover:bg-[#07291B] text-white text-xs font-bold transition"
              >
                Gửi yêu cầu bù 100% (gắn mã lô {currentOrder?.lotCode})
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
