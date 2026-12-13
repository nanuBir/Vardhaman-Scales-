// Public Customer Tracking Feature Module
export function renderPublicTrackingView(containerEl, token) {
  containerEl.innerHTML = `
    <div style="max-width: 480px; margin: 40px auto;">
      <div class="card glass" style="padding: 28px; text-align: center;">
        <h2 style="color: var(--accent-ink); margin-bottom: 6px;">Vardhaman Scales Repair Status</h2>
        <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 24px;">Secure Live Tracking</p>
        
        <div style="background: var(--surface-2); padding: 16px; border-radius: var(--radius-sm); text-align: left; margin-bottom: 20px; display: flex; flex-direction: column; gap: 8px;">
          <div><strong>Service # :</strong> #0001</div>
          <div><strong>Device :</strong> Samsung Galaxy A54</div>
          <div><strong>Status :</strong> <span class="badge badge-warning">In Repair</span></div>
          <div><strong>Estimate :</strong> ₹3,500</div>
        </div>
        
        <div style="display: flex; gap: 12px;">
          <a href="tel:+919876543210" class="btn btn-primary" style="flex: 1; text-align: center;">Call Shop</a>
          <a href="https://wa.me/919876543210" target="_blank" class="btn" style="flex: 1; text-align: center; background: #25D366; color: #fff;">WhatsApp</a>
        </div>
      </div>
    </div>
  `;
}
