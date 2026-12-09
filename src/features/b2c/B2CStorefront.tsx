import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChefHat,
  Gift,
  MapPin,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import {
  BASE_ITEMS_70,
  LEAFY_ITEMS_30,
  SUBSCRIPTION_PLANS,
  generateDynamicMeals,
} from '../../data/greenboxData';
import { CART_ADDONS, useGreenboxStore } from '../../store/useGreenboxStore';
import { ProduceQuickViewModal } from '../../components/ui/ProduceQuickViewModal';
import type { ProduceItem } from '../../types/greenbox';

function fmtVND(n: number) {
  return n.toLocaleString('vi-VN') + 'đ';
}

export function B2CStorefront() {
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
  const setPortal = useGreenboxStore((s) => s.setPortal);

  const [quickViewItem, setQuickViewItem] = useState<ProduceItem | null>(null);

  const currentPlan = SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ?? SUBSCRIPTION_PLANS[0];
  const currentCluster = clusters.find((c) => c.id === selectedClusterId) ?? clusters[2];
  const dynamicMeals = generateDynamicMeals(selectedLeafyIds);

  const addonsTotal = selectedAddonIds.reduce(
    (s, id) => s + (CART_ADDONS.find((a) => a.id === id)?.price ?? 0),
    0
  );
  const displayTotal = currentPlan.priceTotal + addonsTotal;
  const clusterUnlocked = currentCluster.orders >= currentCluster.target;

  return (
    <div className="pb-16">
      {/* 1. CLEAN UNBOXING HERO (CEO #1: Default 169k Trial + CEO #6: Real Unboxing Box Photo) */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-8 pb-10 lg:pt-12 lg:pb-14">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5 space-y-5">
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0B2416] leading-[1.08] tracking-tight">
              Rau cắt lúc 3h sáng.
              <span className="block text-[#0F7C39] mt-1">6h30 tới bếp nhà bạn.</span>
            </h1>

            <p className="text-slate-500 text-base leading-relaxed max-w-md">
              Hộp dùng thử 3kg đủ 7 món rau củ cho 3–4 bữa ăn sạch — chỉ{' '}
              <strong className="text-[#0B2416]">169.000đ</strong>. Tặng kèm gói hành, ngò, ớt.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <a
                href="#box-builder"
                className="px-7 py-3.5 rounded-full bg-[#0F7C39] hover:bg-[#16A34A] active:scale-[0.98] text-white text-sm font-bold shadow-brand transition"
              >
                Đặt hộp dùng thử 169k
              </a>
              <button
                onClick={() => setPortal('trace')}
                className="text-xs font-bold text-[#0F7C39] hover:underline underline-offset-4 px-2 py-2"
              >
                Xem phiếu test sáng nay →
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-[28px] overflow-hidden shadow-2xl shadow-emerald-950/10 aspect-[16/10] bg-emerald-50">
              <img
                src="images/hero-box.jpg"
                alt="Mở hộp rau an toàn 3kg GREENBOX trên bàn bếp"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. 3-SECOND GEO-CHECK BAR RIGHT UNDER HERO (CEO #4) */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-10">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B2416] mr-1">
              <MapPin className="w-4 h-4 text-[#0F7C39]" /> Tòa nhà của bạn:
            </span>
            {clusters.map((c) => {
              const active = c.id === selectedClusterId;
              return (
                <button
                  key={c.id}
                  onClick={() => setCluster(c.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                    active
                      ? 'bg-[#0F7C39] text-white shadow-xs'
                      : 'bg-[#F6FAF7] text-slate-600 hover:bg-[#EAF6EE] hover:text-[#0B2416]'
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
            <span
              className={`w-2 h-2 rounded-full ${
                clusterUnlocked ? 'bg-[#0F7C39]' : 'bg-[#EA580C]'
              }`}
            />
            <span className={clusterUnlocked ? 'text-[#0F7C39]' : 'text-[#EA580C]'}>
              {clusterUnlocked
                ? `✓ Có giao ${currentCluster.deliveryDays} (${currentCluster.deliveryWindow}) • Miễn phí ship (${currentCluster.orders}/${currentCluster.target} hộ)`
                : `✓ Có giao ${currentCluster.deliveryDays} • Thiếu ${currentCluster.target - currentCluster.orders} hộ để Freeship cả tòa (${currentCluster.orders}/${currentCluster.target})`}
            </span>
          </div>
        </div>
      </section>

      {/* 3. MENU BUILDER — KITCHEN LANGUAGE (CEO #2, #3, #7) */}
      <section id="box-builder" className="scroll-mt-20 max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
        {/* Top Proof Bar (CEO #7: Surface morning test result right above menu!) + Compact Plan Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
          <div className="space-y-1.5">
            <button
              onClick={() => setPortal('trace')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F7C39] hover:underline underline-offset-4"
            >
              <ShieldCheck className="w-4 h-4" />
              Lô sáng nay: Test nhanh Nitrat ÂM TÍNH (112 mg/kg) • Xem phiếu QUATEST 3 →
            </button>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2416]">
              Bên trong hộp 3kg tuần này
            </h2>
          </div>

          <div className="inline-flex flex-wrap p-1 rounded-full bg-white border border-slate-200/80 self-start md:self-auto">
            {SUBSCRIPTION_PLANS.map((p) => {
              const active = p.id === selectedPlanId;
              return (
                <button
                  key={p.id}
                  onClick={() => setPlan(p.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                    active ? 'bg-[#0B2416] text-white' : 'text-slate-600 hover:text-[#0B2416]'
                  }`}
                >
                  {p.boxes === 1 ? 'Dùng thử 1 hộp' : p.boxes === 4 ? 'Gói 4 tuần' : '8 hộp/tháng'} •{' '}
                  <span className="font-mono">{fmtVND(p.pricePerBox)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* LEFT 8 COLS */}
          <div className="lg:col-span-8 space-y-11">
            {/* CEO #2 & #3: 4 Củ quả nền (Để 10 ngày không héo) + Cho đổi 1 món nếu không ăn */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
                <h3 className="font-display text-lg font-bold text-[#0B2416]">
                  4 món củ quả nền — Để tủ lạnh 10 ngày không héo
                </h3>
                <span className="text-xs text-slate-400">Không ăn món nào? Bấm Đổi món</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                {BASE_ITEMS_70.map((item) => {
                  const swappedName = swappedBaseMap[item.id];
                  return (
                    <div key={item.id} className="group space-y-2.5">
                      <div
                        onClick={() => setQuickViewItem(item)}
                        className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 cursor-pointer"
                      >
                        <img
                          src={swappedName ? 'images/cachua.jpg' : item.image}
                          alt={swappedName ?? item.shortName}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        {swappedName && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#0F7C39] text-white text-[10px] font-bold">
                            Đã đổi
                          </span>
                        )}
                      </div>
                      <div className="flex items-start justify-between gap-1 px-0.5">
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-[#0B2416] truncate">
                            {swappedName ? 'Cà chua bi chùm' : item.shortName}
                          </div>
                          <div className="text-xs text-slate-400 font-mono">{item.weightLabel}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => swapBaseItem(item.id)}
                          title="Đổi nếu gia đình không ăn món này"
                          className="text-[11px] font-semibold text-slate-400 hover:text-[#0F7C39] inline-flex items-center gap-1 shrink-0 pt-0.5 transition"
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

            {/* CEO #2: 3 Rau xanh ăn liền (Cắt 3h sáng nay) */}
            <div>
              <div className="flex items-baseline justify-between mb-5">
                <h3 className="font-display text-lg font-bold text-[#0B2416]">
                  3 món rau xanh ăn liền — Cắt 3h sáng nay
                </h3>
                <span className="font-mono text-xs font-bold text-[#0F7C39]">
                  {selectedLeafyIds.length}/3 đã chọn
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
                {LEAFY_ITEMS_30.map((item) => {
                  const selected = selectedLeafyIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`group rounded-2xl p-2.5 transition-all bg-white border ${
                        selected
                          ? 'border-[#0F7C39] shadow-brand'
                          : 'border-transparent hover:border-slate-200'
                      }`}
                    >
                      <div
                        onClick={() => setQuickViewItem(item)}
                        className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 cursor-pointer mb-3"
                      >
                        <img
                          src={item.image}
                          alt={item.shortName}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        {selected && (
                          <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#0F7C39] text-white flex items-center justify-center shadow">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 px-1">
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-[#0B2416] truncate">
                            {item.shortName}
                          </div>
                          <div className="text-xs text-slate-400 font-mono">{item.weightLabel}</div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleOrSwapLeafy(item.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold transition shrink-0 ${
                            selected
                              ? 'bg-[#EAF6EE] text-[#0F7C39]'
                              : 'bg-slate-100 hover:bg-[#0F7C39] hover:text-white text-[#0B2416]'
                          }`}
                        >
                          {selected ? 'Đã chọn' : 'Chọn'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 1-Line Dynamic 3-Meal Strip */}
              <div className="mt-6 p-4 rounded-2xl bg-[#EAF6EE]/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                <span className="font-bold text-[#0F7C39] inline-flex items-center gap-1.5 shrink-0">
                  <ChefHat className="w-4 h-4" /> Gợi ý 3 bữa:
                </span>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedLeafyIds.join('-')}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#0B2416] font-medium"
                  >
                    {dynamicMeals.map((m) => (
                      <span key={m.day}>• {m.title.split('•')[0].trim()}</span>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* RIGHT 4 COLS: CLEAN SUMMARY + FREE HERBS GIFT + NO-QUESTIONS GUARANTEE (CEO #5 & #8) */}
          <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-lg shadow-emerald-950/5 space-y-5">
              <div className="flex items-baseline justify-between">
                <span className="font-display font-bold text-lg text-[#0B2416]">Hộp của bạn</span>
                <span className="font-mono text-xs text-slate-400">3,0 kg • 7 món</span>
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
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-[#0F7C39]"
                    />
                  ) : null;
                })}
              </div>

              {/* CEO #5: Free Herbs Gift */}
              <div className="px-3.5 py-2.5 rounded-xl bg-[#EAF6EE] text-[#0F7C39] text-xs font-bold flex items-center gap-2">
                <Gift className="w-4 h-4 shrink-0" />
                <span>Tặng kèm: Gói Hành lá + Ngò rí + Ớt (0đ)</span>
              </div>

              <div className="space-y-2 text-xs text-slate-500 pt-2 border-t border-slate-100">
                <div className="flex justify-between">
                  <span>Gói</span>
                  <span className="font-semibold text-[#0B2416]">{currentPlan.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Giao tại</span>
                  <span className="font-semibold text-[#0B2416]">{currentCluster.name}</span>
                </div>
                {addonsTotal > 0 && (
                  <div className="flex justify-between">
                    <span>Mua kèm ({selectedAddonIds.length} món)</span>
                    <span className="font-mono font-semibold text-[#0B2416]">+{fmtVND(addonsTotal)}</span>
                  </div>
                )}
              </div>

              <div className="flex items-baseline justify-between pt-3 border-t border-slate-100">
                <span className="text-xs text-slate-500">Tổng cộng</span>
                <span className="font-display font-extrabold text-2xl text-[#0F7C39] tabular-nums">
                  {fmtVND(displayTotal)}
                </span>
              </div>

              <button
                onClick={() => setCartOpen(true)}
                className="w-full py-3.5 rounded-full bg-[#0F7C39] hover:bg-[#16A34A] active:scale-[0.98] text-white font-bold text-sm shadow-brand transition flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" /> Đặt hộp ngay
              </button>

              {/* CEO #8: No-Questions-Asked Refund Guarantee */}
              <p className="text-[11px] text-center text-slate-500 leading-relaxed">
                <strong className="text-[#0B2416]">Rau dập, héo?</strong> Chụp 1 ảnh gửi Zalo — Hoàn tiền hoặc bù 100% trong 24h, không cần trả hàng.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MOBILE STICKY BAR */}
      <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 px-4 py-3 flex items-center justify-between">
        <div>
          <div className="text-[11px] text-slate-400">{currentPlan.name} • Tặng hành ngò</div>
          <div className="font-display font-extrabold text-lg text-[#0F7C39] tabular-nums">
            {fmtVND(displayTotal)}
          </div>
        </div>
        <button
          onClick={() => setCartOpen(true)}
          className="px-5 py-2.5 rounded-full bg-[#0F7C39] text-white font-bold text-xs shadow-brand"
        >
          Đặt hộp ngay
        </button>
      </div>

      {/* QUICK-VIEW MODAL */}
      <ProduceQuickViewModal
        item={quickViewItem}
        isSelected={quickViewItem ? selectedLeafyIds.includes(quickViewItem.id) : false}
        onClose={() => setQuickViewItem(null)}
        onSelectLeafy={toggleOrSwapLeafy}
      />
    </div>
  );
}
