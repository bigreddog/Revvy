// Public YouTube embeds. The built-in elevation profiles have no video timestamps.
export const videos = {
  "Sella Ronda": [
    "3wED7BS-BXM",
    "Dk1wSJFIXvo",
    "Sellaronda Bike Day · Virtual Cycling Workouts",
  ],
  "Lake Plansee": [
    "iZ80TX_oGlE",
    "hOz6M1Y8JgE",
    "Plansee & Heiterwang · Virtual Cycling Workouts",
  ],
  "Passo Gardena": [
    "tKD6t--jsLQ",
    "CMxGUXJdTWE",
    "Passo Gardena climb · Global Cycling Network",
  ],
  "Passo Pordoi": [
    "ciqSOFjoofM",
    "05kqm6LZ7Uw",
    "Passo Pordoi · Bike the World",
  ],
  "Alta Badia": [
    "3PoVuOILLwM",
    "2ypD42tHXY8",
    "Arabba to Corvara via Campolongo · myPOVrides highlights",
  ],
};

// Estimate recording speed from the full clip once YouTube reports its duration.
export function recordingSpeed(km, duration, fallback) {
  return Number.isFinite(duration) && duration > 0
    ? (km * 3600) / duration
    : fallback;
}
