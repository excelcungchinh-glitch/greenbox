import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  PauseCircle,
  PlayCircle,
  QrCode,
  RefreshCw,
  Share2,
  Truck,
} from 'lucide-react';
import { LEAFY_ITEMS_30 } from '../../data/greenboxData';
import { useGreenboxStore } from '../../store/useGreenboxStore';

const TRACKING_STEPS = [
  { label: 'Đã chốt đơn D-2', time: 'Trước 12:00 D-2' },
  { label: 'Thu hoạch củ quả Đắk Lắk', time: '15:30 D-1' },
  { label: 'Xe lạnh QL14 & Cắt rau Củ Chi', time: '03:00 sáng D' },
  { label: 'QC Kho mát & Dán tem QR', time: '04:30 sáng D' },
  { label: 'Đã giao tận sảnh chung cư', time: '06:30 sáng D' },
];

export function MemberPortal() {
  const orders = useGreenboxStore((s) => s.orders);
  const isNextWeekPaused = useGreenboxStore((s) => s.isNextWeekPaused);
  const toggleNextWeekPaused = useGreenboxStore((s) => s.toggleNextWeekPaused);
  const memberTrackingStep = useGreenboxStore((s) => s.memberTrackingStep);
  const advanceMemberTracking = useGreenboxStore((s) => s.advanceMemberTracking);
  const submitQualityTicket = useGreenboxStore((s) => s.submitQualityTicket);
  const qualityTickets = useGreenboxStore((s) => s.qualityTickets);
  const setPortal = useGreenboxStore((s) => s.setPortal);
  const pushToast = useGreenboxStore((s) => s.pushToast);

  const [issueItem, setIssueItem] = useState(LEAFY_ITEMS_30[0].name);
  const [issueReason, setIssueReason] = useState('Rau lá bị dập nhẹ góc hộp');

  const latestOrder = orders[0];

  const handleCopyReferral = () => {
    navigator.clipboard?.writeText('CUDANMOI').catch(() => {});
    pushToast('Đã sao chép mã CUDANMOI! Gửi vào nhóm Zalo chung cư để giảm 20k cho hàng xóm & mở khóa Freeship 8 hộ.', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#0F7C39] mb-1">
            Cổng Hội Viên • Quản lý gói thuê bao
          </div>
          <h2 className="font-display text-3xl font-extrabold text-[#0B2416]">
            Xin chào, {latestOrder?.customerName ?? 'Cư dân GREENBOX'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {latestOrder?.clusterName} • {latestOrder?.apartment} • Mã đơn gần nhất:{' '}
            <strong className="font-mono text-[#0F7C39]">{latestOrder?.id}</strong>
          </p>
        </div>

        <button
          onClick={() => setPortal('trace')}
          className="px-4 py-2.5 rounded-full bg-[#EAF6EE] text-[#0F7C39] font-bold text-xs hover:bg-[#D1F0DC] transition inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <QrCode className="w-4 h-4" /> Mở Hộ chiếu QR hộp này
        </button>
      </div>

      {/* LIVE 24H TRACKING CARD */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-950/10 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#EAF6EE] text-[#0F7C39] flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-lg text-[#0B2416]">
                Theo dõi hành trình hộp rau 24 giờ
              </h3>
              <p className="text-xs text-slate-500">
                Trạng thái hiện tại: <strong className="text-[#0F7C39]">{TRACKING_STEPS[memberTrackingStep].label}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={advanceMemberTracking}
            className="px-4 py-2 rounded-full bg-[#0B2416] hover:bg-[#0F7C39] text-white text-xs font-bold transition inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Mô phỏng bước giao tiếp theo
          </button>
        </div>

        <div className="grid sm:grid-cols-5 gap-3">
          {TRACKING_STEPS.map((st, idx) => {
            const done = idx <= memberTrackingStep;
            const current = idx === memberTrackingStep;
            return (
              <motion.div
                key={st.label}
                layout
                className={`p-4 rounded-2xl border transition-all ${
                  current
                    ? 'bg-[#EAF6EE] border-[#0F7C39] shadow-sm'
                    : done
                    ? 'bg-[#F6FAF7] border-[#0F7C39]/25'
                    : 'bg-slate-50 border-slate-100 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[11px] font-bold text-[#0F7C39]">0{idx + 1}</span>
                  {done && <CheckCircle2 className="w-4 h-4 text-[#0F7C39]" />}
                </div>
                <div className="font-bold text-xs text-[#0B2416] leading-snug">{st.label}</div>
                <div className="text-[11px] text-slate-500 mt-1">{st.time}</div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* 3 ACTION CARDS: SKIP WEEK + REFERRAL + 1-TAP QUALITY CLAIM */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* 1. Skip Week (Correctly placed in Member Portal per BA Audit!) */}
        <div className="bg-white rounded-3xl p-6 border border-emerald-950/10 flex flex-col justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-[11px] font-bold mb-3">
              {isNextWeekPaused ? 'Đang tạm dừng tuần tới' : 'Đang hoạt động'}
            </div>
            <h3 className="font-display font-extrabold text-lg text-[#0B2416] mb-1.5">
              Tạm dừng gói tuần tới (Skip Week)
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Gia đình đi du lịch, công tác hoặc tủ lạnh còn rau? Bấm tạm dừng trước 12:00 D-2 — số tiền & số hộp được bảo lưu 100% sang tuần sau.
            </p>
          </div>

          <button
            onClick={toggleNextWeekPaused}
            className={`w-full py-3 rounded-full text-xs font-bold transition flex items-center justify-center gap-2 ${
              isNextWeekPaused
                ? 'bg-[#0F7C39] hover:bg-[#16A34A] text-white'
                : 'bg-sky-600 hover:bg-sky-700 text-white'
            }`}
          >
            {isNextWeekPaused ? (
              <>
                <PlayCircle className="w-4 h-4" /> Mở lại lịch giao tuần tới
              </>
            ) : (
              <>
                <PauseCircle className="w-4 h-4" /> Tạm dừng hộp tuần tới
              </>
            )}
          </button>
        </div>

        {/* 2. Neighbor Referral (KPI #1: Cluster Density >= 8) */}
        <div className="bg-gradient-to-br from-[#0B2416] to-[#0F7C39] rounded-3xl p-6 text-white flex flex-col justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#84CC16] text-[11px] font-bold mb-3">
              <Share2 className="w-3.5 h-3.5" /> Rủ hàng xóm cùng tòa
            </div>
            <h3 className="font-display font-extrabold text-lg mb-1.5">
              Tặng 20.000đ & Mở khóa Freeship cả tòa nhà
            </h3>
            <p className="text-xs text-emerald-100/90 leading-relaxed">
              Chia sẻ mã ưu đãi vào nhóm Zalo cư dân để cụm đạt đủ 8 hộ và nhận chiết khấu cộng tác viên chung cư.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 px-4 py-2.5 rounded-full bg-white/15 border border-white/20 font-mono font-bold text-sm text-center tracking-wider">
              CUDANMOI
            </div>
            <button
              onClick={handleCopyReferral}
              className="px-4 py-2.5 rounded-full bg-[#84CC16] hover:bg-lime-400 text-[#0B2416] font-extrabold text-xs transition inline-flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" /> Copy
            </button>
          </div>
        </div>

        {/* 3. 1-Tap Return/Issue Claim attached to Lot ID */}
        <div className="bg-white rounded-3xl p-6 border border-emerald-950/10 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[#EA580C] font-bold text-xs">
              <AlertTriangle className="w-4 h-4" /> Cam kết 1 Đổi 1 trong 24 giờ
            </div>
            <h3 className="font-display font-extrabold text-lg text-[#0B2416]">
              Báo lỗi chất lượng (Gắn mã lô)
            </h3>
            <div className="space-y-2 text-xs">
              <select
                value={issueItem}
                onChange={(e) => setIssueItem(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#F6FAF7] font-medium"
              >
                {LEAFY_ITEMS_30.map((l) => (
                  <option key={l.id} value={l.name}>
                    {l.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={issueReason}
                onChange={(e) => setIssueReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <button
            onClick={() => submitQualityTicket(issueItem, issueReason)}
            className="w-full py-3 rounded-full bg-[#EA580C] hover:bg-orange-600 text-white font-bold text-xs transition"
          >
            Gửi yêu cầu đổi bù miễn phí
          </button>

          {qualityTickets.length > 0 && (
            <div className="text-[11px] text-[#0F7C39] font-semibold bg-[#EAF6EE] px-3 py-2 rounded-xl">
              Gần nhất: {qualityTickets[0].id} ({qualityTickets[0].lotCode}) — {qualityTickets[0].status}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
