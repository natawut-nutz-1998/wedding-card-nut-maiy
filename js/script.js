/* การ์ดแต่งงานออนไลน์ — สคริปต์หลัก
   อ่านข้อมูลจาก WEDDING_CONFIG (js/config.js) แล้วแสดงผลทั้งหน้า */

(function () {
  "use strict";
  const C = window.WEDDING_CONFIG
    || (typeof WEDDING_CONFIG !== "undefined" ? WEDDING_CONFIG : null);
  if (!C) {
    console.error("ไม่พบข้อมูล WEDDING_CONFIG — โปรดตรวจว่าโหลด js/config.js ก่อน js/script.js");
    return;
  }
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  /* ─────────── ผูกข้อมูลพื้นฐาน ─────────── */
  const THAI_DAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
  const THAI_MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
                       "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];

  const weddingDate = new Date(C.weddingDate);
  const dayName = THAI_DAYS[weddingDate.getDay()];
  const dateFull = `${dayName}ที่ ${weddingDate.getDate()} ${THAI_MONTHS[weddingDate.getMonth()]} `
                 + `พ.ศ. ${weddingDate.getFullYear() + 543}`;
  const dateShort = `${String(weddingDate.getDate()).padStart(2, "0")}.${String(weddingDate.getMonth() + 1).padStart(2, "0")}.${weddingDate.getFullYear()}`;

  const bindText = (key, value) => $$(`[data-bind="${key}"]`).forEach((el) => { el.textContent = value; });
  bindText("groomNick", C.groomNick);
  bindText("brideNick", C.brideNick);
  bindText("groomFull", C.groomFull);
  bindText("brideFull", C.brideFull);
  bindText("groomInfo", C.groomInfo);
  bindText("brideInfo", C.brideInfo);
  bindText("intro", C.intro);
  bindText("outro", C.outro);
  bindText("giftNote", C.giftNote);
  bindText("rsvpNote", C.rsvpNote);
  bindText("footerNames", C.footerNames);
  bindText("dateFull", dateFull);
  bindText("dateShort", dateShort);

  /* รูปบ่าวสาว */
  const bindImg = (key, url) => {
    $$(`[data-bind-img="${key}"]`).forEach((box) => {
      const img = box.tagName === "IMG" ? box : box.querySelector("img");
      if (!img) return;
      if (url) {
        img.src = url;
        img.addEventListener("load", () => box.classList.add("has-img"));
        img.addEventListener("error", () => img.remove());
      } else {
        img.remove();
      }
    });
  };
  bindImg("groomPhoto", C.groomPhoto);
  bindImg("bridePhoto", C.bridePhoto);

  /* Meta / OG สำหรับแชร์ */
  document.title = `การ์ดแต่งงาน · ${C.groomNick} & ${C.brideNick}`;
  const shareImg = C.galleryPhotos[0] || C.bridePhoto || C.groomPhoto || "";
  $("#meta-desc").setAttribute("content", `ขอเชิญร่วมงานมงคลสมรส ${C.groomFull} & ${C.brideFull} — ${dateFull}`);
  $("#og-title").setAttribute("content", `Wedding Invitation · ${C.groomNick} & ${C.brideNick}`);
  $("#og-desc").setAttribute("content", `${dateFull} — ขอเชิญร่วมเป็นสักขีพยานในพิธีมงคลสมรส`);
  $("#og-image").setAttribute("content", shareImg);

  /* ─────────── ข้อมูลงาน ─────────── */
  const EVENT_ICONS = {
    "พิธี": `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 21v-3M5 12H2M22 12h-3"/><circle cx="12" cy="12" r="4.5"/><path d="M8 8 6 6M16 16l2 2M8 16l-2 2M16 8l2-2"/></svg>`,
    "รับรอง": `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 12h6M9 16h6"/></svg>`,
  };

  $("#event-grid").innerHTML = C.events.map((ev) => `
    <article class="event-card reveal">
      <div class="event-icon">${EVENT_ICONS[ev.type] || EVENT_ICONS["พิธี"]}</div>
      <p class="event-title">${ev.title}</p>
      <p class="event-time">${ev.time}</p>
      <p class="event-place">${ev.place}</p>
      <p class="event-detail">${ev.detail || ""}</p>
      ${ev.mapUrl ? `<a class="map-link" href="${ev.mapUrl}" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 12-9 12S3 17 3 10a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        เปิดแผนที่
      </a>` : ""}
    </article>`).join("");

  /* ─────────── กำหนดการ ─────────── */
  $("#timeline").innerHTML = C.timeline.map((t) => `
    <li class="reveal">
      <span class="tl-dot"></span>
      <span class="tl-time">${t.time}</span>
      <div class="tl-body">
        <p class="tl-title">${t.title}</p>
        ${t.desc ? `<p class="tl-desc">${t.desc}</p>` : ""}
      </div>
    </li>`).join("");

  /* ─────────── อัลบั้ม ─────────── */
  const gallery = $("#gallery");
  if (C.galleryPhotos.length) {
    gallery.innerHTML = C.galleryPhotos.map((src) => `
      <figure class="g-item reveal">
        <img src="${src}" alt="ความทรงจำของเรา" loading="lazy">
      </figure>`).join("");
    gallery.querySelectorAll(".g-item img").forEach((img) => {
      img.addEventListener("load", () => img.parentElement.classList.add("has-img"));
      img.addEventListener("error", () => img.remove());
    });
  } else {
    gallery.innerHTML = `<figure class="g-item reveal"></figure>
                         <figure class="g-item reveal"></figure>
                         <figure class="g-item reveal"></figure>`;
  }

  /* ─────────── ซองของขวัญ ─────────── */
  $("#bank-list").innerHTML = C.banks.map((b, i) => `
    <div class="bank-card reveal">
      <div class="bank-logo" style="background:${b.color}">${b.abbr}</div>
      <div class="bank-info">
        <p class="bank-name">${b.name}</p>
        <p class="bank-no">${b.account}</p>
        <p class="bank-owner">ชื่อบัญชี ${b.owner}</p>
      </div>
      <button class="copy-btn" type="button" data-copy="${b.account}" aria-label="คัดลอกเลขบัญชี">
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
      </button>
    </div>`).join("");

  /* ─────────── Toast / คัดลอก ─────────── */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast(`คัดลอกแล้ว: ${text}`);
  }
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-copy]");
    if (btn) copyText(btn.dataset.copy);
  });

  /* ─────────── ติดต่อ / RSVP ─────────── */
  if (C.lineUrl) $("#btn-line").href = C.lineUrl;
  else $("#btn-line").remove();
  if (C.tel) {
    $("#btn-tel").href = `tel:${C.tel}`;
  } else {
    $("#btn-tel").remove();
  }

  /* ─────────── ปุ่มบันทึกปฏิทิน (Google Calendar) ─────────── */
  $("#btn-calendar").addEventListener("click", () => {
    const pad = (n) => String(n).padStart(2, "0");
    const fmt = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    const end = new Date(weddingDate.getTime() + C.eventDurationHours * 3600e3);
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `งานแต่งงาน ${C.groomNick} & ${C.brideNick}`,
      dates: `${fmt(weddingDate)}/${fmt(end)}`,
      details: `ขอเชิญร่วมงานมงคลสมรส ${C.groomFull} & ${C.brideFull}`,
      location: C.events.map((e) => `${e.place} (${e.time})`).join(" | "),
    });
    window.open(`https://calendar.google.com/calendar/render?${params}`, "_blank");
  });

  /* ─────────── ปุ่มแชร์ ─────────── */
  $("#btn-share").addEventListener("click", async () => {
    const data = {
      title: `การ์ดแต่งงาน ${C.groomNick} & ${C.brideNick}`,
      text: `ขอเชิญร่วมงานมงคลสมรส ${C.groomNick} & ${C.brideNick} — ${dateFull}`,
      url: location.href,
    };
    if (navigator.share) {
      try { await navigator.share(data); } catch { /* ผู้ใช้ยกเลิก */ }
    } else {
      copyText(location.href);
    }
  });

  /* ─────────── นับถอยหลัง ─────────── */
  const cd = {
    d: $("#cd-days"), h: $("#cd-hours"), m: $("#cd-mins"), s: $("#cd-secs"),
  };
  function tick() {
    let diff = weddingDate - Date.now();
    if (diff < 0) diff = 0;
    const sec = Math.floor(diff / 1000);
    cd.d.textContent = String(Math.floor(sec / 86400)).padStart(2, "0");
    cd.h.textContent = String(Math.floor(sec / 3600) % 24).padStart(2, "0");
    cd.m.textContent = String(Math.floor(sec / 60) % 60).padStart(2, "0");
    cd.s.textContent = String(sec % 60).padStart(2, "0");
  }
  tick();
  setInterval(tick, 1000);

  /* ─────────── Reveal เมื่อเลื่อนถึง ─────────── */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("visible");
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ─────────── กลีบดอกไม้ร่วง ─────────── */
  const canvas = $("#petals");
  const ctx = canvas.getContext("2d");
  const PETAL_COLORS = ["rgba(232,169,176,.75)", "rgba(243,198,205,.8)", "rgba(252,236,238,.85)", "rgba(168,197,173,.5)"];
  let petals = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function makePetal(startAnywhere) {
    return {
      x: Math.random() * window.innerWidth,
      y: startAnywhere ? Math.random() * window.innerHeight : -20,
      size: 6 + Math.random() * 8,
      speedY: 0.4 + Math.random() * 0.8,
      drift: 0.3 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.02,
      angle: Math.random() * Math.PI * 2,
      color: PETAL_COLORS[(Math.random() * PETAL_COLORS.length) | 0],
    };
  }
  const PETAL_COUNT = Math.min(26, Math.floor(window.innerWidth / 42));
  for (let i = 0; i < PETAL_COUNT; i++) petals.push(makePetal(true));

  function drawPetals() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const p of petals) {
      p.phase += 0.008;
      p.y += p.speedY;
      p.x += Math.sin(p.phase) * p.drift;
      p.angle += p.rotSpeed;
      if (p.y > window.innerHeight + 24 || p.x < -30 || p.x > window.innerWidth + 30) {
        Object.assign(p, makePetal(false));
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(drawPetals);
  }
  drawPetals();
  canvas.classList.add("on"); /* กลีบซากุระร่วงตั้งแต่หน้าปก */

  /* ─────────── เพลง ─────────── */
  let audio = null;
  if (C.musicUrl) {
    audio = new Audio(C.musicUrl);
    audio.loop = true;
    audio.volume = 0.55;
    const musicBtn = $("#music-toggle");
    musicBtn.hidden = false;
    musicBtn.addEventListener("click", () => {
      if (audio.paused) { audio.play(); musicBtn.classList.add("playing"); }
      else { audio.pause(); musicBtn.classList.remove("playing"); }
    });
    audio.addEventListener("error", () => { musicBtn.hidden = true; audio = null; });
  }

  /* ─────────── เปิดการ์ด ─────────── */
  $("#open-card").addEventListener("click", () => {
    $("#cover").classList.add("open");
    const card = $("#card");
    card.setAttribute("aria-hidden", "false");
    card.classList.add("visible");
    canvas.classList.add("on");
    document.body.style.overflow = "";
    if (audio && audio.paused) {
      audio.play().then(() => $("#music-toggle").classList.add("playing")).catch(() => {});
    }
    setTimeout(() => { $("#cover").style.display = "none"; }, 1100);
  }, { once: true });

  /* ล็อกสกรีลไว้ระหว่างหน้าปก */
  document.body.style.overflow = "hidden";
})();
