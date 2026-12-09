import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertOctagon,
  PackageX,
  RotateCcw,
  Send,
  ShoppingBag,
  TrendingUp,
  Truck,
  Zap,
} from 'lucide-react';
import { B2B_PARTNERS, UNIT_ECONOMICS } from '../../data/greenboxData';
import { useGreenboxStore } from '../../store/useGreenboxStore';

function fmtVND(n: number) {
  return Math.round(n).toLocaleString('vi-VN') + 'đ';
}

export function OpsControlTower() {
  const clusters = useGreenboxStore((s) => s.clusters);
  const orders = useGreenboxStore((s) => s.orders);
  const b2bLeads = useGreenboxStore((s) => s.b2bLeads);
  const qualityTickets = useGreenboxStore((s) => s.qualityTickets);
  const gHourActive = useGreenboxStore((s) => s.gHourActive);
  const gHourStep = useGreenboxStore((s) => s.gHourStep);
  const setGHourState = useGreenboxStore((s) => s.setGHourState);
  const pushToast = useGreenboxStore((s) => s.pushToast);

  // Clean Timer Ref Management — Fixes DEF-01 Race Condition!
  const gHourTimersRef = useRef<number[]>([]);

  const clearGHourTimers = () => {
    gHourTimersRef.current.forEach((id) => window.clearTimeout(id));
    gHourTimersRef.current = [];
  };

  useEffect(() => {
    return () => clearGHourTimers();
  }, []);

  const toggleGHour = () => {
    clearGHourTimers();
    if (gHourActive) {
      setGHourState(false, 0);
      pushToast('Đã đưa tuyến xe lạnh QL14 về trạng thái giám sát bình thường', 'info');
      return;
    }

    setGHourState(true, 0);
    pushToast('CẢNH BÁO 02:00: Xe lạnh QL14 kẹt đèo tại Bình Dương! Đang kích hoạt Kịch bản 3 Lớp...', 'danger');

    gHourTimersRef.current.push(window.setTimeout(() => setGHourState(true, 1), 600));
    gHourTimersRef.current.push(window.setTimeout(() => setGHourState(true, 2), 1350));
    gHourTimersRef.current.push(
      window.setTimeout(() => {
        setGHourState(true, 3);
        pushToast('ĐÃ CỨU 100% ĐƠN BẾP MẦM NON! Hàng bù MOU Thủ Đức & Bình Chánh đến trước 06:30 sáng.', 'success');
      }, 2100)
    );
  };

  // EXACT KG CALCULATION FROM ACTUAL ITEM LINES — Fixes DEF-04 (Zero discrepancy!)
  const totalB2CBoxes = clusters.reduce((s, c) => s + c.orders, 0);
  const b2cDaklakNet = +(totalB2CBoxes * 2.1).toFixed(1);
  const b2cCuchiNet = +(totalB2CBoxes * 0.9).toFixed(1);

  const b2bDaklakNet = B2B_PARTNERS.reduce(
    (sum, p) => sum + p.items.filter((i) => i.region === 'daklak').reduce((s, i) => s + i.kg, 0),
    0
  );
  const b2bCuchiNet = B2B_PARTNERS.reduce(
    (sum, p) => sum + p.items.filter((i) => i.region === 'cuchi').reduce((s, i) => s + i.kg, 0),
    0
  );

  // Gross harvest weight including real loss rates (Dak Lak roots 3%, Cu Chi leafy 8%)
  const totalDaklakHarvest = Math.round((b2cDaklakNet + b2bDaklakNet) / 0.97);
  const totalCuchiHarvest = Math.round((b2cCuchiNet + b2bCuchiNet) / 0.92);

  // DYNAMIC CONTRIBUTION BASED ON ACTUAL CLUSTER SHIP COST — Fixes DEF-05!
  const nonShipVarCost =
    UNIT_ECONOMICS.vat +
    UNIT_ECONOMICS.farmCost +
    UNIT_ECONOMICS.lineHaul +
    UNIT_ECONOMICS.packagingQc +
    UNIT_ECONOMICS.commissionFee;

  const totalActualContribution = clusters.reduce((sum, c) => {
    const actualShip = c.orders >= c.target ? c.unlockedShipCost : c.baseShipCost;
    const marginPerBox = UNIT_ECONOMICS.boxPrice - (nonShipVarCost + actualShip);
    return sum + c.orders * marginPerBox;
  }, 0);

  const avgMarginPerBox = totalB2CBoxes > 0 ? Math.round(totalActualContribution / totalB2CBoxes) : 54300;
  const avgMarginPct = ((avgMarginPerBox / UNIT_ECONOMICS.boxPrice) * 100).toFixed(1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-extrabold mb-2">
            CHẾ ĐỘ NỘI BỘ (DEMO THUYẾT TRÌNH) • ẨN KHỎI KHÁCH HÀNG
          </span>
          <h2 className="font-display text-3xl font-extrabold text-[#0B2416]">
            GREENBOX Control Tower
          </h2>
        </div>
        <button
          onClick={() =>
            pushToast(
              `Đã gửi lệnh thu hoạch chính xác: ${totalDaklakHarvest}kg Đắk Lắk & ${totalCuchiHarvest}kg Củ Chi!`,
              'success'
            )
          }
          className="px-5 py-2.5 rounded-full bg-[#0F7C39] hover:bg-[#16A34A] text-white text-xs font-bold shadow-brand transition inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Send className="w-4 h-4" /> Gửi lệnh thu hoạch D-1
        </button>
      </div>

      {/* 4 LIVE KPI CARDS */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-emerald-950/10">
          <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1">
            <span>Đơn B2C chốt D-2</span>
            <ShoppingBag className="w-4 h-4 text-[#0F7C39]" />
          </div>
          <div className="font-display font-extrabold text-3xl text-[#0B2416] tabular-nums">
            {totalB2CBoxes} <span className="text-xs font-medium text-slate-400">hộp</span>
          </div>
          <div className="text-[11px] text-[#0F7C39] font-semibold mt-1">
            B2B: {b2bDaklakNet + b2bCuchiNet} kg/ngày ({B2B_PARTNERS.length} đối tác)
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-emerald-950/10">
          <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1">
            <span>Tồn kho quầy kệ</span>
            <PackageX className="w-4 h-4 text-[#0F7C39]" />
          </div>
          <div className="font-display font-extrabold text-3xl text-[#0F7C39] tabular-nums">
            0 <span className="text-xs font-medium text-slate-400">kg</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Chốt D-2 mới cắt vườn</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-emerald-950/10">
          <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1">
            <span>Biên đóng góp thực tế</span>
            <TrendingUp className="w-4 h-4 text-[#EA580C]" />
          </div>
          <div className="font-display font-extrabold text-3xl text-[#0B2416] tabular-nums">
            {fmtVND(totalActualContribution)}
          </div>
          <div className="text-[11px] text-[#EA580C] font-semibold mt-1">
            BQ {fmtVND(avgMarginPerBox)}/hộp ({avgMarginPct}%)
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-emerald-950/10">
          <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1">
            <span>Tổng thu hoạch đêm D-1</span>
            <Truck className="w-4 h-4 text-sky-600" />
          </div>
          <div className="font-display font-extrabold text-3xl text-[#0B2416] tabular-nums">
            {totalDaklakHarvest + totalCuchiHarvest} <span className="text-xs font-medium text-slate-400">kg</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Đắk Lắk {totalDaklakHarvest}kg • Củ Chi {totalCuchiHarvest}kg
          </div>
        </div>
      </div>

      {/* ANIMATED SVG QL14 GPS MAP + G-HOUR 3-LAYER SIMULATOR */}
      <div
        className={`rounded-3xl p-6 sm:p-8 border transition-colors duration-500 ${
          gHourActive
            ? 'bg-[#170B10] border-[#E11D48]/60 text-white shadow-2xl'
            : 'bg-[#0B2416] border-emerald-900 text-white shadow-xl'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div
              className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-1 ${
                gHourActive ? 'text-rose-400' : 'text-[#84CC16]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  gHourActive ? 'bg-rose-500 animate-ping' : 'bg-[#84CC16]'
                }`}
              />
              {gHourActive
                ? 'SỰ CỐ 02:00 SÁNG • KỊCH BẢN CỨU ĐƠN GIỜ G ĐANG CHẠY'
                : 'GIÁM SÁT GPS TUYẾN XE LẠNH QL14 • BÌNH THƯỜNG'}
            </div>
            <h3 className="font-display font-extrabold text-xl sm:text-2xl">
              Bản đồ GPS Tuyến Lạnh & Kịch Bản 3 Lớp Cứu Đơn Giờ G
            </h3>
          </div>

          <button
            onClick={toggleGHour}
            className={`px-5 py-3 rounded-full text-xs font-bold transition inline-flex items-center gap-2 shrink-0 ${
              gHourActive
                ? 'bg-white text-[#0B2416] hover:bg-slate-100'
                : 'bg-[#E11D48] hover:bg-rose-500 text-white shadow-lg'
            }`}
          >
            {gHourActive ? <RotateCcw className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
            {gHourActive ? 'Tắt mô phỏng' : 'Mô phỏng xe lạnh kẹt đèo 02:00'}
          </button>
        </div>

        {/* SVG Animated Route Map */}
        <div className="rounded-2xl bg-black/25 border border-white/10 p-4 mb-5 overflow-x-auto">
          <svg viewBox="0 0 800 150" className="w-full min-w-[540px] h-32">
            {/* Main QL14 Route */}
            <path
              d="M 70 80 Q 260 35, 430 80 T 720 80"
              fill="none"
              stroke={gHourActive ? '#E11D48' : '#16A34A'}
              strokeWidth="4"
              strokeDasharray="8 6"
              opacity="0.7"
            />

            {/* Backup MOU Route (Layer 3) */}
            {gHourActive && gHourStep >= 3 && (
              <motion.path
                d="M 590 130 Q 655 110, 720 80"
                fill="none"
                stroke="#84CC16"
                strokeWidth="4"
                strokeDasharray="6 4"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7 }}
              />
            )}

            {/* Node 1: Dak Lak */}
            <circle cx="70" cy="80" r="10" fill="#16A34A" />
            <text x="70" y="112" textAnchor="middle" fill="#D1FAE5" fontSize="11" fontWeight="700">
              Đắk Lắk (19:30)
            </text>

            {/* Node 2: Binh Duong GPS Checkpoint */}
            <circle
              cx="430"
              cy="80"
              r={gHourActive ? '12' : '9'}
              fill={gHourActive ? '#E11D48' : '#38BDF8'}
            />
            <text x="430" y="112" textAnchor="middle" fill={gHourActive ? '#FDA4AF' : '#BAE6FD'} fontSize="11" fontWeight="700">
              Chốt GPS Bình Dương (02:00)
            </text>

            {/* Node 3: Backup MOU Thu Duc / Binh Chanh */}
            <circle cx="590" cy="130" r="8" fill={gHourStep >= 3 ? '#84CC16' : '#64748B'} />
            <text x="590" y="147" textAnchor="middle" fill="#ECFCCB" fontSize="10" fontWeight="700">
              MOU Thủ Đức / Bình Chánh (45p)
            </text>

            {/* Node 4: HCM Cold Hub */}
            <circle cx="720" cy="80" r="11" fill="#84CC16" />
            <text x="720" y="112" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
              Kho TP.HCM (04:30)
            </text>
          </svg>
        </div>

        {/* 3 Emergency Layers */}
        <div className="grid md:grid-cols-3 gap-4">
          {[
            {
              step: 1,
              title: 'Lớp 1 • Kho đệm TP.HCM',
              badge: 'ĐÃ KÍCH HOẠT',
              desc: 'Xuất ngay tồn kho đệm 1,5 ngày củ quả tại TP.HCM phủ 100% đơn củ quả.',
            },
            {
              step: 2,
              title: 'Lớp 2 • Chốt GPS 02:00',
              badge: 'CẢNH BÁO SỚM',
              desc: 'Phát hiện xe trễ tại Bình Dương trước 3 tiếng, tự động gọi Lớp 3.',
            },
            {
              step: 3,
              title: 'Lớp 3 • MOU Dự Phòng 45p',
              badge: 'CỨU 100% ĐƠN',
              desc: 'Xuất bù từ Kho sỉ VietGAP Thủ Đức & HTX Bình Chánh giao bếp trước 06:30 (Quỹ 3%).',
            },
          ].map((layer) => {
            const active = gHourActive && gHourStep >= layer.step;
            return (
              <div
                key={layer.step}
                className={`p-4 rounded-2xl border transition-all duration-300 ${
                  active
                    ? 'bg-emerald-500/15 border-[#84CC16]/60 opacity-100'
                    : 'bg-white/5 border-white/10 opacity-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold text-[#84CC16]">{layer.title}</span>
                  {active && (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#16A34A] text-white whitespace-nowrap shrink-0">
                      ✓ {layer.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{layer.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* LIVE ORDERS + B2B LEADS + CSKH TICKETS */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-emerald-950/10">
          <h3 className="font-display font-bold text-base text-[#0B2416] mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#0F7C39]" /> Đơn B2C mới nhất (Đồng bộ realtime)
          </h3>
          <div className="divide-y divide-slate-100">
            {orders.slice(0, 5).map((o) => (
              <div key={o.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-mono font-bold text-[#0F7C39]">{o.id}</span>
                  <span className="font-bold text-[#0B2416] ml-2">{o.customerName}</span>
                  <div className="text-slate-500 mt-0.5">
                    {o.clusterName} ({o.apartment}) • {o.leafyNames.join(', ')}
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-1 rounded-full bg-[#EAF6EE] text-[#0F7C39] font-bold text-[11px]">
                    {fmtVND(o.totalAmount)}
                  </span>
                  <div className="text-[10px] text-slate-400 mt-0.5">{o.createdAt}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          {/* Cluster Ship Economics */}
          <div className="bg-white rounded-3xl p-6 border border-emerald-950/10">
            <h3 className="font-display font-bold text-base text-[#0B2416] mb-3">
              Mật độ cụm & Chi phí ship thực tế
            </h3>
            <div className="space-y-2.5 text-xs">
              {clusters.map((c) => {
                const unlocked = c.orders >= c.target;
                const ship = unlocked ? c.unlockedShipCost : c.baseShipCost;
                return (
                  <div key={c.id} className="flex items-center justify-between p-2.5 rounded-xl bg-[#F6FAF7]">
                    <div>
                      <div className="font-bold text-[#0B2416]">{c.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {c.orders}/{c.target} hộ • {unlocked ? 'Đạt chuẩn cụm' : 'Chưa đủ mật độ'}
                      </div>
                    </div>
                    <span
                      className={`font-mono font-bold ${
                        unlocked ? 'text-[#0F7C39]' : 'text-[#EA580C]'
                      }`}
                    >
                      {fmtVND(ship)}/đơn
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Leads & Tickets */}
          {(b2bLeads.length > 0 || qualityTickets.length > 0) && (
            <div className="bg-white rounded-3xl p-5 border border-emerald-950/10 space-y-3 text-xs">
              <div className="font-display font-bold text-sm text-[#0B2416] flex items-center gap-1.5">
                <AlertOctagon className="w-4 h-4 text-[#EA580C]" /> Lead B2B & Ticket CSKH mới
              </div>
              {b2bLeads.map((l) => (
                <div key={l.id} className="p-2.5 rounded-xl bg-[#EAF6EE] text-[#0B2416]">
                  <strong>[LEAD B2B] {l.orgName}</strong> — {l.estimatedKg}kg/ngày • SĐT: {l.phone}
                </div>
              ))}
              {qualityTickets.map((t) => (
                <div key={t.id} className="p-2.5 rounded-xl bg-orange-50 text-[#EA580C]">
                  <strong>[{t.id} • {t.lotCode}]</strong> {t.itemName}: {t.reason}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
