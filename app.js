import { videos, recordingSpeed } from "./videos.js";
import { gpsRides, distanceAt, RoutePlayer } from "./rides.js?v=video2";
import { readTrack, videoPosition } from "./track.js";
import { sella, lake } from "./profiles.js";
import { Trainer, connectHeartRate } from "./ble.js";
import { downloadTCX } from "./tcx.js";
import { scene } from "./scene.js";
function escapeHTML(value) {
  const el = document.createElement("span");
  el.textContent = String(value);
  return el.innerHTML;
}
const $ = (s) => document.querySelector(s),
  id = (s) => document.getElementById(s);
const paths = {
  bike: "M10 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0M22 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0M6 17l5-8 6 1-4-5-4 5 4 3v5M17 3a1 1 0 1 0 .1 0",
  map: "M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17",
  clock: "M3 9a9 9 0 1 1 .5 7M3 4v5h5M12 7v6l3 2",
  bluetooth: "M5 6l14 12-7 5V1l7 5L5 18",
  settings:
    "M9 4l1-2h4l1 2 2 1 2-.3 2 3.5-1 2v3.6l1 2-2 3.5-2-.3-2 1-1 2h-4l-1-2-2-1-2 .3-2-3.5 1-2v-3.6l-1-2 2-3.5L7 5zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  play: "M4 3Q4 1 6 2l15 9q2 1 0 2L6 22q-2 1-2-1z",
  pause: "M6 4h3v16H6zM15 4h3v16h-3z",
  sliders:
    "M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  left: "M15 6l-6 6 6 6",
  right: "M9 6l6 6-6 6",
  x: "M5 5l14 14M19 5L5 19",
  distance:
    "M7 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M22 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M7 6h10a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h10",
  mountain: "M1 20L10 4l5 8 3-4 5 12zM7 10l3 2 3-3M15 12l2 3",
  save: "M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5z",
  expand: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  flag: "M4 22V3h16v12H4M4 7h16M4 11h16M8 3v12m4 0V3m4 0v12",
};
const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${["play", "pause"].includes(k) ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
document
  .querySelectorAll("[data-icon]")
  .forEach((b) => b.insertAdjacentHTML("afterbegin", icon(b.dataset.icon)));
const catalog = [
  ["Sella Ronda", sella, "sella", "Hard"],
  ["Lake Plansee", lake, 0, "Easy"],
  ["Passo Gardena", sella.slice(880, 1076), 1, "Hard"],
  ["Passo Pordoi", sella.slice(366, 501), 2, "Hard"],
  ["Alta Badia", sella.slice(680, 881), 3, "Moderate"],
].map(([name, p, img, level]) => ({
  name,
  p,
  img,
  level,
  km: (p.length - 1) / 20,
  gain: Math.round(
    p.reduce((a, v, i) => a + Math.max(0, v - (p[i - 1] ?? v)), 0),
  ),
}));
catalog.push(...gpsRides);
const fmt = (n) => n.toLocaleString("en-US"),
  flag = (r) => `<i class="flag ${r.country || (r.img === 0 ? "at" : "")}"></i>`;
let route,
  index = 0,
  favorites = [],
  history = [],
  weight = 83,
  mode = "SIM",
  watts = 150,
  clip = "",
  source = "auto",
  base = 25,
  videoID = "3wED7BS-BXM";
try {
  ({ favorites, history, weight } = JSON.parse(localStorage.revvy));
} catch {}
function save() {
  try {
    localStorage.revvy = JSON.stringify({ favorites, history, weight });
  } catch {
    notice("Browser storage unavailable. Changes last only in this tab.");
  }
}
function notice(msg) {
  let n = id("notice");
  if (!n) {
    n = document.createElement("p");
    n.id = "notice";
    document.body.append(n);
  }
  n.textContent = msg;
  setTimeout(() => n.remove(), 6000);
}
function graph(holder, live = false) {
  const p = route.p,
    min = Math.min(...p),
    top = Math.max(...p),
    height = (v) => 8 + (87 * (v - min)) / (top - min || 1),
    x = (i) => (i * 100) / (p.length - 1);
  const d = p
    .map((v, i) => x(i).toFixed(2) + "," + (100 - height(v)).toFixed(2))
    .join(" ");
  holder.innerHTML = `<div class="graph"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="g${holder.id}" x2="0" y2="1"><stop stop-color="#ff473a" stop-opacity=".65"/><stop offset="1" stop-color="#e73325" stop-opacity=".08"/></linearGradient></defs>
 <polygon points="0,100 ${d} 100,100" fill="url(#g${holder.id})"/><polyline points="${d}" stroke="#ff5246" stroke-width="2.5" vector-effect="non-scaling-stroke" fill="none"/></svg>
 <span class="dot" style="bottom:${height(p[0])}%;left:0"></span><span class="finish" style="bottom:${height(p.at(-1))}%">${icon("flag")}</span>
 ${live ? "" : `<span class="peak" style="bottom:95%;left:${Math.max(8, Math.min(86, x(p.indexOf(top))))}%">${icon("mountain")}${fmt(Math.round(top))} m</span>`}</div>`;
  if (!live) {
    let step =
        route.km > 75
          ? Math.ceil(route.km / 70) * 10
          : route.km > 40
            ? 10
            : route.km > 20
              ? 5
              : 2,
      ticks = "";
    for (let i = 0; i < route.km - step * 0.55; i += step)
      ticks += `<span style="left:${(100 * i) / route.km}%">${i} km</span>`;
    holder.innerHTML +=
      '<div class="axis">' +
      ticks +
      "<span>" +
      route.km.toFixed(1) +
      " km</span></div>";
  }
  const dot = holder.querySelector(".dot");
  return (dist, v) => {
    dot.style.left = dist / (10 * route.km) + "%";
    dot.style.bottom = height(v) + "%";
  };
}
function cards(list) {
  return (
    list
      .map((r) => {
        const i = catalog.indexOf(r),
          saved = favorites.includes(i);
        return `<article class="card" style="background-image:linear-gradient(transparent 25%,#050609e8),url(assets/${r.img}.webp)">${r.page?'<span class="gpsBadge">GPS video</span>':""}<button class="pick" data-route="${i}"><strong>${flag(r)} ${r.name}</strong><span class="values">${icon("distance")}<span>${r.km.toFixed(1)} km</span>${icon("mountain")}<span>${fmt(r.gain)} m</span></span></button><button aria-label="Save ${r.name}" aria-pressed="${saved}" class="save ${saved ? "saved" : ""}" data-save="${i}">${icon("save")}</button></article>`;
      })
      .join("") ||
    "<p>No saved routes yet. Use the bookmark on a route to save it.</p>"
  );
}
function choose(i) {
  index = (i + catalog.length) % catalog.length;
  if (route !== catalog[index]) source = "auto";
  route = catalog[index];
  renderRoute();
}
function renderRoute() {
  id("hero").style.setProperty("--photo", `url(assets/${route.img}.webp)`);
  id("place").innerHTML = route.imported
    ? "Local GPX track"
    : flag(route) + (route.place || (index === 1 ? "Tyrol, Austria" : "Dolomites, Italy"));
  $("h1").textContent = route.name;
  id("stats").innerHTML =
    `<div>${icon("distance")}<span>${route.km.toFixed(1)} <small>km</small></span></div><div>${icon("mountain")}<span>${fmt(route.gain)} <small>m</small></span></div><div><svg viewBox="0 0 24 24">${[1, 2, 3, 4].map((n) => `<rect x="${6 * n - 6}" y="${23 - 5 * n}" rx="1" width="4" height="${5 * n}" fill="${n <= { Easy: 2, Moderate: 3, Hard: 4 }[route.level] ? "#ff493c" : "#888"}"/>`).join("")}</svg><b>${route.level}</b></div>`;
  $("h1").classList.toggle("long",route.name.length>12);
  id("counter").innerHTML = route.imported
    ? "Imported"
    : "0" + (index + 1) + " <span>/ 0" + catalog.length + "</span>";
  graph(id("profile"));
  id("suggest").innerHTML = cards(
    [...gpsRides,...catalog.filter(r=>!r.page)].filter(r=>r!==route),
  );
}
choose(0);
const dialog = $("dialog"),
  body = id("body");
function modal(title, html, wide = false, locked = false) {
  id("heading").textContent = title;
  body.innerHTML = html + '<p id="error" role="alert"></p>';
  dialog.classList.toggle("wide", wide);
  id("close").style.display = locked ? "none" : "";
  dialog.oncancel = (e) => {
    if (locked) e.preventDefault();
  };
  dialog.showModal();
}
id("close").onclick = () => dialog.close();
id("prev").onclick = () => choose(index - 1);
id("next").onclick = () => choose(index + 1);
id("brand").onclick = id("ride").onclick = () => {
  choose(0);
  scrollTo(0, 0);
};
function library(filter = "every") {
  const options = {every:"All routes",gps:"GPS video",saved:"Saved"};
  const list = filter==="gps" ? gpsRides : filter==="saved" ? catalog.filter((_,i)=>favorites.includes(i)) : catalog;
  const tabs=Object.entries(options).map(([key,title])=>`<button id="${key}" aria-pressed="${filter===key}" class="${filter===key?"active":""}">${title}</button>`).join("");
  modal("Routes",`<div class="filters">${tabs}</div><div class="cards">${cards(list)}</div>`,true);
  for(const key of Object.keys(options))id(key).onclick=()=>library(key);
}
id("all").onclick = id("routes").onclick = () => library();
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.route) {
    choose(+b.dataset.route);
    dialog.close();
    scrollTo(0, 0);
  }
  if (b.dataset.save) {
    const i = +b.dataset.save;
    favorites = favorites.includes(i)
      ? favorites.filter((n) => n !== i)
      : [...favorites, i];
    save();
    renderRoute();
    if (dialog.open) library($(".filters .active").id);
  }
});
id("settings").onclick = () => {
  modal(
    "Settings",
    `<form><label>Rider + bike weight (kg)<input type="number" required min="30" max="250" value="${Number(weight)}" id="kg"></label><p>Used with your power and road gradient to estimate speed.</p><button class="primary">Save settings</button></form>`,
  );
  $("form").onsubmit = (e) => {
    e.preventDefault();
    weight = +id("kg").value;
    save();
    dialog.close();
  };
};
id("history").onclick = () =>
  modal(
    "Ride history",
    history
      .map((record) => {
        const r = Object.fromEntries(
          Object.entries(record).map(([k, v]) => [k, escapeHTML(v)]),
        );
        return `<div class="item"><strong>${r.name} · ${r.type}${r.skipped?" · Skipped sections":""}</strong><p>${r.date} · ${r.km} km · ${r.time} · ${r.power} W</p></div>`;
      })
      .join("") ||
      "<p>Finish a ride to see your distance, time and average power here.</p>",
  );
let heart,
  metrics = {},
  lastPower = 0,
  lastHR = 0,
  ride,
  busy = false;
const trainer = new Trainer({
  onMetrics: (m) => {
    Object.assign(metrics, m);
    if ("power" in m) lastPower = performance.now();
  },
  onDisconnect: () => {
    status();
    if (ride?.live)
      pause("Trainer disconnected. Check resistance before resuming.");
  },
});
function status() {
  id("devices").classList.toggle("live", !!heart || trainer.connected);
}
function devices() {
  modal(
    "Devices",
    `<p>Wake your trainer and enable heart rate broadcast on your watch. Close other apps using them.</p>
 <button class="secondary" id="pair">${trainer.connected ? "Disconnect" : "Connect"} smart trainer</button>
 <button class="secondary" id="hr">${heart ? "Disconnect" : "Connect"} heart rate monitor</button>
 <p>Use Chrome on Android or desktop with Bluetooth over HTTPS. Supports FTMS trainers and Bluetooth heart rate sensors.</p>`,
  );
  for (let key of ["pair", "hr"])
    id(key).onclick = async (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      b.textContent = "Connecting…";
      try {
        if (key === "pair") {
          if (trainer.connected) trainer.disconnect();
          else {
            metrics = {};
            lastPower = 0;
            await trainer.connect();
          }
        } else if (heart) {
          heart.gatt.disconnect();
          heart = null;
        } else
          heart = await connectHeartRate(
            (m) => {
              metrics.hr = m.hr;
              lastHR = performance.now();
            },
            () => {
              heart = null;
              status();
            },
          );
        status();
        if (b.isConnected && dialog.open) devices();
      } catch (err) {
        if (b.isConnected) {
          devices();
          id("error").textContent = err.message;
        }
      }
    };
}
id("devices").onclick = devices;
id("setup").onclick = () => {
  modal(
    "Ride setup",
    `<form>
 <label>Resistance<select id="mode"><option value="SIM">Simulation · follow terrain</option><option value="ERG">ERG · hold target power</option></select></label>
 <label id="target">Target watts<input id="watts" type="number" value="${watts}" min="50" max="500" required></label>
 <label>Scenery<select id="source"><option value="auto">Route default</option><option value="yt">YouTube video</option><option value="file">Local video</option><option value="road">Virtual road</option></select></label>
 <label id="url">YouTube link or ID<input id="yt" value="${videoID}"></label>
 <label id="file">Video on this device<input type="file" accept="video/*" id="clip"></label>
 <label id="track">Matching GPX with timestamps (optional)<input type="file" accept=".gpx" id="gpx"></label>
 <label id="rate">Video recording speed (km/h)<input type="number" value="${base}" id="base" required min="1" max="120" step=".1"></label>
 <p id="hint"></p><button class="primary">Save setup</button></form>`,
  );
  id("mode").value = mode;
  id("source").value = source;
  const selected=catalog[index];
  if(selected.page){
    id("hint").insertAdjacentHTML("afterend",`<p id="credits">Video and GPS by <a target="_blank" rel="noopener" href="https://cycling.vangestel.online/indoor/videos/${selected.page}/">Fred Van Gestel</a> · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a><br>Adapted for web playback · noncommercial use</p>`);
  }
  function update() {
    const s = id("source").value;
    for (const [k, show] of Object.entries({
      target: id("mode").value === "ERG",
      url: s === "yt",
      file: s === "file",
      track: s === "file",
      rate: s === "yt" || s === "file",
    })) {
      id(k).style.display = show ? "block" : "none";
      id(k).querySelector("input").disabled = !show;
    }
    if(id("credits"))id("credits").hidden=s!=="auto";
    id("hint").textContent =
      s === "auto"
        ? selected.page
           ? `GPS video · ${time(selected.duration)} · ${(selected.km*3600/selected.duration).toFixed(1)} km/h average. Timing and grade are interpolated between recorded checkpoints.`
           : `YouTube · ${videos[catalog[index].name][2]}. Playback follows your speed. Terrain alignment is approximate.`
        : s === "file"
          ? "Clips stay on this device and loop. A GPX replaces the course and recording speed. Start the clip at the first track point. " +
            (clip ? "Leave blank to keep your current clip." : "")
          : s === "road"
            ? "The road moves with your virtual speed."
            : "Use an embeddable cycling video. Sync uses estimated recording speed.";
  }
  id("mode").onchange = id("source").onchange = update;
  update();
  $("form").onsubmit = async (e) => {
    e.preventDefault();
    const s = id("source").value,
      file = id("clip").files[0],
      code = id("yt")
        .value.trim()
        .match(
          /(?:^|youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})(?:$|[?&#])/,
        );
    if (s === "yt" && !code) {
      id("error").textContent = "Enter a valid YouTube link or video ID.";
      return;
    }
    if (s === "file" && !file && !clip) {
      id("error").textContent = "Choose a video first.";
      return;
    }
    const gpx = id("gpx").files[0];
    if (gpx && s === "file") {
      const form = e.currentTarget;
      form.querySelector("button").disabled = true;
      try {
        if (gpx.size > 20000000)
          throw Error("Choose a GPX smaller than 20 MB.");
        const imported = readTrack(await gpx.text());
        if (!form.isConnected || !dialog.open) return;
        route = { ...imported, imported:true };
        renderRoute();
      } catch (err) {
        if (form.isConnected) id("error").textContent = err.message;
        form.querySelector("button").disabled = false;
        return;
      }
    } else if (route.imported && (file || s !== "file")) choose(index);
    if (file && s === "file") {
      if (clip) URL.revokeObjectURL(clip);
      clip = URL.createObjectURL(file);
    }
    if (s === "yt") videoID = code[1];
    mode = id("mode").value;
    source = s;
    if (mode === "ERG") watts = +id("watts").value;
    if (!id("base").disabled) base = +id("base").value;
    dialog.close();
  };
};
let gpsPlayer, movie, player, rateTimer, wake, videoStatus;
function removeMedia() {
  gpsPlayer?.destroy();
  gpsPlayer=null;
  clearTimeout(rateTimer);
  movie?.pause();
  player?.destroy?.();
  movie = player = null;
  id("media").replaceChildren();
}
function fallback() {
  const retry = source === "auto" && player && !ride.backup;
  removeMedia();
  if (retry) {
    ride.backup = true;
    ride.lastSeek = -16;
    loadVideo();
    return;
  }
  videoStatus = "Video unavailable · virtual road";
}
function loadVideo() {
  videoStatus = "Virtual road";
  if (source === "road") return;
  videoStatus = "Loading video…";
  const current = ride;
  if (source === "auto" && route.page) {
    gpsPlayer=new RoutePlayer(id("media"),route,(status,failed)=>{
       videoStatus=status;
       if(failed)gpsPlayer=null;
    });
    sync();
    return;
  }
  if (source === "file") {
    const v = (movie = document.createElement("video"));
    v.muted = true;
    v.playsInline = true;
    v.loop = true;
    v.onerror = () => {
      if (movie === v) fallback();
    };
    v.onloadeddata = () => {
      if (movie === v) {
        v.className = "visible";
        videoStatus = "Local clip";
      }
    };
    v.src = clip;
    id("media").append(v);
    return;
  }
  const host = document.createElement("div");
  id("media").append(host);
  function init() {
    if (ride !== current || !host.isConnected) return;
    player = new YT.Player(host, {
      videoId:
        source === "auto"
          ? videos[route.name][current.backup ? 1 : 0]
          : videoID,
      playerVars: { playsinline: 1, rel: 0, origin: location.origin },
      events: {
        onReady: (e) => {
          if (player === e.target) {
            player.readyForRide = true;
            player.mute();
            sync();
          }
        },
        onError: (e) => {
          if (player === e.target) fallback();
        },
        onStateChange: (e) => {
          if (player !== e.target) return;
          if (e.data === 1) {
            if (!ride.running) {
              player.pauseVideo();
              return;
            }
            clearTimeout(rateTimer);
            player.getIframe().className = "visible";
            videoStatus = current.backup ? "YouTube · alternate" : "YouTube";
          }
          if (e.data === 0) {
            player.seekTo(0);
            sync();
          }
        },
      },
    });
  }
  if (window.YT?.Player) init();
  else {
    window.onYouTubeIframeAPIReady = init;
    const api = document.createElement("script");
    api.src = "https://www.youtube.com/iframe_api";
    api.onerror = () => {
      if (host.isConnected) fallback();
    };
    document.head.append(api);
  }
  // A paused or stationary rider may not have requested playback yet.
  function checkLoading() {
    if (ride !== current || videoStatus !== "Loading video…") return;
    if (player?.readyForRide && (!current.running || current.speed < 0.3)) {
      rateTimer = setTimeout(checkLoading, 18000);
    } else fallback();
  }
  rateTimer = setTimeout(checkLoading, 18000);
}
function sync() {
  try {
    syncPlayer();
  } catch {
    fallback();
  }
}
function timeline(){
  const timed=route.imported || (route.page && source==="auto");
  const speed=source==="auto" && !route.page
    ? recordingSpeed(route.km,player?.readyForRide?player.getDuration():0,25)
    : source==="road"?25:base;
  return {speed,times:timed?route.times:null,step:route.step||50};
}
function position(){
  const cfg=timeline();
  return videoPosition(ride.position,ride.running?ride.speed:0,cfg.speed,cfg.times,cfg.step);
}
// In normal mode follow the actual media clock, including buffering.
function playbackPosition() {
  if (!ride.normalSpeed) return position();
  let seconds = 0;
  if (gpsPlayer) {
    const video = gpsPlayer.active;
    seconds = gpsPlayer.part * 300 + (video?.currentTime || 0);
    if (video?.ended) seconds = (gpsPlayer.part + 1) * 300;
    if (seconds >= route.duration) seconds = 0;
  } else if (movie) seconds = movie.currentTime;
  else if (player?.readyForRide) seconds = player.getCurrentTime();
  return { seconds, rate: ride.running ? 1 : 0 };
}

const normalSpeed = id("normalSpeed");
function updateVideoToggle() {
  normalSpeed.hidden = !(gpsPlayer || player || movie);
  const label = ride.normalSpeed ? "1×" : "SIM";
  if (normalSpeed.textContent !== label) normalSpeed.textContent = label;
  normalSpeed.setAttribute("aria-pressed", String(ride.normalSpeed));
  normalSpeed.title = ride.normalSpeed
    ? "Sync video to riding speed"
    : "Play video at normal speed";
}

function videoRateLabel() {
  const v = gpsPlayer?.active || movie;
  if (v && v.readyState < 2) return "";
  const rate = v ? v.playbackRate : player?.readyForRide && player.getPlaybackRate();
  if (!Number.isFinite(rate)) return "";
  if (v?.paused || player?.getPlayerState?.() === 2) return " · paused";
  return " · " + Number(rate.toFixed(2)) + "×";
}

normalSpeed.onclick = () => {
  if (!ride?.running) return;
  ride.normalSpeed = !ride.normalSpeed;
  ride.seek = !ride.normalSpeed;
  updateVideoToggle();
  sync();
  showSplit(ride.normalSpeed ? "1× · Normal speed" : "SIM · Follows your speed", 1800);
};

function syncPlayer() {
  const {seconds,rate}=playbackPosition();
  const target = ride.seek && ride.normalSpeed ? seconds + 300 : seconds;
  if (gpsPlayer) {
    gpsPlayer.sync(target % route.duration, rate, ride.normalSpeed && !ride.seek);
    ride.seek = false;
    return;
  }
  if (movie?.readyState >= 2) {
    if(ride.seek && movie.duration){movie.currentTime=target%movie.duration;ride.seek=false;}
    if (rate < 0.02) movie.pause();
    else {
      const desired = Math.max(0.1, Math.min(4, rate));
      if (movie.playbackRate !== desired) movie.playbackRate = desired;
      if (
        !ride.normalSpeed &&
        Math.abs(movie.currentTime - (seconds % movie.duration)) > 1.5 &&
        !movie.seeking
      )
        movie.currentTime = seconds % movie.duration;
      if (movie.paused) {
        const v = movie;
        v.play().catch((e) => {
          if (movie === v && e.name !== "AbortError") fallback();
        });
      }
    }
  }
  if (!player?.getAvailablePlaybackRates || !player.readyForRide) return;
  const rates = player.getAvailablePlaybackRates() || [];
  const best = rates.reduce(
    (a, b) => (Math.abs(a - rate) < Math.abs(b - rate) ? a : b),
    1,
  );
  const expected = target % player.getDuration();
  if (ride.seek && Number.isFinite(expected)){
    player.seekTo(expected,true);
    ride.seek=false;
    ride.lastSeek=ride.elapsed;
  }
  if (rate < 0.02) { player.pauseVideo(); return; }
  if (
    !ride.normalSpeed &&
    player.getPlayerState() === 1 &&
    Math.abs(player.getCurrentTime() - expected) > 5 &&
    ride.elapsed - (ride.lastSeek || 0) > 15
  ) {
    player.seekTo(expected, true);
    ride.lastSeek = ride.elapsed;
  }
  if (player.getPlaybackRate() !== best) player.setPlaybackRate(best);
  if (![1, 3].includes(player.getPlayerState())) player.playVideo();
}
const time = (t) => new Date(t * 1000).toISOString().slice(11, 19);
function terrain() {
  const p = route.p,
    z = Math.min(p.length - 1, ride.position / (route.step || 50)),
    i = Math.floor(z),
    lo = Math.max(0, i - 1),
    hi = Math.min(p.length - 1, i + 2);
  const altitude = p[i] + ((p[i + 1] ?? p[i]) - p[i]) * (z - i);
  const grade = ((p[hi] - p[lo]) * 100) / ((hi - lo)*(route.step||50));
  return { altitude, grade, watts };
}
function skipDestination(){
  const {speed,times,step}=timeline();
  if(source==="auto"&&!route.page&&(videoStatus==="Loading video…" || (player && !player.getDuration())))return null;
  const end=times?times.at(-1):route.km*3600/speed;
  const target=position().seconds+300;
  if(target>=end)return null;
  return distanceAt(target,speed,times,step);
}
function setLoad(r){
  r.pending=true;
  trainer.setTarget(mode,terrain()).catch(e=>{
    if(ride===r&&r.running)pause(e.message);
  }).finally(()=>{r.pending=false;});
}
function skip(){
  const r=ride;
  if(!r?.startedAt||r.pending||busy)return;
  const next=skipDestination();
  if(next===null)return;
  // Do not turn a seek into distance, ascent or a personal best.
  const before=terrain().altitude;
  r.position=next;
  r.altitudeOffset+=terrain().altitude-before;
  r.skipped=true;
  r.seek=!!(player||movie||gpsPlayer);
  if(r.running && r.live && mode==="SIM")setLoad(r);
  sync();
  display();
  if(!r.running){updatePausedPosition();return;}
  showSplit("+5 min · "+(r.position/1000).toFixed(2)+" km on course");
}
id("skip").onclick=skip;
function updateGoal() {
  const adjust = id("adjust");
  adjust.style.display = ride.live && mode === "SIM" ? "none" : "flex";
  id("goal").textContent =
    (mode === "ERG" ? "ERG " : "Demo ") +
    (mode === "ERG" ? watts : ride.demoPower) +
    " W";
}
function changePower(n) {
  if (!ride?.running) return;
  const bound = (v) => Math.min(500, Math.max(50, v + n));
  if (mode === "ERG") watts = bound(watts);
  else ride.demoPower = bound(ride.demoPower);
  updateGoal();
}
id("minus").onclick = () => changePower(-10);
id("plus").onclick = () => changePower(10);
function milestone(r) {
  if (r.skipped) return;
  const km = Math.floor(r.distance / 1000);
  if (km <= r.splits.length) return;
  const seconds = Math.round(r.elapsed);
  r.splits.push(seconds);
  const best = Math.min(
    ...history
      .filter(
        (h) =>
          h.name === route.name && h.type === r.type && h.course === r.course,
      )
      .map((h) => h.splits?.[km - 1] ?? Infinity),
  );
  const gap = seconds - best;
  const result = !Number.isFinite(best)
    ? time(seconds)
    : gap === 0
      ? "Matched best time"
      : gap < 0
        ? -gap + " s ahead of best"
        : gap + " s behind best";
  showSplit(km+" km  ·  "+result);
}
function showSplit(message, duration = 5000) {
  const split = id("split");
  split.textContent = message;
  split.getAnimations().forEach((a) => a.cancel());
  split.animate(
    [
      { opacity: 0 },
      { opacity: 1, offset: 0.1 },
      { opacity: 1, offset: 0.86 },
      { opacity: 0 },
    ],
    duration,
  );
}
function display() {
  const r = ride,
    { grade, altitude } = terrain();
  const hr = heart && performance.now() - lastHR < 6000 ? metrics.hr : null;
  const data = [
    [Math.round(r.power), "Watts"],
    [r.cadence == null ? "—" : Math.round(r.cadence), "RPM"],
    [hr || "—", "BPM"],
    [
      mode === "SIM" ? grade.toFixed(1) + "%" : watts,
      mode === "SIM" ? "Grade" : "Target W",
    ],
    [(r.speed * 3.6).toFixed(1), "km/h"],
    [(r.distance / 1000).toFixed(2), "km"],
    [time(r.elapsed), "Time"],
  ];
  id("hud").innerHTML = data
    .map(([n, k]) => `<div><b>${n}</b>${k}</div>`)
    .join("");
  milestone(r);
  updateVideoToggle();
  const at=r.position;
  const landmark=route.cues?.find(([m])=>m>at);
  const nearest = Math.min(1000 - (at % 1000), route.km * 1000 - at);
  const left = Math.ceil(landmark?landmark[0]-at:nearest);
  const label=landmark?.[1]||(at+left>=route.km*1000?"finish":"next km");
  id("stage").innerHTML =
    `${route.name} · ${left>=1000?(left/1000).toFixed(1)+" km":left+" m"} to ${label}<small>${r.live ? "Trainer" : "Demo"} · ${mode==="SIM"?"Terrain":"ERG"} · ${videoStatus}${videoRateLabel()}${gpsPlayer?" · "+time(playbackPosition().seconds):""}</small>`;
  id("skip").disabled=!!r.pending || skipDestination()===null;
  r.plot(at, altitude);
  return hr;
}
async function resume() {
  if (busy) return;
  busy = true;
  const r = ride;
  try {
    if (r.live) {
      if (!trainer.connected) await trainer.connect();
      await trainer.start(mode, terrain());
      status();
    }
    dialog.close();
    r.running = true;
    r.last = r.resumeAt = performance.now();
    navigator.wakeLock
      ?.request("screen")
      .then((lock) => {
        if (r.running) wake = lock;
        else lock.release();
      })
      .catch(() => {});
    if (!r.startedAt) {
      r.startedAt = new Date();
      loadVideo();
    }
    if (document.hidden) {
      busy = false;
      await pause();
      return;
    }
    display();
    r.frame = requestAnimationFrame(frame);
  } catch (e) {
    r.running = false;
    if (r.live) trainer.disconnect();
    status();
    pausedView(e.message);
  } finally {
    busy = false;
  }
}
function updatePausedPosition(){
  const r=ride;
  id("pausedPosition").textContent=`Course · ${(r.position/1000).toFixed(2)} / ${route.km.toFixed(2)} km · ${time(position().seconds)}${mode==="SIM"?" · "+terrain().grade.toFixed(1)+"% grade":""}`;
  id("pausedSkip").disabled=!r.startedAt||skipDestination()===null;
}
function pausedView(message) {
  modal(
    "Ride paused",
    `<p>${route.name} · ${time(ride.elapsed)} · ${(ride.distance / 1000).toFixed(2)} km ridden</p><p id="pausedPosition" aria-live="polite"></p><p id="reason"></p><button id="resume" class="primary">${ride.live && !trainer.connected ? "Reconnect & resume" : "Resume"}</button><button class="secondary" id="pausedSkip">Skip forward 5 min</button><button id="finish" class="secondary">Finish ride</button>`,
    false,
    true,
  );
  id("reason").textContent = message || "";
  id("resume").onclick = resume;
  id("pausedSkip").onclick=skip;
  updatePausedPosition();
  id("finish").onclick = finish;
}
async function pause(message, done = false) {
  if (!ride?.running) return;
  ride.running = false;
  busy = true;
  sync();
  wake?.release();
  cancelAnimationFrame(ride.frame);
  if (ride.live) {
    try {
      await trainer.stop(!done);
    } catch (e) {
      trainer.disconnect();
      status();
      message =
        "Could not confirm trainer stop. Check resistance. " + e.message;
      done = false;
    }
  }
  busy = false;
  if (done) finish();
  else pausedView(message);
}
function finish() {
  if (busy) return;
  const r = ride;
  ride = null;
  removeMedia();
  id("session").hidden = true;
  id("home").hidden = false;
  if (!r.records.length) {
    dialog.close();
    return;
  }
  const result = {
    name: route.name,
    type: r.type,
    splits: r.skipped?[]:r.splits,
    skipped:!!r.skipped,
    course: r.course,
    km: (r.distance / 1000).toFixed(2),
    power: Math.round(
      r.records.reduce((a, v) => a + v.power, 0) / r.records.length,
    ),
    time: time(r.elapsed),
    date: r.startedAt.toLocaleDateString(),
  };
  history.unshift(result);
  history.length = Math.min(100, history.length);
  save();
  modal(
    "Ride complete",
    `<p>${route.name} · ${result.type}${r.skipped?" · Skipped sections excluded":""}</p><h2>${result.km} km · ${result.time}</h2><p>${result.power} W average · ${Math.round(r.gain)} m climbed</p><button class="primary" id="export">Download TCX</button><button class="secondary" id="back">Back to rides</button>`,
  );
  id("export").onclick = () => downloadTCX(r);
  id("back").onclick = () => dialog.close();
}
function frame(now) {
  const r = ride;
  if (!r?.running) return;
  const dt = Math.max(0, Math.min(0.5, (now - r.last) / 1000));
  r.last = now;
  r.elapsed += dt;
  const { grade, altitude } = terrain();
  if (r.live && now - Math.max(lastPower, r.resumeAt) > 10000)
    return pause("No power data for 10 seconds. Check your trainer.");
  r.power = r.live
    ? now - lastPower < 4000
      ? metrics.power || 0
      : 0
    : (mode === "ERG" ? watts : r.demoPower) + 15 * Math.sin(r.elapsed / 5);
  r.cadence = r.live ? metrics.cadence : 84 + 5 * Math.cos(r.elapsed / 3);
  const force =
    weight * 9.81 * (0.004 + (mode === "SIM" ? grade / 100 : 0)) +
    0.22 * r.speed * r.speed;
  const acceleration =
    ((r.power * 0.97) / Math.max(1, r.speed) - force) / weight;
  r.speed = Math.min(25, Math.max(0, r.speed + Math.min(2, acceleration) * dt));
  const advance=Math.min(route.km*1000-r.position,r.speed*dt);
  r.position+=advance;
  r.distance+=advance;
  r.gain += Math.max(0, terrain().altitude - altitude);
  if (!$("#media .visible")) scene(id("road"), r.position);
  if (now - r.refresh > 250) {
    r.refresh = now;
    const hr = display();
    sync();
    if (Math.floor(r.elapsed) > r.records.length) {
      r.records.push({
        time: r.elapsed,
        distance: r.distance,
        altitude: terrain().altitude-r.altitudeOffset,
        power: r.power,
        cadence: r.cadence || 0,
        hr,
        speed: r.speed,
      });
      if (r.live && !r.pending && r.records.length % 2 === 0) {
        setLoad(r);
      }
    }
  }
  if (r.position >= route.km * 1000) return pause("", true);
  r.frame = requestAnimationFrame(frame);
}
id("start").onclick = () => {
  if (ride) return;
  id("home").hidden = true;
  id("session").hidden = false;
  ride = {
    type: trainer.connected ? mode : "Demo",
    splits: [],
    course: route.imported ? route.km + "-" + route.gain : index,
    normalSpeed:false,
    position:0,
    altitudeOffset:0,
    demoPower: 170,
    distance: 0,
    gain: 0,
    speed: 0,
    elapsed: 0,
    power: 0,
    records: [],
    refresh: 0,
    live: trainer.connected,
    plot: graph(id("progress"), true),
  };
  id("split")
    .getAnimations()
    .forEach((a) => a.cancel());
  updateGoal();
  resume();
};
id("pause").onclick = () => pause();
id("full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen?.();
if (!document.fullscreenEnabled) id("full").style.display = "none";
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause("Ride paused while the tab was hidden.");
});
window.addEventListener("pagehide", () => {
  if (trainer.connected) trainer.disconnect();
});
