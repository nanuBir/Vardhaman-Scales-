// Tiny reactive state store
export const store = {
  state: {
    user: null,
    role: "owner",
    shopSettings: {
      shopName: "Vardhaman Scales Repair & Retail",
      phone: "+91 9876543210"
    },
    online: navigator.onLine
  },
  listeners: [],
  
  getState() {
    return this.state;
  },
  
  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.listeners.forEach(listener => listener(this.state));
  },
  
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }
};

window.addEventListener("online", () => store.setState({ online: true }));
window.addEventListener("offline", () => store.setState({ online: false }));
