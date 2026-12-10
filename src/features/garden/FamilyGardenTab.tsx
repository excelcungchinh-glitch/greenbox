import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Banknote,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  QrCode,
  ShieldCheck,
  Sparkles,
  Sprout,
  Truck,
  User,
} from 'lucide-react';
import {
  BASE_ITEMS_70,
  FAMILY_GARDEN_PACKAGES,
  FREESHIP_THRESHOLD,
  HCM_DISTRICTS,
  LEAFY_ITEMS_30,
} from '../../data/greenboxData';
import { useGreenboxStore } from '../../store/useGreenboxStore';
import { sendOrderConfirmationEmail } from '../../utils/sendOrderEmail';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function fmtVND(n: number) {
  return n.toLocaleString('vi-VN') + 'đ';
}

const GARDEN_CROPS = [
  ...LEAFY_ITEMS_30.map((x) => ({ id: x.id, name: x.shortName, image: x.image, group: 'Rau ăn lá' })),
  ...BASE_ITEMS_70.slice(0, 2).map((x) => ({ id: x.id, name: x.shortName, image: x.image, group: 'Củ quả' })),
];

const FARM_DIARY_STEPS = [
  {
    day: 'Ngày 1 – 3',
    title: 'Làm đất, gắn biển tên luống & gieo hạt',
    desc: 'Kỹ sư Đắk Lắk gắn thẻ mã luống riêng mang tên gia đình bạn, chụp ảnh xác nhận gieo đúng giống đã chọn.',
    image: 'images/farm-diary.jpeg',
  },
  {
    day: 'Ngày 10 – 20',
    title: 'Cập nhật ảnh & nhật ký chăm sóc hàng tuần',
    desc: 'Theo dõi độ sinh trưởng, nhật ký tưới nước và phân bón hữu cơ vi sinh chuẩn VietGAP qua hình ảnh gửi định kỳ.',
    image: 'images/hero-lettuce.jpg',
  },
  {
    day: 'Ngày 25 – 30',
    title: 'Test nhanh BVTV, thu hoạch & giao tận bếp',
    desc: 'Kiểm tra âm tính 100% dư lượng trước khi cắt, đóng thùng mát vận chuyển xe lạnh về tận nhà tại TP.HCM.',
    image: 'images/farm-harvest-team.jpeg',
  },
];

export function FamilyGardenTab() {
  const userEmail = useGreenboxStore((s) => s.userEmail);
  const selectedDistrictId = useGreenboxStore((s) => s.selectedDistrictId);
  const setDistrict = useGreenboxStore((s) => s.setDistrict);
  const selectedWard = useGreenboxStore((s) => s.selectedWard);
  const setWard = useGreenboxStore((s) => s.setWard);
  const placeGardenOrder = useGreenboxStore((s) => s.placeGardenOrder);
  const setActiveTab = useGreenboxStore((s) => s.setActiveTab);
  const pushToast = useGreenboxStore((s) => s.pushToast);

  const [selectedPkgId, setSelectedPkgId] = useState<'garden_mini' | 'garden_family' | 'garden_premium'>('garden_family');
  const [selectedCropIds, setSelectedCropIds] = useState<string[]>(['boxoi', 'romaine', 'caibe', 'raungot', 'cachuabi']);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState(userEmail ?? '');
  const [phone, setPhone] = useState('0909 686 248');
  const [streetAddress, setStreetAddress] = useState('Số 159 Xa Lộ Hà Nội');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'vietqr'>('vietqr');

  const pkg = FAMILY_GARDEN_PACKAGES.find((p) => p.id === selectedPkgId) ?? FAMILY_GARDEN_PACKAGES[1];
  const districtObj = HCM_DISTRICTS.find((d) => d.id === selectedDistrictId) ?? HCM_DISTRICTS[0];
  const currentWard = districtObj.wards.includes(selectedWard) ? selectedWard : districtObj.wards[0];

  const shippingFee = pkg.priceTotal >= FREESHIP_THRESHOLD ? 0 : 15000;
  const totalAmount = pkg.priceTotal + shippingFee;

  useEffect(() => {
    if (userEmail) {
      setCustomerEmail(userEmail);
      if (!customerName) {
        const prefix = userEmail.split('@')[0].replace(/[._]/g, ' ');
        setCustomerName(prefix.replace(/\b\w/g, (c) => c.toUpperCase()));
      }
    }
  }, [userEmail]);

  const handleSelectPackage = (id: 'garden_mini' | 'garden_family' | 'garden_premium') => {
    setSelectedPkgId(id);
    const target = FAMILY_GARDEN_PACKAGES.find((p) => p.id === id);
    if (target && selectedCropIds.length > target.maxCropChoices) {
      setSelectedCropIds(selectedCropIds.slice(0, target.maxCropChoices));
    }
  };

  const toggleCrop = (cropId: string) => {
    if (selectedCropIds.includes(cropId)) {
      if (selectedCropIds.length <= 1) {
        pushToast('Vui lòng chọn ít nhất 1 loại rau cho luống của bạn', 'warning');
        return;
      }
      setSelectedCropIds(selectedCropIds.filter((id) => id !== cropId));
      return;
    }
    if (selectedCropIds.length >= pkg.maxCropChoices) {
      pushToast(`${pkg.name} (${pkg.areaLabel}) chọn tối đa ${pkg.maxCropChoices} giống rau luân canh`, 'info');
      return;
    }
    setSelectedCropIds([...selectedCropIds, cropId]);
  };

  const handleRegisterGarden = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_REGEX.test(customerEmail.trim())) {
      pushToast('Vui lòng nhập Gmail hợp lệ để nhận Email xác nhận & nhật ký luống rau', 'warning');
      return;
    }
    if (!phone.trim() || !streetAddress.trim()) {
      pushToast('Vui lòng nhập Số điện thoại và Địa chỉ nhận rau định kỳ', 'warning');
      return;
    }

    const cropNames = selectedCropIds.map(
      (id) => GARDEN_CROPS.find((c) => c.id === id)?.name ?? id
    );

    const newOrder = placeGardenOrder({
      packageId: pkg.id,
      packageName: pkg.name,
      areaLabel: pkg.areaLabel,
      targetYieldLabel: pkg.targetYieldLabel,
      priceTotal: pkg.priceTotal,
      selectedCrops: cropNames,
      customerName: customerName.trim() || customerEmail.split('@')[0],
      customerEmail: customerEmail.trim(),
      phone,
      district: districtObj.name,
      ward: currentWard,
      streetAddress,
      paymentMethod,
    });

    void sendOrderConfirmationEmail(newOrder);

    confetti({
      particleCount: 100,
      spread: 75,
      origin: { y: 0.65 },
      colors: ['#006543', '#4BA83B', '#FFCE49', '#E88A24'],
    });

    pushToast(
      `Đăng ký ${pkg.name} (${pkg.areaLabel}) thành công! Mã #${newOrder.id} đã gửi tới ${newOrder.customerEmail}`,
      'success'
    );
    setActiveTab('tracking');
  };

  return (
    <motion.div
      key="tab-garden"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="bg-[#F5F0E6]"
    >
      {/* HERO BANNER */}
      <section className="relative overflow-hidden bg-[#07291B] text-white py-12 lg:py-16">
        <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#4BA83B]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#FFCE49]/15 blur-3xl" />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFCE49]/20 border border-[#FFCE49]/40 text-[#FFCE49] text-xs font-extrabold">
              <Sprout className="w-4 h-4" />
              DỊCH VỤ ĐỘC QUYỀN • “BẠN CHỌN RAU – GREENBOX TRỒNG”
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl leading-[1.1] tracking-tight">
              Sở hữu{' '}
              <span className="font-editorial italic font-semibold text-[#FFCE49]">
                Vườn rau gia đình
              </span>{' '}
              riêng ngay tại nông trang Đắk Lắk
            </h1>
            <p className="text-sm sm:text-base text-[#DEEEB5]/90 leading-relaxed max-w-2xl">
              Bên cạnh các gói hộp định kỳ, GreenBox cho phép gia đình bạn đăng ký luống rau riêng (2m² – 10m² trong 3 tháng), tự tay chọn giống rau yêu thích, theo dõi hình ảnh &amp; nhật ký canh tác hàng tuần và nhận trọn sản lượng tươi sạch giao tận nhà.
            </p>
            <div className="flex flex-wrap gap-3 text-xs">
              <span className="px-3.5 py-2 rounded-full bg-white/10 border border-white/15 flex items-center gap-1.5 font-semibold">
                <Camera className="w-3.5 h-3.5 text-[#FFCE49]" /> Cập nhật ảnh &amp; nhật ký canh tác
              </span>
              <span className="px-3.5 py-2 rounded-full bg-white/10 border border-white/15 flex items-center gap-1.5 font-semibold">
                <Calendar className="w-3.5 h-3.5 text-[#FFCE49]" /> Hợp đồng luống 3 tháng minh bạch
              </span>
              <span className="px-3.5 py-2 rounded-full bg-white/10 border border-white/15 flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FFCE49]" /> Chuẩn VietGAP &amp; Test nhanh BVTV
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden border-2 border-white/20 shadow-2xl relative aspect-[16/11] bg-[#07291B]">
              <img
                src="images/vuon-rau-gia-dinh.jpg"
                alt="GreenBox Vườn rau gia đình — Vườn Nhà Thỏ"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07291B]/60 via-transparent to-transparent" />
              <div className="absolute top-3 left-3">
                <span className="px-3 py-1.5 rounded-full bg-[#FFCE49] text-[#07291B] text-[11px] font-extrabold shadow">
                  Gói Gia đình &amp; Premium Freeship
                </span>
              </div>
              <div className="absolute bottom-3 left-3">
                <div className="px-3.5 py-2 rounded-2xl bg-white/95 text-[#07291B] text-xs font-bold shadow">
                  Chỉ từ <span className="text-[#006543] font-mono text-sm font-extrabold">490.000đ</span> / 3 tháng
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 PACKAGES + TABLE 14 COMPARISON */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E88A24]">
              BẢNG GIÁ DỊCH VỤ “BẠN CHỌN RAU – GREENBOX TRỒNG”
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#07291B]">
              Chọn diện tích luống rau cho gia đình bạn
            </h2>
            <p className="text-sm text-[#594D35]">
              Giá trọn gói bao gồm chi phí đất, giống, chăm sóc, thu hoạch, đóng gói và theo dõi nhật ký canh tác trong 3 tháng.
            </p>
          </div>

          {/* 3 Interactive Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            {FAMILY_GARDEN_PACKAGES.map((item) => {
              const active = selectedPkgId === item.id;
              const isFree = item.priceTotal >= FREESHIP_THRESHOLD;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPackage(item.id)}
                  className={`text-left rounded-3xl p-6 border-2 transition flex flex-col justify-between space-y-5 relative ${
                    active
                      ? 'border-[#006543] bg-white shadow-xl shadow-[#006543]/12 -translate-y-1'
                      : 'border-[#006543]/15 bg-white/80 hover:border-[#006543]/50'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#E2EFDC] text-[#006543] text-xs font-extrabold font-mono">
                        Diện tích {item.areaLabel} • {item.durationLabel}
                      </span>
                      {active && <CheckCircle2 className="w-5 h-5 text-[#006543]" />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display font-extrabold text-2xl text-[#07291B]">{item.name}</h3>
                        {item.badge && (
                          <span className="px-2 py-0.5 rounded-full bg-[#FFCE49] text-[#07291B] text-[10px] font-extrabold">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#594D35] mt-1">{item.highlightNote}</p>
                    </div>

                    <div className="pt-2 border-t border-[#006543]/10">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display font-extrabold text-3xl text-[#006543] font-mono">
                          {fmtVND(item.priceTotal)}
                        </span>
                        <span className="text-xs font-semibold text-[#594D35]">/ 3 tháng</span>
                      </div>
                      <div className="text-[11px] font-bold text-[#006543] mt-1">
                        {isFree ? '✓ Miễn phí vận chuyển (Đơn > 500k)' : 'Phí giao đồng giá 15.000đ'}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 text-xs text-[#07291B]">
                      <div className="flex justify-between py-1.5 border-b border-dashed border-[#006543]/12">
                        <span className="text-[#594D35]">Sản lượng mục tiêu (3 tháng)</span>
                        <strong className="font-mono text-[#006543]">{item.targetYieldLabel}</strong>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-dashed border-[#006543]/12">
                        <span className="text-[#594D35]">Số lần giao dự kiến</span>
                        <strong className="font-mono">{item.deliveriesCount} ({item.frequencyLabel})</strong>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-dashed border-[#006543]/12">
                        <span className="text-[#594D35]">Sản lượng bình quân/lần</span>
                        <strong className="font-mono">{item.avgPerDelivery}</strong>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <span className="text-[#594D35]">Theo dõi canh tác</span>
                        <strong className="text-[#006543]">Hình ảnh, nhật ký</strong>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`w-full py-2.5 rounded-full text-center text-xs font-extrabold transition ${
                      active ? 'bg-[#006543] text-white' : 'bg-[#F5F0E6] text-[#006543]'
                    }`}
                  >
                    {active ? 'Đang chọn gói này ✓' : `Chọn ${item.name}`}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Official Comparison Table (Matches Proposal Table 14) */}
          <div className="rounded-3xl bg-white border border-[#006543]/15 overflow-hidden shadow-sm">
            <div className="px-6 py-4 bg-[#E2EFDC]/65 border-b border-[#006543]/12 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-extrabold text-base text-[#07291B]">
                Bảng tổng hợp quyền lợi dịch vụ “Vườn rau gia đình”
              </h3>
              <span className="text-xs font-bold text-[#006543]">Cam kết sản lượng &amp; nhật ký minh bạch</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left">
                <thead>
                  <tr className="bg-[#F5F0E6]/70 text-[#07291B] border-b border-[#006543]/12">
                    <th className="py-3 px-5 font-extrabold">Nội dung</th>
                    <th className="py-3 px-5 font-extrabold text-center">Gói Mini</th>
                    <th className="py-3 px-5 font-extrabold text-center bg-[#E2EFDC]/45 text-[#006543]">Gói Gia đình</th>
                    <th className="py-3 px-5 font-extrabold text-center">Gói Premium</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#006543]/10 text-[#07291B]">
                  {[
                    ['Diện tích đăng ký', '2 m²', '5 m²', '10 m²'],
                    ['Thời hạn', '3 tháng', '3 tháng', '3 tháng'],
                    ['Giá dịch vụ trọn gói', '490.000đ', '990.000đ', '1.790.000đ'],
                    ['Sản lượng mục tiêu trong 3 tháng', '6 kg', '15 kg', '30 kg'],
                    ['Số lần giao', '3 lần', '6 lần', '6 lần'],
                    ['Sản lượng bình quân/lần', '2 kg', '2,5 kg', '5 kg'],
                    ['Tần suất dự kiến', '1 lần/tháng', '2 lần/tháng', '2 lần/tháng'],
                    ['Theo dõi canh tác', 'Hình ảnh, nhật ký', 'Hình ảnh, nhật ký', 'Hình ảnh, nhật ký'],
                  ].map(([label, c1, c2, c3]) => (
                    <tr key={label}>
                      <td className="py-3 px-5 font-semibold text-[#594D35]">{label}</td>
                      <td className="py-3 px-5 text-center font-mono font-bold">{c1}</td>
                      <td className="py-3 px-5 text-center font-mono font-extrabold bg-[#E2EFDC]/25 text-[#006543]">{c2}</td>
                      <td className="py-3 px-5 text-center font-mono font-bold">{c3}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* CROP SELECTION + DIRECT REGISTRATION FORM */}
          <div className="grid lg:grid-cols-12 gap-7 items-start">
            {/* Left: Pick crops + Farm Diary */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-3xl bg-white border border-[#006543]/15 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E88A24]">
                      Bước 1 • Chọn giống rau gieo trồng
                    </span>
                    <h3 className="font-display font-extrabold text-xl text-[#07291B]">
                      Chọn tối đa {pkg.maxCropChoices} loại rau cho {pkg.name} ({pkg.areaLabel})
                    </h3>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#E2EFDC] text-[#006543] font-mono text-xs font-extrabold">
                    Đã chọn {selectedCropIds.length}/{pkg.maxCropChoices}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {GARDEN_CROPS.map((crop) => {
                    const checked = selectedCropIds.includes(crop.id);
                    return (
                      <button
                        key={crop.id}
                        type="button"
                        onClick={() => toggleCrop(crop.id)}
                        className={`rounded-2xl border-2 p-2 text-left transition flex flex-col gap-1.5 relative ${
                          checked
                            ? 'border-[#006543] bg-[#E2EFDC]/40 shadow-xs'
                            : 'border-[#006543]/10 bg-[#F5F0E6]/40 hover:border-[#006543]/35'
                        }`}
                      >
                        <div className="aspect-square rounded-xl overflow-hidden bg-white relative">
                          <img src={crop.image} alt={crop.name} className="w-full h-full object-cover" />
                          {checked && (
                            <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#006543] text-white flex items-center justify-center">
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-bold text-[#07291B] leading-tight line-clamp-2">
                          {crop.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Farm Diary Preview */}
              <div className="rounded-3xl bg-white border border-[#006543]/15 p-6 space-y-4">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#006543]">
                    Minh bạch canh tác
                  </span>
                  <h3 className="font-display font-extrabold text-lg text-[#07291B]">
                    Khách hàng theo dõi luống rau của mình như thế nào?
                  </h3>
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  {FARM_DIARY_STEPS.map((st) => (
                    <div key={st.day} className="rounded-2xl overflow-hidden bg-[#F5F0E6]/70 border border-[#006543]/10">
                      <div className="aspect-[16/10] overflow-hidden">
                        <img src={st.image} alt={st.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-3.5 space-y-1">
                        <div className="text-[10px] font-mono font-extrabold text-[#006543]">{st.day}</div>
                        <div className="font-bold text-xs text-[#07291B]">{st.title}</div>
                        <p className="text-[11px] text-[#594D35] leading-relaxed">{st.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Registration Form */}
            <form
              onSubmit={handleRegisterGarden}
              className="lg:col-span-5 lg:sticky lg:top-24 rounded-3xl bg-white border-2 border-[#006543]/20 p-6 shadow-lg space-y-4"
            >
              <div className="pb-3 border-b border-[#006543]/12">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#E88A24]">
                  Bước 2 • Đăng ký luống rau riêng
                </div>
                <h3 className="font-display font-extrabold text-xl text-[#07291B]">
                  {pkg.name} ({pkg.areaLabel} • {pkg.durationLabel})
                </h3>
                <p className="text-xs text-[#594D35] mt-0.5">
                  Nhận Email xác nhận kèm mã QR theo dõi luống rau &amp; lịch thu hoạch ngay sau khi đăng ký.
                </p>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#006543] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="Gmail nhận nhật ký luống & xác nhận đơn"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#F5F0E6]/60 border border-[#006543]/20 focus:border-[#006543] outline-none font-medium"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <User className="w-4 h-4 text-[#006543] absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Họ tên chủ luống"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F0E6]/60 border border-[#006543]/15 focus:border-[#006543] outline-none"
                    />
                  </div>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#006543] absolute left-3 top-3" />
                    <input
                      type="tel"
                      required
                      placeholder="Số điện thoại"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F0E6]/60 border border-[#006543]/15 focus:border-[#006543] outline-none"
                    />
                  </div>
                </div>

                {/* District & Ward */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <select
                    value={districtObj.id}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-[#F5F0E6]/60 border border-[#006543]/20 font-semibold text-[#07291B] outline-none"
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
                    className="px-3 py-2.5 rounded-xl bg-[#F5F0E6]/60 border border-[#006543]/20 font-semibold text-[#07291B] outline-none"
                  >
                    {districtObj.wards.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#006543] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Số nhà, tên đường nhận rau định kỳ"
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#F5F0E6]/60 border border-[#006543]/15 focus:border-[#006543] outline-none"
                  />
                </div>
              </div>

              {/* Payment method */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('vietqr')}
                  className={`p-2.5 rounded-xl border font-bold flex items-center justify-center gap-1.5 transition ${
                    paymentMethod === 'vietqr'
                      ? 'border-[#006543] bg-[#E2EFDC] text-[#006543]'
                      : 'border-[#006543]/15 text-[#594D35]'
                  }`}
                >
                  <QrCode className="w-4 h-4" /> Chuyển khoản VietQR
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-2.5 rounded-xl border font-bold flex items-center justify-center gap-1.5 transition ${
                    paymentMethod === 'cod'
                      ? 'border-[#006543] bg-[#E2EFDC] text-[#006543]'
                      : 'border-[#006543]/15 text-[#594D35]'
                  }`}
                >
                  <Banknote className="w-4 h-4" /> Thanh toán COD
                </button>
              </div>

              {/* Summary & Submit */}
              <div className="p-3.5 rounded-2xl bg-[#F5F0E6]/80 space-y-1.5 text-xs">
                <div className="flex justify-between text-[#594D35]">
                  <span>Giá gói {pkg.name} ({pkg.areaLabel})</span>
                  <span className="font-mono font-bold text-[#07291B]">{fmtVND(pkg.priceTotal)}</span>
                </div>
                <div className="flex justify-between text-[#594D35]">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-[#006543]" /> Phí vận chuyển
                  </span>
                  <span className="font-mono font-bold text-[#006543]">
                    {shippingFee === 0 ? 'Miễn phí (Đơn > 500k)' : fmtVND(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-dashed border-[#006543]/20">
                  <span className="font-bold text-[#07291B]">Tổng thanh toán</span>
                  <span className="font-display font-extrabold text-2xl text-[#006543] font-mono">
                    {fmtVND(totalAmount)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#006543] hover:bg-[#07291B] text-white font-bold text-sm shadow-gb transition flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-[#FFCE49]" />
                <span>Đăng ký Vườn rau gia đình ngay</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
