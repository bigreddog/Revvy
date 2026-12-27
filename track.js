// Use the same 50 m spacing as the built-in routes. Keep recording time
// alongside elevation so a rider's position can be mapped to a video frame.
export function readTrack(xml) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const p = [],
    times = [];
  let distance = 0,
    prev,
    start;
  for (const point of doc.getElementsByTagNameNS("*", "trkpt")) {
    const field = (name) =>
      point.getElementsByTagNameNS("*", name)[0]?.textContent;
    const lat = (Number(point.getAttribute("lat")) * Math.PI) / 180;
    const lon = (Number(point.getAttribute("lon")) * Math.PI) / 180;
    const alt = Number(field("ele"));
    const t = Date.parse(field("time")) / 1000;
    if (
      !point.hasAttribute("lat") ||
      !point.hasAttribute("lon") ||
      ![lat, lon, alt, t].every(Number.isFinite) ||
      (prev && t < prev.t)
    )
      throw Error(
        "Use a GPX track with coordinates, elevations and sequential timestamps.",
      );
    if (!prev) {
      start = t;
      times.push(0);
      p.push(alt);
    } else {
      const length =
        6371000 *
        Math.hypot(
          lat - prev.lat,
          (lon - prev.lon) * Math.cos((lat + prev.lat) / 2),
        );
      if (length > 2000 || distance + length > 500000)
        throw Error("Choose a continuous ride up to 500 km.");
      while (p.length * 50 <= distance + length) {
        const f = (p.length * 50 - distance) / length;
        p.push(prev.alt + f * (alt - prev.alt));
        times.push(prev.t - start + f * (t - prev.t));
      }
      distance += length;
    }
    prev = { lat, lon, alt, t };
  }
  if (p.length < 3 || times.at(-1) <= 0)
    throw Error("Choose a timestamped GPX ride at least 100 m long.");
  const gain = Math.round(
    p.reduce((a, v, i) => a + Math.max(0, v - (p[i - 1] ?? v)), 0),
  );
  const km = (p.length - 1) / 20;
  return {
    p,
    times,
    gain,
    km,
    name: "My ride",
    img: "sella",
    level: gain / km > 25 ? "Hard" : gain / km > 12 ? "Moderate" : "Easy",
  };
}
export function videoPosition(distance, speed, base, times, step=50) {
  if (!times)
    return { seconds: (distance * 3.6) / base, rate: (speed * 3.6) / base };
  const i = Math.min(times.length - 2, Math.floor(distance / step));
  const pace = (times[i + 1] - times[i]) / step;
  return { seconds: times[i] + (distance - step * i) * pace, rate: speed * pace };
}
