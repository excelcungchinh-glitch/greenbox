import type { B2COrder } from '../types/greenbox';

const APPS_SCRIPT_EMAIL_URL =
  'https://script.google.com/macros/s/AKfycbxAXj02ZhnCO2bzg8mUN_bD3e1tnjmbuEgsuaus3v5sX3wgczcOY-4wxx1H4yIsdrottA/exec';

function fmtVND(n: number) {
  return n.toLocaleString('vi-VN') + 'đ';
}

export async function sendOrderConfirmationEmail(order: B2COrder): Promise<boolean> {
  const baseText = order.baseItemsSummary
    .map((x) => `${x.name} (${x.weightLabel})`)
    .join(', ');
  const leafyText = order.leafyItemsSummary
    .map((x) => `${x.name} (${x.weightLabel})`)
    .join(', ');
  const addonText =
    order.addonsSummary.length > 0
      ? ' | Mua kèm: ' + order.addonsSummary.map((a) => a.name).join(', ')
      : '';

  const payload = {
    to_email: order.customerEmail,
    order_id: order.id,
    customer_name: order.customerName,
    plan_name: order.planName,
    weight_label: order.weightLabel,
    items_detail: `Củ quả nền: ${baseText} | Rau lá tự chọn: ${leafyText} | Tặng kèm: Hành ngò ớt (100g)${addonText}`,
    address: `${order.streetAddress}, ${order.ward}, ${order.district}, TP.HCM`,
    delivery_window: order.deliveryWindow,
    payment_method:
      order.paymentMethod === 'cod'
        ? 'Thanh toán khi nhận hàng (COD)'
        : 'Chuyển khoản ngân hàng (VietQR)',
    total_amount: fmtVND(order.totalAmount),
  };

  try {
    await fetch(APPS_SCRIPT_EMAIL_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    return true;
  } catch {
    return false;
  }
}
