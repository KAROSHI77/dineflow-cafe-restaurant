export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

export function formatRupees(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(amount || 0));
}

export function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

export async function apiFetch(url, options = {}) {
  const config = {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  };
  const response = await fetch(url, config);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export function formatElapsed(isoDate) {
  const ms = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    return `${hrs}h ${mins % 60}m`;
  }
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}

export function getElapsedMinutes(isoDate) {
  return Math.floor(Math.max(0, Date.now() - new Date(isoDate).getTime()) / 60000);
}

let toastTimer;
export function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

export function connectRealtime({ role = "customer", orderNumber = null, onStatusChange, handlers = {} }) {
  const params = new URLSearchParams({ role });
  if (orderNumber) params.set("orderNumber", orderNumber);

  const source = new EventSource(`/api/events?${params.toString()}`);

  source.addEventListener("connected", () => {
    onStatusChange?.(true);
  });

  source.onopen = () => {
    onStatusChange?.(true);
  };

  source.onerror = () => {
    onStatusChange?.(false);
  };

  for (const [eventName, fn] of Object.entries(handlers)) {
    source.addEventListener(eventName, (event) => {
      try {
        const payload = JSON.parse(event.data);
        fn(payload);
      } catch {
        // Ignore malformed SSE payload
      }
    });
  }

  return source;
}

export function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.001, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.35);
    });
  } catch {
    // Browser autoplay policy may block audio before first click
  }
}
