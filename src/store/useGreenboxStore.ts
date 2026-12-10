import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  BASE_ITEMS_70,
  INITIAL_CLUSTERS,
  INITIAL_ORDERS,
  LEAFY_ITEMS_30,
  LOT_PASSPORTS,
  SUBSCRIPTION_PLANS,
} from '../data/greenboxData';
import type {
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
  { id: 'eggs', name: 'Trứng gà ta vườn (10 quả)', price: 42000 },
  { id: 'tofu', name: 'Đậu hũ non sạch (2 hộp)', price: 18000 },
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
  portal: PortalMode;
  selectedPlanId: SubscriptionPlanId;
  selectedClusterId: string;
  selectedLeafyIds: string[];
  swappedBaseMap: Record<string, string>;
  selectedAddonIds: string[];
  allowSeasonalSub: boolean;
  isCartOpen: boolean;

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

  setPortal: (portal: PortalMode) => void;
  setPlan: (planId: SubscriptionPlanId) => void;
  setCluster: (clusterId: string) => void;
  toggleOrSwapLeafy: (leafyId: string) => void;
  swapBaseItem: (baseId: string) => void;
  toggleAddon: (addonId: string) => void;
  setAllowSeasonalSub: (allow: boolean) => void;
  setCartOpen: (open: boolean) => void;
  setLotCode: (code: string) => void;
  toggleNextWeekPaused: () => void;
  advanceMemberTracking: () => void;
  submitQualityTicket: (itemName: string, reason: string) => void;
  placeOrder: (payload: {
    phone: string;
    apartment: string;
    paymentMethod: 'vietqr' | 'momo' | 'cod';
    referralCode?: string;
  }) => { order: B2COrder; justUnlockedCluster: boolean };
  addB2BLead: (lead: Omit<B2BLead, 'id' | 'createdAt'>) => void;
  setGHourState: (active: boolean, step: number) => void;
  pushToast: (text: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  resetDemo: () => void;
}

const DEFAULT_PERSISTED = {
  portal: 'b2c' as PortalMode,
  selectedPlanId: 'trial_1w' as SubscriptionPlanId,
  selectedClusterId: 'q7tanbinh',
  selectedLeafyIds: ['caibe', 'boxoi', 'romaine'],
  swappedBaseMap: {} as Record<string, string>,
  selectedAddonIds: [] as string[],
  allowSeasonalSub: true,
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
      isCartOpen: false,
      gHourActive: false,
      gHourStep: 0,
      toasts: [],

      setPortal: (portal) => set({ portal }),
      setPlan: (selectedPlanId) => {
        const plan = SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId);
        if (plan?.line === 'eatclean') {
          set({
            selectedPlanId,
            selectedLeafyIds: ['romaine', 'kale', 'cachuabi'],
          });
        } else {
          set({ selectedPlanId });
        }
      },
      setCluster: (selectedClusterId) => set({ selectedClusterId }),
      setAllowSeasonalSub: (allowSeasonalSub) => set({ allowSeasonalSub }),
      setCartOpen: (isCartOpen) => set({ isCartOpen }),
      setLotCode: (selectedLotCode) => set({ selectedLotCode }),

      swapBaseItem: (baseId) => {
        const current = get().swappedBaseMap;
        const baseItem = BASE_ITEMS_70.find((b) => b.id === baseId);
        const swapTarget = BASE_SWAP_OPTIONS[baseId] ?? { name: 'Cà chua bi chùm', image: 'images/cachua.jpg' };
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
        const current = get().selectedLeafyIds;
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

        if (current.length < 3) {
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
        set((s) => ({ memberTrackingStep: (s.memberTrackingStep + 1) % 5 }));
      },

      submitQualityTicket: (itemName, reason) => {
        const latestOrder = get().orders[0];
        const ticket: QualityTicket = {
          id: `CSKH-${Math.floor(1000 + Math.random() * 9000)}`,
          orderId: latestOrder?.id ?? 'GB-8841',
          lotCode: 'GB-CC-261129-04',
          itemName,
          reason,
          createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
          status: 'Đã tiếp nhận — Bù hộp tuần sau',
        };
        set((s) => ({ qualityTickets: [ticket, ...s.qualityTickets] }));
        get().pushToast(
          `Đã ghi nhận ${ticket.id} (${ticket.lotCode}) — Hoàn tiền / bù 100% không cần trả hàng!`,
          'success'
        );
      },

      placeOrder: ({ phone, apartment, paymentMethod, referralCode }) => {
        const state = get();
        const plan = SUBSCRIPTION_PLANS.find((p) => p.id === state.selectedPlanId) ?? SUBSCRIPTION_PLANS[0];
        const cluster = state.clusters.find((c) => c.id === state.selectedClusterId) ?? state.clusters[0];
        const wasLocked = cluster.orders < cluster.target;

        const addonsTotal = state.selectedAddonIds.reduce(
          (s, id) => s + (CART_ADDONS.find((a) => a.id === id)?.price ?? 0),
          0
        );
        const cleanCode = (referralCode ?? '').trim().toUpperCase();
        const discountAmount = cleanCode === 'CUDANMOI' || cleanCode === 'GREENBOX' ? 20000 : 0;
        const totalAmount = Math.max(0, plan.priceTotal + addonsTotal - discountAmount);

        const leafyIds =
          state.selectedLeafyIds.length === 3
            ? state.selectedLeafyIds
            : ['caibe', 'boxoi', 'romaine'];
        const leafyNames = leafyIds.map(
          (id) => LEAFY_ITEMS_30.find((l) => l.id === id)?.shortName ?? id
        );

        const orderId = `GB-${state.nextOrderSeq}`;
        const newOrder: B2COrder = {
          id: orderId,
          customerName: `Cư dân ${apartment.trim()}`,
          phone: phone.trim(),
          apartment: apartment.trim(),
          clusterId: cluster.id,
          clusterName: cluster.name,
          planId: plan.id,
          planName: plan.name,
          totalAmount,
          discountAmount,
          referralCode: discountAmount > 0 ? cleanCode : undefined,
          paymentMethod,
          leafyIds,
          leafyNames,
          allowSeasonalSub: state.allowSeasonalSub,
          createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
          status: 'Đã chốt D-2',
          trackingStep: 0,
        };

        const updatedClusters = state.clusters.map((c) =>
          c.id === cluster.id ? { ...c, orders: c.orders + 1 } : c
        );
        const justUnlockedCluster = wasLocked && cluster.orders + 1 >= cluster.target;

        set({
          clusters: updatedClusters,
          orders: [newOrder, ...state.orders],
          nextOrderSeq: state.nextOrderSeq + 1,
          memberTrackingStep: 0,
        });

        return { order: newOrder, justUnlockedCluster };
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
          isCartOpen: false,
          gHourActive: false,
          gHourStep: 0,
        });
        get().pushToast('Đã khôi phục dữ liệu demo mặc định', 'info');
      },
    }),
    {
      name: 'greenbox_v5_organica_store',
      version: 5,
      partialize: (state) => ({
        portal: state.portal,
        selectedPlanId: state.selectedPlanId,
        selectedClusterId: state.selectedClusterId,
        selectedLeafyIds: state.selectedLeafyIds,
        swappedBaseMap: state.swappedBaseMap,
        selectedAddonIds: state.selectedAddonIds,
        allowSeasonalSub: state.allowSeasonalSub,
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
