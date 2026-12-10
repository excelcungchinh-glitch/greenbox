export type PortalMode = 'b2c' | 'member' | 'trace' | 'b2b' | 'ops';

export type SubscriptionPlanId =
  | 'trial_1w'
  | 'family_week'
  | 'family_month'
  | 'family_quarter'
  | 'eatclean_week'
  | 'eatclean_month'
  | 'eatclean_quarter';

export interface SubscriptionPlan {
  id: SubscriptionPlanId;
  line: 'trial' | 'family' | 'eatclean';
  period: 'trial' | 'week' | 'month' | 'quarter';
  name: string;
  shortPeriod: string;
  weightLabel: string;
  badge?: string;
  boxes: number;
  priceTotal: number;
  pricePerBox: number;
  savings: number;
  frequency: string;
  description: string;
}

export interface ProduceItem {
  id: string;
  name: string;
  shortName: string;
  weightKg: number;
  weightLabel: string;
  region: 'daklak' | 'cuchi';
  origin: string;
  harvestNote: string;
  shelfLife: string;
  nitrateResult: string;
  lotCode: string;
  nutritionTip: string;
  cookingIdea: string;
  image: string;
  retailRefPrice?: number;
  tags?: ('family' | 'mom_baby' | 'eatclean')[];
}

export interface ClusterItem {
  id: string;
  name: string;
  district: string;
  deliveryDays: string;
  deliveryWindow: string;
  orders: number;
  target: number;
  baseShipCost: number;
  unlockedShipCost: number;
}

export interface MealSuggestion {
  day: string;
  title: string;
  highlightLeaf: string;
  prepTime: string;
}

export interface B2COrder {
  id: string;
  customerName: string;
  phone: string;
  apartment: string;
  clusterId: string;
  clusterName: string;
  planId: SubscriptionPlanId;
  planName: string;
  totalAmount: number;
  discountAmount: number;
  referralCode?: string;
  paymentMethod: 'vietqr' | 'momo' | 'cod';
  leafyIds: string[];
  leafyNames: string[];
  allowSeasonalSub: boolean;
  createdAt: string;
  status: 'Đã chốt D-2' | 'Đang thu hoạch' | 'Đang giao cụm' | 'Đã giao sảnh';
  trackingStep: number; // 0..4
}

export interface QualityTicket {
  id: string;
  orderId: string;
  lotCode: string;
  itemName: string;
  reason: string;
  createdAt: string;
  status: 'Đã tiếp nhận — Bù hộp tuần sau';
}

export interface LotPassport {
  code: string;
  region: 'daklak' | 'cuchi';
  title: string;
  tierLabel: string;
  farmName: string;
  location: string;
  standard: string;
  harvestTime: string;
  departTime: string;
  arriveTime: string;
  temp: string;
  tempRange: string;
  lossRate: string;
  qcGate1: {
    status: string;
    method: string;
    nitrateValue: string;
    inspector: string;
  };
  qcGate2: {
    status: string;
    tempCheck: string;
    inspector: string;
  };
  qcGate3: {
    status: string;
    lab: string;
    certNo: string;
    date: string;
    summary: string;
  };
}

export interface B2BItem {
  name: string;
  kg: number;
  region: 'daklak' | 'cuchi';
  lotCode: string;
  temp: string;
  testResult: string;
}

export interface B2BPartner {
  id: string;
  type: 'mamnon' | 'nhahang';
  name: string;
  address: string;
  mealsPerDay: number;
  dailyKg: number;
  pricePerKg: number;
  deliveryTime: string;
  creditLimitVnd: number;
  currentDebtVnd: number;
  items: B2BItem[];
}

export interface B2BLead {
  id: string;
  orgName: string;
  district: string;
  mealsPerDay: number;
  estimatedKg: number;
  contactName: string;
  phone: string;
  createdAt: string;
}
