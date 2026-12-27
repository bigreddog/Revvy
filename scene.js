// Project a winding road and roadside markers from world metres into screen space.
export function scene(canvas, distance) {
  const w = innerWidth,
    h = innerHeight;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const c = canvas.getContext("2d"),
    horizon = h * 0.45,
    lens = Math.max(w * 0.64, h * 0.68);
  function poly(color, ...points) {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2)
      c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fill();
  }
  const sky = c.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#427cbe");
  sky.addColorStop(0.7, "#ffd092");
  sky.addColorStop(1, "#ffecbe");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#fffae2";
  c.beginPath();
  c.arc(0.68 * w, h * 0.26, h * 0.068, 0, Math.PI * 2);
  c.fill();
  const curve = (z) => 22 * Math.sin(z * 0.012) + 10 * Math.sin(z * 0.021);
  const heading = (curve(distance + 10) - curve(distance)) / 10;
  for (let j = 0; j < 4; j++) {
    const line = [0, horizon];
    for (let x = 0; x < w + 10; x += 8) {
      const t = x / h + heading + j * 47 + distance / 8000;
      const v = Math.abs(
        Math.sin(t * 3) +
          0.3 * Math.sin(t * 8) +
          0.1 * Math.sin(t * 31) +
          0.03 * Math.sin(t * 101),
      );
      line.push(x, horizon - h * (0.09 + v * 0.17) * (1 - j * 0.21));
    }
    poly(["#aa8391", "#816d85", "#525b73", "#334c56"][j], ...line, w, horizon);
  }
  c.fillStyle = "#647343";
  c.fillRect(0, horizon, w, h);
  let prev;
  for (let i = Math.floor(distance) + 350; i > distance + 0.2; i--) {
    const z = i - distance,
      s = lens / z,
      y = horizon + 1.6 * s,
      x = w / 2 + s * (curve(i) - curve(distance) - z * heading);
    if (prev) {
      const [a, b, k] = prev;
      const strip = (color, l, r) =>
        poly(color, a + l * k, b, a + r * k, b, x + r * s, y, x + l * s, y);
      strip(i % 8 < 4 ? "#839048" : "#849249", -60, 60);
      strip("#cac192", -4, 4);
      strip("#49505b", -3.65, 3.65);
      strip("#eee5ca", -3.4, -3.29);
      strip("#eee5ca", 3.29, 3.4);
      if (i % 8 < 4) strip("#fff2c9", -0.065, 0.065);
      for (const side of [-1, 1]) {
        const u = x + side * 4.3 * s;
        if (i % 18 === 0) {
          c.fillStyle = "white";
          c.fillRect(u, y - s, 0.14 * s, s);
          c.fillStyle = "#282933";
          c.fillRect(u, y - 0.9 * s, 0.14 * s, 0.28 * s);
        }
        if (i % 4 === 0) {
          const t = x + side * (7 + 3 * (1 + Math.sin(i * 72 + side))) * s;
          if (t < -4 * s || t > w + 4 * s) continue;
          const height = s * (6 + 3 * Math.sin(i + side));
          c.fillStyle = "#3d382f";
          c.fillRect(t - 0.16 * s, y - height * 0.45, 0.32 * s, height * 0.45);
          for (let m = 0; m < 3; m++) {
            const v = y - height * (0.1 + 0.2 * m),
              f = height * (0.25 - 0.05 * m);
            poly(
              ["#183c3b", "#265645", "#386747"][m],
              t - f,
              v,
              t + f,
              v,
              t,
              v - height * 0.46,
            );
            poly("#112d3644", t - f, v, t, v, t, v - height * 0.46);
          }
        }
      }
    }
    prev = [x, y, s];
    if (y > h) break;
  }
}
