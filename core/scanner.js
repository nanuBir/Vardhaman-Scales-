// Camera & Hardware Barcode Scanner Wrapper
export class BarcodeScanner {
  constructor(onScan) {
    this.onScan = onScan;
    this.buffer = "";
    this.lastTime = Date.now();
    
    // Hardware wedge listener support
    window.addEventListener("keypress", (e) => {
      const now = Date.now();
      if (now - this.lastTime > 100) {
        this.buffer = "";
      }
      this.lastTime = now;
      
      if (e.key === "Enter") {
        if (this.buffer.length > 2) {
          this.onScan(this.buffer);
          this.buffer = "";
        }
      } else {
        this.buffer += e.key;
      }
    });
  }
}
