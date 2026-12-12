// Camera & Hardware Barcode Scanner Wrapper using html5-qrcode (v2.3.8)
export class BarcodeScanner {
  constructor(onScan) {
    this.onScan = onScan;
    this.buffer = "";
    this.lastTime = Date.now();
    this.html5QrCode = null;
    this.isScanning = false;

    // Hardware wedge listener support (USB/Bluetooth barcode scanners)
    this.boundKeypress = (e) => {
      const now = Date.now();
      if (now - this.lastTime > 100) {
        this.buffer = "";
      }
      this.lastTime = now;
      
      if (e.key === "Enter") {
        if (this.buffer.length >= 2) {
          const scannedVal = this.buffer.trim();
          this.buffer = "";
          this.onScan(scannedVal);
          this.closeCameraModal();
        }
      } else {
        this.buffer += e.key;
      }
    };
    window.addEventListener("keypress", this.boundKeypress);
  }

  startCameraScan() {
    if (document.getElementById("scanner-modal")) return;

    const modal = document.createElement("div");
    modal.id = "scanner-modal";
    modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.85); z-index: 10000; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px;";
    modal.innerHTML = `
      <div class="card glass" style="max-width: 480px; width: 100%; padding: 24px; text-align: center; position: relative;">
        <h3 style="margin-bottom: 16px;">Scan QR / Barcode</h3>
        <div id="reader" style="width: 100%; border-radius: var(--radius); overflow: hidden; background: #000; min-height: 280px;"></div>
        <div id="scanner-error" style="color: var(--danger); font-size: 13px; margin-top: 10px; display: none;"></div>
        <div style="display: flex; gap: 12px; margin-top: 20px; justify-content: center;">
          <button class="btn" id="scanner-cancel" style="flex: 1;">Cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector("#scanner-cancel").onclick = () => {
      this.closeCameraModal();
    };

    if (typeof Html5Qrcode === "undefined") {
      const errEl = document.getElementById("scanner-error");
      if (errEl) {
        errEl.style.display = "block";
        errEl.textContent = "Camera library failed to load. Please use manual search or hardware scanner.";
      }
      return;
    }

    this.html5QrCode = new Html5Qrcode("reader");
    const config = { fps: 10, qrbox: { width: 250, height: 250 } };

    this.html5QrCode.start(
      { facingMode: "environment" },
      config,
      (decodedText) => {
        this.onScan(decodedText);
        this.closeCameraModal();
      },
      (errorMessage) => {
        // frame scan error ignorable
      }
    ).catch(err => {
      console.error("Camera start error:", err);
      const errEl = document.getElementById("scanner-error");
      if (errEl) {
        errEl.style.display = "block";
        errEl.textContent = "Camera permission denied or unavailable (" + err.message + "). Please use hardware scanner or manual input.";
      }
    });

    this.isScanning = true;
  }

  closeCameraModal() {
    if (this.html5QrCode && this.isScanning) {
      this.html5QrCode.stop().then(() => {
        this.html5QrCode.clear();
        this.isScanning = false;
      }).catch(err => console.log("Stop camera error:", err));
    }
    const modal = document.getElementById("scanner-modal");
    if (modal) modal.remove();
  }

  destroy() {
    window.removeEventListener("keypress", this.boundKeypress);
    this.closeCameraModal();
  }
}
