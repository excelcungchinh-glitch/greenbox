import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  BASE_ITEMS_70,
  FREESHIP_THRESHOLD,
  HCM_DISTRICTS,
  INITIAL_CLUSTERS,
  INITIAL_ORDERS,
  LEAFY_ITEMS_30,
  LOT_PASSPORTS,
  ORDER_TRACKING_STAGES,
  SUBSCRIPTION_PLANS,
} from '../data/greenboxData';
import type {
  ActiveTab,
  B2BLead,
  B2COrder,
  ClusterItem,
  PortalMode,
  QualityTicket,
  SubscriptionPlanId,
} from '../types/greenbox';

export interface AddonItem {
  id: string;
  name: string;
  price: number;
}

export const CART_ADDONS: AddonItem[] = [
  { id: 'mushroom', name: 'Nấm bào ngư tươi VietGAP (300g)', price: 25000 },
  { id: 'cherry_tomato', name: 'Cà chua bi cherry Đắk Lắk (300g)', price: 28000 },
  { id: 'herbs_pack', name: 'Combo gia vị tươi (Hành, ngò, gừng, ớt • 250g)', price: 15000 },
];

export const BASE_SWAP_OPTIONS: Record<string, { name: string; image: string }> = {
  khoailang: { name: 'Ớt chuông ngọt', image: 'images/organica/otchuong.jpg' },
  carot: { name: 'Bắp cải trắng', image: 'images/organica/bapcai.jpg' },
  susu: { name: 'Nấm bào ngư tươi', image: 'images/organica/nambaongu.jpg' },
  dualeo: { name: 'Cà chua bi cherry', image: 'images/organica/cachuabi.jpg' },
};

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'warning' | 'danger';
}

interface GreenboxState {
  activeTab: ActiveTab;
  portal: PortalMode;

  userEmail: string | null;
  isLoginModalOpen: boolean;

  selectedPlanId: SubscriptionPlanId;
  selectedDistrictId: string;
  selectedWard: string;
  selectedClusterId: string;
  selectedLeafyIds: string[];
  swappedBaseMap: Record<string, string>;
  selectedAddonIds: string[];
  allowSeasonalSub: boolean;
  isCartOpen: boolean;

  selectedOrderId: string;
  isNextWeekPaused: boolean;
  memberTrackingStep: number;
  qualityTickets: QualityTicket[];
  selectedLotCode: string;

  clusters: ClusterItem[];
  orders: B2COrder[];
  nextOrderSeq: number;
  b2bLeads: B2BLead[];

  gHourActive: boolean;
  gHourStep: number;
  toasts: ToastMessage[];

  setActiveTab: (tab: ActiveTab) => void;
  setPortal: (portal: PortalMode) => void;
  setLoginModalOpen: (open: boolean) => void;
  loginWithEmail: (email: string) => void;
  logout: () => void;

  setPlan: (planId: SubscriptionPlanId) => void;
  setDistrict: (districtId: string) => void;
  setWard: (ward: string) => void;
  setCluster: (clusterId: string) => void;
  toggleOrSwapLeafy: (leafyId: string) => void;
  swapBaseItem: (baseId: string) => void;
  toggleAddon: (addonId: string) => void;
  setAllowSeasonalSub: (allow: boolean) => void;
  setCartOpen: (open: boolean) => void;
  setLotCode: (code: string) => void;
  setSelectedOrderId: (orderId: string) => void;
  importTrackedOrder: (order: B2COrder) => void;
  toggleNextWeekPaused: () => void;
  advanceMemberTracking: () => void;
  advanceOrderTracking: (orderId: string) => void;
  submitQualityTicket: (itemName: string, reason: string, orderId?: string) => void;
  placeOrder: (payload: {
    customerName: string;
    customerEmail: string;
    phone: string;
    district: string;
    ward: string;
    streetAddress: string;
    deliveryWindow: string;
    paymentMethod: 'vietqr' | 'cod';
    referralCode?: string;
  }) => { order: B2COrder; justUnlockedCluster: boolean };
  placeGardenOrder: (payload: {
    packageId: 'garden_mini' | 'garden_family' | 'garden_premium';
    packageName: string;
    areaLabel: string;
    targetYieldLabel: string;
    priceTotal: number;
    selectedCrops: string[];
    customerName: string;
    customerEmail: string;
    phone: string;
    district: string;
    ward: string;
    streetAddress: string;
    paymentMethod: 'vietqr' | 'cod';
  }) => B2COrder;
  addB2BLead: (lead: Omit<B2BLead, 'id' | 'createdAt'>) => void;
  setGHourState: (active: boolean, step: number) => void;
  pushToast: (text: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  resetDemo: () => void;
}

const DEFAULT_PERSISTED = {
  activeTab: 'about' as ActiveTab,
  portal: 'b2c' as PortalMode,
  userEmail: null as string | null,
  selectedPlanId: 'family_week' as SubscriptionPlanId,
  selectedDistrictId: HCM_DISTRICTS[0].id,
  selectedWard: HCM_DISTRICTS[0].wards[0],
  selectedClusterId: 'thuduc',
  selectedLeafyIds: ['caibe', 'boxoi', 'romaine'],
  swappedBaseMap: {} as Record<string, string>,
  selectedAddonIds: [] as string[],
  allowSeasonalSub: true,
  selectedOrderId: INITIAL_ORDERS[0].id,
  isNextWeekPaused: false,
  memberTrackingStep: 2,
  qualityTickets: [] as QualityTicket[],
  selectedLotCode: LOT_PASSPORTS[0].code,
  clusters: INITIAL_CLUSTERS,
  orders: INITIAL_ORDERS,
  nextOrderSeq: 8842,
  b2bLeads: [] as B2BLead[],
};

export const useGreenboxStore = create<GreenboxState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_PERSISTED,
      isLoginModalOpen: false,
      isCartOpen: false,
      gHourActive: false,
      gHourStep: 0,
      toasts: [],

      setActiveTab: (activeTab) => {
        set({ activeTab });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      setPortal: (portal) => set({ portal }),
      setLoginModalOpen: (isLoginModalOpen) => set({ isLoginModalOpen }),

      loginWithEmail: (email) => {
        const clean = email.trim().toLowerCase();
        set({ userEmail: clean, isLoginModalOpen: false });
        get().pushToast(`Đã đăng nhập thành công với ${clean}`, 'success');
      },

      logout: () => {
        set({ userEmail: null });
        get().pushToast('Đã đăng xuất tài khoản Gmail', 'info');
      },

      setPlan: (selectedPlanId) => {
        const plan = SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ?? SUBSCRIPTION_PLANS[0];
        const cur = get().selectedLeafyIds;
        let nextLeafy = cur;
        if (cur.length !== plan.leafyCount || plan.line === 'eatclean' || plan.line === 'readytocook') {
          nextLeafy = plan.defaultLeafyIds;
        }
        set({
          selectedPlanId,
          selectedLeafyIds: nextLeafy,
        });
      },

      setDistrict: (districtId) => {
        const dist = HCM_DISTRICTS.find((d) => d.id === districtId) ?? HCM_DISTRICTS[0];
        set({
          selectedDistrictId: dist.id,
          selectedWard: dist.wards[0] ?? '',
        });
      },

      setWard: (selectedWard) => set({ selectedWard }),
      setCluster: (selectedClusterId) => set({ selectedClusterId }),
      setAllowSeasonalSub: (allowSeasonalSub) => set({ allowSeasonalSub }),
      setCartOpen: (isCartOpen) => set({ isCartOpen }),
      setLotCode: (selectedLotCode) => set({ selectedLotCode }),
      setSelectedOrderId: (selectedOrderId) => set({ selectedOrderId }),

      importTrackedOrder: (order) => {
        const exists = get().orders.some((o) => o.id.toUpperCase() === order.id.toUpperCase());
        if (!exists) {
          set((s) => ({
            orders: [order, ...s.orders],
            selectedOrderId: order.id,
            activeTab: 'tracking',
          }));
        } else {
          set({
            selectedOrderId: order.id,
            activeTab: 'tracking',
          });
        }
      },

      swapBaseItem: (baseId) => {
        const current = get().swappedBaseMap;
        const baseItem = BASE_ITEMS_70.find((b) => b.id === baseId);
        const swapTarget = BASE_SWAP_OPTIONS[baseId] ?? { name: 'Cà chua bi cherry', image: 'images/organica/cachuabi.jpg' };
        if (!baseItem) return;
        if (current[baseId]) {
          const next = { ...current };
          delete next[baseId];
          set({ swappedBaseMap: next });
          get().pushToast(`Đã giữ lại ${baseItem.shortName} trong hộp`, 'info');
        } else {
          set({ swappedBaseMap: { ...current, [baseId]: swapTarget.name } });
          get().pushToast(`Đã đổi ${baseItem.shortName} → ${swapTarget.name} (miễn phí)`, 'success');
        }
      },

      toggleAddon: (addonId) => {
        const cur = get().selectedAddonIds;
        if (cur.includes(addonId)) {
          set({ selectedAddonIds: cur.filter((id) => id !== addonId) });
        } else {
          set({ selectedAddonIds: [...cur, addonId] });
        }
      },

      toggleOrSwapLeafy: (leafyId) => {
        const state = get();
        const plan = SUBSCRIPTION_PLANS.find((p) => p.id === state.selectedPlanId) ?? SUBSCRIPTION_PLANS[0];
        const maxCount = plan.leafyCount;
        const current = state.selectedLeafyIds;
        const targetItem = LEAFY_ITEMS_30.find((i) => i.id === leafyId);
        if (!targetItem) return;

        if (current.includes(leafyId)) {
          if (current.length <= 1) {
            get().pushToast('Hộp cần tối thiểu 1 loại rau ăn liền', 'warning');
            return;
          }
          set({ selectedLeafyIds: current.filter((id) => id !== leafyId) });
          return;
        }

        if (current.length < maxCount) {
          set({ selectedLeafyIds: [...current, leafyId] });
          return;
        }

        const removedId = current[0];
        const removedItem = LEAFY_ITEMS_30.find((i) => i.id === removedId);
        set({ selectedLeafyIds: [...current.slice(1), leafyId] });
        get().pushToast(
          `Đã đổi nhanh: ${removedItem?.shortName ?? 'món cũ'} → ${targetItem.shortName}`,
          'info'
        );
      },

      toggleNextWeekPaused: () => {
        const next = !get().isNextWeekPaused;
        set({ isNextWeekPaused: next });
        get().pushToast(
          next
            ? 'Đã tạm dừng hộp tuần tới — bảo lưu 100% sang tuần sau'
            : 'Đã mở lại lịch giao hộp tuần tới',
          next ? 'info' : 'success'
        );
      },

      advanceMemberTracking: () => {
        set((s) => ({ memberTrackingStep: (s.memberTrackingStep + 1) % ORDER_TRACKING_STAGES.length }));
      },

      advanceOrderTracking: (orderId) => {
        const orders = get().orders;
        const target = orders.find((o) => o.id === orderId);
        if (!target) return;
        const nextStep = (target.trackingStep + 1) % ORDER_TRACKING_STAGES.length;
        const stageTitle = ORDER_TRACKING_STAGES[nextStep].title;
        set({
          orders: orders.map((o) =>
            o.id === orderId ? { ...o, trackingStep: nextStep, status: stageTitle } : o
          ),
        });
        get().pushToast(`Đơn ${orderId}: ${stageTitle}`, 'info');
      },

      submitQualityTicket: (itemName, reason, orderId) => {
        const latestOrder = orderId
          ? get().orders.find((o) => o.id === orderId)
          : get().orders[0];
        const ticket: QualityTicket = {
          id: `CSKH-${Math.floor(1000 + Math.random() * 9000)}`,
          orderId: latestOrder?.id ?? 'GB-8841',
          lotCode: latestOrder?.lotCode ?? 'GB-DL-261210-01',
          itemName,
          reason,
          createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
          status: 'Đã tiếp nhận — Bù hộp tuần sau',
        };
        set((s) => ({ qualityTickets: [ticket, ...s.qualityTickets] }));
        get().pushToast(
          `Đã ghi nhận ${ticket.id} (${ticket.lotCode}) — Hoàn tiền / bù 100% trong 24h!`,
          'success'
        );
      },

      placeOrder: ({
        customerName,
        customerEmail,
        phone,
        district,
        ward,
        streetAddress,
        deliveryWindow,
        paymentMethod,
        referralCode,
      }) => {
        const state = get();
        const plan = SUBSCRIPTION_PLANS.find((p) => p.id === state.selectedPlanId) ?? SUBSCRIPTION_PLANS[0];
        const cleanEmail = customerEmail.trim().toLowerCase();

        const addonsSummary = state.selectedAddonIds
          .map((id) => CART_ADDONS.find((a) => a.id === id))
          .filter(Boolean)
          .map((a) => ({ name: a!.name, price: a!.price }));
        const addonsTotal = addonsSummary.reduce((s, a) => s + a.price, 0);

        const subtotal = plan.priceTotal + addonsTotal;
        const cleanCode = (referralCode ?? '').trim().toUpperCase();
        const discountAmount = cleanCode === 'CUDANMOI' || cleanCode === 'GREENBOX' ? 20000 : 0;
        const shippingFee = subtotal >= FREESHIP_THRESHOLD ? 0 : 15000;
        const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

        const baseItemsSummary = plan.includedBaseSpecs.map((spec) => {
          const base = BASE_ITEMS_70.find((b) => b.id === spec.itemId);
          const swappedName = state.swappedBaseMap[spec.itemId];
          return {
            name: swappedName ?? base?.shortName ?? spec.itemId,
            weightLabel: spec.weightLabel,
          };
        });

        const leafyIds =
          state.selectedLeafyIds.length === plan.leafyCount
            ? state.selectedLeafyIds
            : plan.defaultLeafyIds;

        const leafyItemsSummary = leafyIds.map((id) => ({
          name: LEAFY_ITEMS_30.find((l) => l.id === id)?.shortName ?? id,
          weightLabel: plan.leafyGramLabel,
        }));

        const nowLabel = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' hôm nay';
        const orderId = `GB-${state.nextOrderSeq}`;
        const fullAddress = `${streetAddress.trim()}, ${ward}, ${district}`;

        const newOrder: B2COrder = {
          id: orderId,
          customerName: customerName.trim() || cleanEmail.split('@')[0],
          customerEmail: cleanEmail,
          phone: phone.trim(),
          district,
          ward,
          streetAddress: streetAddress.trim(),
          apartment: fullAddress,
          deliveryWindow,
          clusterId: state.selectedDistrictId,
          clusterName: district,
          planId: plan.id,
          planName: plan.name,
          weightLabel: plan.weightLabel,
          subtotal,
          shippingFee,
          totalAmount,
          discountAmount,
          referralCode: discountAmount > 0 ? cleanCode : undefined,
          paymentMethod,
          baseItemsSummary,
          leafyIds,
          leafyNames: leafyItemsSummary.map((x) => x.name),
          leafyItemsSummary,
          addonsSummary,
          allowSeasonalSub: state.allowSeasonalSub,
          createdAt: nowLabel,
          emailSentAt: nowLabel,
          lotCode: 'GB-DL-261210-01',
          status: ORDER_TRACKING_STAGES[0].title,
          trackingStep: 0,
        };

        set({
          userEmail: cleanEmail,
          orders: [newOrder, ...state.orders],
          selectedOrderId: newOrder.id,
          nextOrderSeq: state.nextOrderSeq + 1,
          memberTrackingStep: 0,
        });

        return { order: newOrder, justUnlockedCluster: false };
      },

      placeGardenOrder: ({
        packageName,
        areaLabel,
        targetYieldLabel,
        priceTotal,
        selectedCrops,
        customerName,
        customerEmail,
        phone,
        district,
        ward,
        streetAddress,
        paymentMethod,
      }) => {
        const state = get();
        const cleanEmail = customerEmail.trim().toLowerCase();
        const shippingFee = priceTotal >= FREESHIP_THRESHOLD ? 0 : 15000;
        const totalAmount = priceTotal + shippingFee;
        const nowLabel = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' hôm nay';
        const orderId = `GB-${state.nextOrderSeq}`;
        const fullAddress = `${streetAddress.trim()}, ${ward}, ${district}`;

        const newOrder: B2COrder = {
          id: orderId,
          customerName: customerName.trim() || cleanEmail.split('@')[0],
          customerEmail: cleanEmail,
          phone: phone.trim(),
          district,
          ward,
          streetAddress: streetAddress.trim(),
          apartment: fullAddress,
          deliveryWindow: 'Giao định kỳ theo thu hoạch luống',
          clusterId: state.selectedDistrictId,
          clusterName: district,
          planId: 'family_quarter',
          planName: `Vườn rau gia đình — ${packageName} (${areaLabel} • 3 tháng)`,
          weightLabel: `Mục tiêu ${targetYieldLabel}`,
          subtotal: priceTotal,
          shippingFee,
          totalAmount,
          discountAmount: 0,
          paymentMethod,
          baseItemsSummary: [
            { name: `Luống rau riêng ${areaLabel} tại Đắk Lắk`, weightLabel: '3 tháng' },
            { name: 'Nhật ký & ảnh canh tác định kỳ', weightLabel: 'Miễn phí' },
          ],
          leafyIds: [],
          leafyNames: selectedCrops,
          leafyItemsSummary: selectedCrops.map((crop) => ({
            name: `Giống gieo: ${crop}`,
            weightLabel: 'Theo mùa vụ',
          })),
          addonsSummary: [],
          allowSeasonalSub: true,
          createdAt: nowLabel,
          emailSentAt: nowLabel,
          lotCode: `GB-GD-${state.nextOrderSeq}`,
          status: ORDER_TRACKING_STAGES[0].title,
          trackingStep: 0,
        };

        set({
          userEmail: cleanEmail,
          orders: [newOrder, ...state.orders],
          selectedOrderId: newOrder.id,
          nextOrderSeq: state.nextOrderSeq + 1,
        });

        return newOrder;
      },

      addB2BLead: (lead) => {
        const newLead: B2BLead = {
          ...lead,
          id: `LEAD-${Math.floor(100 + Math.random() * 900)}`,
          createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        };
        set((s) => ({ b2bLeads: [newLead, ...s.b2bLeads] }));
        get().pushToast(
          `Đã nhận yêu cầu mẫu thử từ ${lead.orgName}! Bộ phận B2B sẽ liên hệ trong 2 giờ.`,
          'success'
        );
      },

      setGHourState: (gHourActive, gHourStep) => set({ gHourActive, gHourStep }),

      pushToast: (text, type = 'success') => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, type }] }));
        setTimeout(() => {
          get().dismissToast(id);
        }, 4200);
      },

      dismissToast: (id) => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      },

      resetDemo: () => {
        set({
          ...DEFAULT_PERSISTED,
          isLoginModalOpen: false,
          isCartOpen: false,
          gHourActive: false,
          gHourStep: 0,
        });
        get().pushToast('Đã khôi phục dữ liệu demo mặc định', 'info');
      },
    }),
    {
      name: 'greenbox_v7_garden_store',
      version: 7,
      partialize: (state) => ({
        activeTab: state.activeTab,
        portal: state.portal,
        userEmail: state.userEmail,
        selectedPlanId: state.selectedPlanId,
        selectedDistrictId: state.selectedDistrictId,
        selectedWard: state.selectedWard,
        selectedClusterId: state.selectedClusterId,
        selectedLeafyIds: state.selectedLeafyIds,
        swappedBaseMap: state.swappedBaseMap,
        selectedAddonIds: state.selectedAddonIds,
        allowSeasonalSub: state.allowSeasonalSub,
        selectedOrderId: state.selectedOrderId,
        isNextWeekPaused: state.isNextWeekPaused,
        memberTrackingStep: state.memberTrackingStep,
        qualityTickets: state.qualityTickets,
        selectedLotCode: state.selectedLotCode,
        clusters: state.clusters,
        orders: state.orders,
        nextOrderSeq: state.nextOrderSeq,
        b2bLeads: state.b2bLeads,
      }),
    }
  )
);
