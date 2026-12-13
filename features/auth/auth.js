// Auth Feature Module
import { store } from "../../core/state.js";
import { showToast } from "../../core/ui.js";

export function renderAuthView(containerEl) {
  containerEl.innerHTML = `
    <div style="max-width: 380px; margin: 48px auto;">
      <div class="card glass" style="padding: 28px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <span class="sidebar-brand__mark" style="width: 44px; height: 44px; font-size: 18px; border-radius: 13px; margin-bottom: 12px;">VS</span>
          <h2 style="font-size: 21px; letter-spacing: -0.03em;">Vardhaman Scales</h2>
          <p class="page-subtitle" style="margin-top: 4px;">Sign in to your shop workspace</p>
        </div>
        
        <form id="login-form" style="display: flex; flex-direction: column; gap: 16px;">
          <div>
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Email Address</label>
            <input type="email" id="login-email" required placeholder="owner@vardhaman.local" value="owner@vardhaman.local">
          </div>
          <div>
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Password</label>
            <input type="password" id="login-password" required placeholder="••••••••" value="password123">
          </div>
          <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 8px;">Sign In</button>
        </form>
        
        <div style="margin-top: 20px; text-align: center; font-size: 13px;">
          <span style="color: var(--text-muted);">Demo Mode Active:</span> Click Sign In to enter as Owner.
        </div>
      </div>
    </div>
  `;

  document.getElementById("login-form").onsubmit = (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value;
    const role = email.includes("engineer") ? "engineer" : email.includes("staff") ? "staff" : "owner";
    store.setState({
      user: { email, uid: "owner_demo_id" },
      role
    });
    showToast("Signed in successfully!");
    const redirect = sessionStorage.getItem("redirectAfterLogin") || (role === "engineer" ? "#/engineer" : "#/");
    sessionStorage.removeItem("redirectAfterLogin");
    window.location.hash = redirect;
  };
}
