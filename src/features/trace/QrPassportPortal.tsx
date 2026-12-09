import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, FileCheck2, MapPin, ScanLine, ShieldCheck, X } from 'lucide-react';
import { LOT_PASSPORTS } from '../../data/greenboxData';
import { useGreenboxStore } from '../../store/useGreenboxStore';

export function QrPassportPortal() {
  const selectedLotCode = useGreenboxStore((s) => s.selectedLotCode);
  const setLotCode = useGreenboxStore((s) => s.setLotCode);

  const [scanning, setScanning] = useState(false);
  const [verifiedGates, setVerifiedGates] = useState<number>(3);
  const [labModalOpen, setLabModalOpen] = useState(false);
  const timersRef = useRef<number[]>([]);

  const lot = LOT_PASSPORTS.find((l) => l.code === selectedLotCode) ?? LOT_PASSPORTS[0];

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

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

  const handleSimulateScan = () => {
    clearTimers();
    setScanning(true);
    setVerifiedGates(0);
    timersRef.current.push(window.setTimeout(() => setVerifiedGates(1), 450));
    timersRef.current.push(window.setTimeout(() => setVerifiedGates(2), 850));
    timersRef.current.push(
      window.setTimeout(() => {
        setVerifiedGates(3);
        setScanning(false);
      }, 1250)
    );
  };

  const qrUrl =
    typeof window !== 'undefined' && window.location.protocol.startsWith('http')
      ? `${window.location.origin}${window.location.pathname}?tab=trace&lot=${lot.code}`
      : `GREENBOX|LOT:${lot.code}|STD:VIETGAP`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Farm Banner */}
      <div className="relative rounded-3xl overflow-hidden sm:aspect-[21/7] min-h-[210px] shadow-xl">
        <img
          src="images/farm-real.jpg"
          alt={lot.farmName}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2416]/90 via-[#0B2416]/60 to-transparent flex items-end sm:items-center p-6 sm:p-10">
          <div className="max-w-xl text-white">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#84CC16] text-[11px] font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" /> Hộ Chiếu Nông Sản Số • {lot.code}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
              {lot.farmName}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#84CC16] shrink-0" />
              {lot.location} • {lot.standard}
            </p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* LEFT 4 COLS: INTERACTIVE QR PASSPORT CARD */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 sm:p-7 border border-emerald-950/10 shadow-lg text-center">
          <div className="inline-flex p-1 bg-[#F6FAF7] rounded-full border border-emerald-950/10 mb-5">
            {LOT_PASSPORTS.map((item) => (
              <button
                key={item.code}
                onClick={() => setLotCode(item.code)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                  item.code === lot.code
                    ? 'bg-[#0F7C39] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#0B2416]'
                }`}
              >
                {item.region === 'daklak' ? 'Đắk Lắk (70%)' : 'Củ Chi (30%)'}
              </button>
            ))}
          </div>

          <div className="relative mx-auto w-52 h-52 rounded-2xl bg-[#F6FAF7] border-2 border-[#0F7C39]/30 p-4 flex items-center justify-center overflow-hidden mb-4">
            <div className={`qr-laser-gpu ${scanning ? 'fast' : ''}`} />
            <div className="bg-white p-2.5 rounded-xl shadow-xs">
              <QRCodeSVG value={qrUrl} size={160} fgColor="#0B2416" level="H" />
            </div>
          </div>

          <div className="font-mono font-extrabold text-base text-[#0B2416] tracking-wider">
            {lot.code}
          </div>
          <p className="text-xs text-slate-400 mt-1 mb-4">
            100% mã SVG nội bộ — hoạt động cả khi offline
          </p>

          <button
            onClick={handleSimulateScan}
            disabled={scanning}
            className="w-full py-2.5 px-4 rounded-full bg-[#0F7C39] hover:bg-[#16A34A] text-white text-xs font-bold transition inline-flex items-center justify-center gap-2 mb-5 disabled:opacity-60"
          >
            <ScanLine className="w-4 h-4" />
            {scanning ? 'Đang quét xác thực 3 chốt...' : 'Giả lập quét QR kiểm chứng'}
          </button>

          <div className="grid grid-cols-2 gap-3 text-left pt-4 border-t border-slate-100">
            <div className="p-3 rounded-2xl bg-[#EAF6EE]">
              <div className="text-[11px] text-slate-500">Nhiệt độ lạnh</div>
              <div className="font-display font-extrabold text-xl text-[#0F7C39] tabular-nums">
                {lot.temp}
              </div>
              <div className="text-[10px] text-[#0F7C39] font-semibold">{lot.tempRange}</div>
            </div>
            <div className="p-3 rounded-2xl bg-orange-50">
              <div className="text-[11px] text-slate-500">Hao hụt lô</div>
              <div className="font-display font-extrabold text-xl text-[#EA580C] tabular-nums">
                {lot.lossRate}
              </div>
              <div className="text-[10px] text-[#EA580C] font-semibold">Mục tiêu ≤ 10%</div>
            </div>
          </div>
        </div>

        {/* RIGHT 8 COLS: 3-GATE QC SEQUENTIAL TIMELINE */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-emerald-950/10 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#0F7C39] mb-1">
                {lot.tierLabel}
              </div>
              <h3 className="font-display text-2xl font-extrabold text-[#0B2416]">
                Hồ sơ Kiểm soát Chất lượng — QC 3 Chốt
              </h3>
            </div>
            <span className="px-3.5 py-1.5 rounded-full bg-[#EAF6EE] text-[#0F7C39] text-xs font-extrabold">
              {verifiedGates === 3 ? '✓ Đã xác thực 3/3 chốt' : `Đang xác thực ${verifiedGates}/3...`}
            </span>
          </div>

          <div className="space-y-4">
            {/* Gate 1 */}
            <motion.div
              animate={{ opacity: verifiedGates >= 1 ? 1 : 0.45 }}
              className="p-5 rounded-2xl bg-[#F6FAF7] border border-[#0F7C39]/20 flex gap-4"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#0F7C39] text-white font-display font-extrabold flex items-center justify-center shrink-0">
                01
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h4 className="font-display font-bold text-sm sm:text-base text-[#0B2416]">
                    Test nhanh tại vườn ({lot.harvestTime})
                  </h4>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F7C39]">
                    {verifiedGates >= 1 && <CheckCircle2 className="w-4 h-4" />} {lot.qcGate1.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mb-1.5">{lot.qcGate1.method}</p>
                <div className="text-xs text-slate-500">
                  Nitrat: <strong className="text-[#0B2416]">{lot.qcGate1.nitrateValue}</strong> • {lot.qcGate1.inspector}
                </div>
              </div>
            </motion.div>

            {/* Gate 2 */}
            <motion.div
              animate={{ opacity: verifiedGates >= 2 ? 1 : 0.45 }}
              className="p-5 rounded-2xl bg-[#F6FAF7] border border-[#0F7C39]/20 flex gap-4"
            >
              <div className="w-11 h-11 rounded-2xl bg-sky-600 text-white font-display font-extrabold flex items-center justify-center shrink-0">
                02
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h4 className="font-display font-bold text-sm sm:text-base text-[#0B2416]">
                    Kiểm nhiệt kho mát TP.HCM & dán tem QR ({lot.arriveTime})
                  </h4>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-700">
                    {verifiedGates >= 2 && <CheckCircle2 className="w-4 h-4" />} {lot.qcGate2.status}
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  Nhiệt độ kiểm tra: <strong className="text-[#0B2416]">{lot.qcGate2.tempCheck}</strong> • {lot.qcGate2.inspector}
                </div>
              </div>
            </motion.div>

            {/* Gate 3 */}
            <motion.div
              animate={{ opacity: verifiedGates >= 3 ? 1 : 0.45 }}
              className="p-5 rounded-2xl bg-orange-50/70 border border-orange-200 flex gap-4"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#EA580C] text-white font-display font-extrabold flex items-center justify-center shrink-0">
                03
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h4 className="font-display font-bold text-sm sm:text-base text-[#0B2416]">
                    Kiểm nghiệm phòng Lab độc lập QUATEST 3
                  </h4>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#EA580C]">
                    {verifiedGates >= 3 && <CheckCircle2 className="w-4 h-4" />} {lot.qcGate3.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mb-3">{lot.qcGate3.summary}</p>
                <button
                  onClick={() => setLabModalOpen(true)}
                  className="px-4 py-2 rounded-full bg-[#0B2416] hover:bg-[#0F7C39] text-white text-xs font-bold transition inline-flex items-center gap-1.5"
                >
                  <FileCheck2 className="w-3.5 h-3.5" /> Xem Phiếu QUATEST 3 ({lot.qcGate3.certNo})
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* LAB MODAL */}
      <AnimatePresence>
        {labModalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLabModalOpen(false)}
            className="fixed inset-0 z-50 bg-[#0B2416]/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="print-only-sheet bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between border-b border-slate-200 pb-4 mb-5">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F7C39]">
                    ISO/IEC 17025 • QUATEST 3
                  </div>
                  <h3 className="font-display font-extrabold text-xl text-[#0B2416] mt-1">
                    Phiếu Kết Quả Thử Nghiệm An Toàn Thực Phẩm
                  </h3>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Số phiếu: <strong className="font-mono text-[#0B2416]">{lot.qcGate3.certNo}</strong> • {lot.qcGate3.date}
                  </div>
                </div>
                <button
                  onClick={() => setLabModalOpen(false)}
                  className="no-print p-2 rounded-full hover:bg-slate-100 text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-[#EAF6EE] rounded-2xl p-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-slate-700 space-y-1">
                  <div><strong>Mã lô:</strong> <span className="font-mono font-bold text-[#0F7C39]">{lot.code}</span></div>
                  <div><strong>Vùng trồng:</strong> {lot.farmName}</div>
                </div>
                <span className="stamp-official inline-block px-3 py-1 rounded text-[11px] self-start sm:self-center shrink-0">
                  ĐẠT CHUẨN ATTP
                </span>
              </div>

              <div className="overflow-x-auto mb-6">
                <table className="w-full text-xs min-w-[420px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2.5 text-left">Chỉ tiêu</th>
                      <th className="py-2.5 text-left">Kết quả</th>
                      <th className="py-2.5 text-right">Đánh giá</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr><td className="py-2.5 font-medium">Dư lượng BVTV (42 hoạt chất)</td><td className="py-2.5 font-mono">Không phát hiện</td><td className="py-2.5 text-right font-bold text-[#0F7C39]">ĐẠT</td></tr>
                    <tr><td className="py-2.5 font-medium">Nitrat (NO₃⁻)</td><td className="py-2.5 font-mono">{lot.qcGate1.nitrateValue.split(' ')[0]} mg/kg</td><td className="py-2.5 text-right font-bold text-[#0F7C39]">ĐẠT</td></tr>
                    <tr><td className="py-2.5 font-medium">Kim loại nặng (Pb, Cd)</td><td className="py-2.5 font-mono">&lt; 0.01 mg/kg</td><td className="py-2.5 text-right font-bold text-[#0F7C39]">ĐẠT</td></tr>
                    <tr><td className="py-2.5 font-medium">Vi sinh (E.coli, Salmonella)</td><td className="py-2.5 font-mono">Âm tính / 25g</td><td className="py-2.5 text-right font-bold text-[#0F7C39]">ĐẠT</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="no-print flex justify-end">
                <button
                  onClick={() => setLabModalOpen(false)}
                  className="px-5 py-2.5 rounded-full bg-[#0B2416] text-white text-xs font-bold"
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
