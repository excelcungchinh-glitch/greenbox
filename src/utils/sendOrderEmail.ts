import type { B2COrder } from '../types/greenbox';

const APPS_SCRIPT_EMAIL_URL =
  'https://script.google.com/macros/s/AKfycbyhlaqZrfsAqEejgknKFhCPU2nVkUCOrflDoeHNy-FHYeMys3ZiqBdIr6S7Q36Hk8jMZg/exec';

const LIVE_SITE_URL = 'https://excelcungchinh-glitch.github.io/greenbox/';

function fmtVND(n: number) {
  return n.toLocaleString('vi-VN') + 'đ';
}

function escapeHtml(str: string) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function encodeBase64Url(jsonStr: string): string {
  const bytes = new TextEncoder().encode(jsonStr);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildOrderTrackingUrl(order: B2COrder): string {
  const compact = {
    id: order.id,
    n: order.customerName,
    e: order.customerEmail,
    p: order.phone,
    d: order.district,
    w: order.ward,
    s: order.streetAddress,
    dw: order.deliveryWindow,
    pl: order.planName,
    wl: order.weightLabel,
    sub: order.subtotal,
    sh: order.shippingFee,
    tot: order.totalAmount,
    dis: order.discountAmount,
    pm: order.paymentMethod,
    bi: order.baseItemsSummary.map((x) => [x.name, x.weightLabel]),
    li: order.leafyItemsSummary.map((x) => [x.name, x.weightLabel]),
    ad: order.addonsSummary.map((x) => [x.name, x.price]),
    at: order.createdAt,
    lot: order.lotCode,
  };
  try {
    const encoded = encodeBase64Url(JSON.stringify(compact));
    return `${LIVE_SITE_URL}?track=${encodeURIComponent(order.id)}&od=${encoded}`;
  } catch {
    return `${LIVE_SITE_URL}?track=${encodeURIComponent(order.id)}`;
  }
}

export function parseTrackedOrderFromUrl(): { trackId: string; order?: B2COrder } | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const trackId = params.get('track')?.trim().toUpperCase();
  if (!trackId) return null;

  const od = params.get('od');
  if (!od) return { trackId };

  try {
    const c = JSON.parse(decodeBase64Url(od)) as {
      id: string;
      n: string;
      e: string;
      p: string;
      d: string;
      w: string;
      s: string;
      dw: string;
      pl: string;
      wl: string;
      sub: number;
      sh: number;
      tot: number;
      dis: number;
      pm: 'cod' | 'vietqr';
      bi: [string, string][];
      li: [string, string][];
      ad: [string, number][];
      at: string;
      lot: string;
    };

    const reconstructed: B2COrder = {
      id: c.id || trackId,
      customerName: c.n || 'Khách hàng GreenBox',
      customerEmail: c.e || '',
      phone: c.p || '',
      district: c.d || 'TP.HCM',
      ward: c.w || '',
      streetAddress: c.s || '',
      apartment: `${c.s}, ${c.w}, ${c.d}`,
      deliveryWindow: c.dw || '06:00 – 07:30',
      clusterId: 'thuduc',
      clusterName: c.d || 'TP.HCM',
      planId: 'family_week',
      planName: c.pl || 'Hộp rau VietGAP GreenBox',
      weightLabel: c.wl || '3,0 kg',
      subtotal: c.sub || c.tot || 0,
      shippingFee: c.sh || 0,
      totalAmount: c.tot || 0,
      discountAmount: c.dis || 0,
      paymentMethod: c.pm === 'vietqr' ? 'vietqr' : 'cod',
      baseItemsSummary: (c.bi || []).map(([name, weightLabel]) => ({ name, weightLabel })),
      leafyIds: [],
      leafyNames: (c.li || []).map(([name]) => name),
      leafyItemsSummary: (c.li || []).map(([name, weightLabel]) => ({ name, weightLabel })),
      addonsSummary: (c.ad || []).map(([name, price]) => ({ name, price })),
      allowSeasonalSub: true,
      createdAt: c.at || 'Hôm nay',
      emailSentAt: c.at || 'Hôm nay',
      lotCode: c.lot || 'GB-DL-261210-01',
      status: 'Đã tiếp nhận & Xác nhận đơn hàng',
      trackingStep: 1,
    };

    return { trackId: reconstructed.id, order: reconstructed };
  } catch {
    return { trackId };
  }
}

export function buildPremiumEmailHtml(order: B2COrder, trackingUrl: string): string {
  const shortQrUrl = `${LIVE_SITE_URL}?track=${encodeURIComponent(order.id)}`;
  const qrImageUrl = `https://quickchart.io/qr?size=160&dark=006543&light=ffffff&margin=1&text=${encodeURIComponent(shortQrUrl)}`;
  const paymentLabel =
    order.paymentMethod === 'cod'
      ? 'Thanh toán khi nhận hàng (COD)'
      : 'Chuyển khoản ngân hàng (VietQR)';

  const rowsHtml = [
    ...order.baseItemsSummary.map(
      (item) => `
      <tr>
        <td style="padding:9px 12px;border-bottom:1px solid #eef2ec;color:#07291B;font-weight:600;font-size:13px;">${escapeHtml(item.name)}</td>
        <td style="padding:9px 12px;border-bottom:1px solid #eef2ec;color:#594D35;font-size:12px;">Củ quả nền Đắk Lắk</td>
        <td style="padding:9px 12px;border-bottom:1px solid #eef2ec;color:#006543;font-weight:700;font-family:monospace;font-size:13px;text-align:right;">${escapeHtml(item.weightLabel)}</td>
      </tr>`
    ),
    ...order.leafyItemsSummary.map(
      (item) => `
      <tr>
        <td style="padding:9px 12px;border-bottom:1px solid #eef2ec;color:#07291B;font-weight:600;font-size:13px;">${escapeHtml(item.name)}</td>
        <td style="padding:9px 12px;border-bottom:1px solid #eef2ec;color:#594D35;font-size:12px;">Rau lá tự chọn</td>
        <td style="padding:9px 12px;border-bottom:1px solid #eef2ec;color:#006543;font-weight:700;font-family:monospace;font-size:13px;text-align:right;">${escapeHtml(item.weightLabel)}</td>
      </tr>`
    ),
    `<tr style="background:#f3f9f1;">
      <td style="padding:9px 12px;border-bottom:1px solid #eef2ec;color:#006543;font-weight:700;font-size:13px;">🎁 Gói Hành lá + Ngò rí + Ớt</td>
      <td style="padding:9px 12px;border-bottom:1px solid #eef2ec;color:#006543;font-size:12px;">Quà tặng kèm</td>
      <td style="padding:9px 12px;border-bottom:1px solid #eef2ec;color:#006543;font-weight:700;font-family:monospace;font-size:13px;text-align:right;">100g (0đ)</td>
    </tr>`,
    ...order.addonsSummary.map(
      (addon) => `
      <tr>
        <td style="padding:9px 12px;border-bottom:1px solid #eef2ec;color:#07291B;font-weight:600;font-size:13px;">${escapeHtml(addon.name)}</td>
        <td style="padding:9px 12px;border-bottom:1px solid #eef2ec;color:#594D35;font-size:12px;">Mua kèm</td>
        <td style="padding:9px 12px;border-bottom:1px solid #eef2ec;color:#72371E;font-weight:700;font-family:monospace;font-size:13px;text-align:right;">+${fmtVND(addon.price)}</td>
      </tr>`
    ),
  ].join('');

  return `
  <div style="margin:0;padding:24px 12px;background-color:#F5F0E6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #dce7dc;box-shadow:0 8px 24px rgba(7,41,27,0.08);">
      <!-- Header -->
      <tr>
        <td style="background:#006543;padding:26px 28px;color:#ffffff;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td>
                <div style="font-size:22px;font-weight:800;letter-spacing:-0.3px;">Green<span style="color:#FFCE49;">Box</span> Việt Nam</div>
                <div style="font-size:12px;color:#DEEEB5;margin-top:4px;">Từ nông trang đến bàn ăn • Chuẩn VietGAP TCVN 11892-1:2017</div>
              </td>
              <td align="right" style="vertical-align:top;">
                <span style="display:inline-block;background:rgba(255,255,255,0.16);color:#FFCE49;padding:6px 12px;border-radius:999px;font-size:11px;font-weight:800;">XÁC NHẬN ĐƠN HÀNG</span>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Greeting & Order Code Highlight -->
      <tr>
        <td style="padding:26px 28px 10px;">
          <p style="margin:0 0 12px;font-size:15px;color:#07291B;line-height:1.6;">
            Chào <strong>${escapeHtml(order.customerName)}</strong>, cảm ơn bạn đã đặt rau an toàn tại <strong>GreenBox</strong>! Hệ thống đã tiếp nhận đơn và phát lệnh thu hoạch đúng sản lượng về vùng trồng Đắk Lắk.
          </p>

          <!-- Order Code Box + Big Tracking CTA -->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F0E6;border:1.5px dashed #006543;border-radius:16px;margin:16px 0;">
            <tr>
              <td style="padding:18px 20px;text-align:center;">
                <div style="font-size:11px;font-weight:800;letter-spacing:1.4px;color:#72371E;text-transform:uppercase;">Mã vận đơn của bạn</div>
                <div style="font-size:28px;font-weight:900;color:#006543;font-family:monospace;letter-spacing:1px;margin:6px 0 14px;">#${escapeHtml(order.id)}</div>
                <a href="${trackingUrl}" target="_blank" style="display:inline-block;background:#006543;color:#ffffff;text-decoration:none;font-weight:800;font-size:14px;padding:13px 26px;border-radius:999px;">
                  🚚 Theo dõi hành trình đơn #${escapeHtml(order.id)} →
                </a>
                <div style="font-size:11px;color:#594D35;margin-top:10px;">Bấm nút trên để xem trực tiếp lộ trình 6 chặng từ Đắk Lắk → ${escapeHtml(order.district)}</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Cold Chain Schedule Strip -->
      <tr>
        <td style="padding:4px 28px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#07291B;border-radius:14px;color:#ffffff;">
            <tr>
              <td style="padding:14px 16px;font-size:12px;line-height:1.6;">
                <div style="color:#FFCE49;font-weight:800;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:6px;">Lộ trình chuỗi lạnh dự kiến (24 giờ)</div>
                <div style="color:#DEEEB5;">
                  15:30 Thu hoạch &amp; Test BVTV Đắk Lắk → 19:30 Xe lạnh QL14 (12.4°C) → 04:30 Đóng hộp &amp; Dán QR Kho mát HCM → <strong style="color:#ffffff;">${escapeHtml(order.deliveryWindow)} Giao tận nơi</strong>
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Delivery & Payment Info -->
      <tr>
        <td style="padding:0 28px 18px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF8F4;border:1px solid #e6ece4;border-radius:14px;">
            <tr>
              <td width="50%" style="padding:14px 16px;vertical-align:top;border-right:1px solid #e6ece4;">
                <div style="font-size:11px;font-weight:800;color:#72371E;text-transform:uppercase;margin-bottom:6px;">📍 Địa chỉ giao hàng</div>
                <div style="font-size:13px;font-weight:700;color:#07291B;">${escapeHtml(order.streetAddress)}</div>
                <div style="font-size:12px;color:#594D35;margin-top:2px;">${escapeHtml(order.ward)}, ${escapeHtml(order.district)}, TP.HCM</div>
                <div style="font-size:12px;color:#594D35;margin-top:4px;">SĐT: <strong>${escapeHtml(order.phone)}</strong></div>
              </td>
              <td width="50%" style="padding:14px 16px;vertical-align:top;">
                <div style="font-size:11px;font-weight:800;color:#72371E;text-transform:uppercase;margin-bottom:6px;">💳 Lịch giao &amp; Thanh toán</div>
                <div style="font-size:13px;font-weight:700;color:#07291B;">Khung giờ: ${escapeHtml(order.deliveryWindow)}</div>
                <div style="font-size:12px;color:#594D35;margin-top:2px;">${paymentLabel}</div>
                <div style="font-size:12px;color:#006543;font-weight:700;margin-top:4px;">Mã lô QC: ${escapeHtml(order.lotCode)}</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Items Breakdown Table -->
      <tr>
        <td style="padding:0 28px 18px;">
          <div style="font-size:12px;font-weight:800;color:#72371E;text-transform:uppercase;margin-bottom:8px;">
            📦 Chi tiết hộp rau: ${escapeHtml(order.planName)} (${escapeHtml(order.weightLabel)})
          </div>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2eadf;border-radius:12px;overflow:hidden;border-collapse:separate;">
            <tr style="background:#E2EFDC;">
              <th align="left" style="padding:9px 12px;font-size:12px;color:#07291B;">Sản phẩm</th>
              <th align="left" style="padding:9px 12px;font-size:12px;color:#07291B;">Phân loại</th>
              <th align="right" style="padding:9px 12px;font-size:12px;color:#07291B;">Định lượng</th>
            </tr>
            ${rowsHtml}
          </table>
        </td>
      </tr>

      <!-- Total Price Summary -->
      <tr>
        <td style="padding:0 28px 24px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px dashed #c8d8c4;padding-top:12px;">
            <tr>
              <td style="padding:4px 0;font-size:13px;color:#594D35;">Tạm tính</td>
              <td align="right" style="padding:4px 0;font-size:13px;font-weight:600;color:#07291B;font-family:monospace;">${fmtVND(order.subtotal)}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;font-size:13px;color:#594D35;">Phí giao hàng (${escapeHtml(order.district)})</td>
              <td align="right" style="padding:4px 0;font-size:13px;font-weight:700;color:#006543;font-family:monospace;">${order.shippingFee === 0 ? 'Miễn phí (0đ)' : fmtVND(order.shippingFee)}</td>
            </tr>
            ${
              order.discountAmount > 0
                ? `<tr>
              <td style="padding:4px 0;font-size:13px;color:#006543;">Ưu đãi mã ${escapeHtml(order.referralCode ?? '')}</td>
              <td align="right" style="padding:4px 0;font-size:13px;font-weight:700;color:#006543;font-family:monospace;">-${fmtVND(order.discountAmount)}</td>
            </tr>`
                : ''
            }
            <tr>
              <td style="padding:10px 0 0;font-size:15px;font-weight:800;color:#07291B;">Tổng thanh toán</td>
              <td align="right" style="padding:10px 0 0;font-size:22px;font-weight:900;color:#006543;font-family:monospace;">${fmtVND(order.totalAmount)}</td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- QR Passport & Quick Tracking Block -->
      <tr>
        <td style="padding:0 28px 22px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF8F4;border:1.5px solid #006543;border-radius:16px;">
            <tr>
              <td width="132" align="center" style="padding:16px 12px 16px 18px;vertical-align:middle;">
                <img src="${qrImageUrl}" width="116" height="116" alt="QR Tra cứu đơn #${escapeHtml(order.id)}" style="display:block;border-radius:10px;border:4px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.08);" />
              </td>
              <td style="padding:16px 18px 16px 8px;vertical-align:middle;">
                <div style="font-size:11px;font-weight:800;letter-spacing:1px;color:#E88A24;text-transform:uppercase;">Mã QR Thông Tin &amp; Truy Xuất</div>
                <div style="font-size:15px;font-weight:800;color:#07291B;margin:4px 0 6px;">Quét QR xem hành trình đơn #${escapeHtml(order.id)}</div>
                <div style="font-size:12px;color:#594D35;line-height:1.55;">
                  • <strong>Mã lô kiểm định:</strong> <span style="font-family:monospace;color:#006543;font-weight:700;">${escapeHtml(order.lotCode)}</span><br/>
                  • <strong>Tiêu chuẩn:</strong> VietGAP TCVN 11892-1:2017 (QUATEST 3)<br/>
                  • <strong>Hỗ trợ nhanh:</strong> Hotline 1900 6868 • Zalo OA GreenBox
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Footer -->
      <tr>
        <td style="background:#F5F0E6;padding:18px 28px;text-align:center;border-top:1px solid #e6ece4;">
          <div style="font-size:12px;color:#07291B;font-weight:700;">Cam kết 1 đổi 1 trong 24 giờ • Kiểm hàng tươi ngon trước khi nhận</div>
          <div style="font-size:11px;color:#594D35;margin-top:4px;">Hotline hỗ trợ: 1900 6868 (06:00 – 21:00) • Website: excelcungchinh-glitch.github.io/greenbox</div>
        </td>
      </tr>
    </table>
  </div>`;
}

export async function sendOrderConfirmationEmail(order: B2COrder): Promise<boolean> {
  const trackingUrl = buildOrderTrackingUrl(order);
  const baseText = order.baseItemsSummary
    .map((x) => `${x.name} (${x.weightLabel})`)
    .join(', ');
  const leafyText = order.leafyItemsSummary
    .map((x) => `${x.name} (${x.weightLabel})`)
    .join(', ');

  const payload = {
    to_email: order.customerEmail,
    order_id: order.id,
    customer_name: order.customerName,
    plan_name: order.planName,
    weight_label: order.weightLabel,
    items_detail: `Củ quả nền: ${baseText} | Rau lá tự chọn: ${leafyText} | Tặng kèm: Hành ngò ớt (100g)`,
    address: `${order.streetAddress}, ${order.ward}, ${order.district}, TP.HCM`,
    delivery_window: order.deliveryWindow,
    payment_method:
      order.paymentMethod === 'cod'
        ? 'Thanh toán khi nhận hàng (COD)'
        : 'Chuyển khoản ngân hàng (VietQR)',
    total_amount: fmtVND(order.totalAmount),
    tracking_url: trackingUrl,
    html_body: buildPremiumEmailHtml(order, trackingUrl),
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
