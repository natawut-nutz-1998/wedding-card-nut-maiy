/* Ivory Keepsake — การ์ดเชิญงานแต่งงาน
   อ่านข้อมูลทั้งหมดจาก window.WEDDING_CONFIG (js/config.js) แล้วแสดงผลทั้งหน้า
   ค่าที่ไม่มีใน config จะใช้ค่าเริ่มต้นที่เขียนไว้ในไฟล์นี้ (ดูหัวข้อ "ข้อมูลเสริม") */

(function () {
  "use strict";

  var C = window.WEDDING_CONFIG;
  var doc = document;
  if (!C) {
    console.error("ไม่พบ WEDDING_CONFIG — โปรดตรวจว่าโหลด js/config.js ก่อน js/script.js");
    doc.body.classList.remove("is-covered");
    return;
  }

  /* ─────────── ตัวช่วย ─────────── */
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var HAS_IO = "IntersectionObserver" in window;
  var opt = function (key, fallback) { var v = C[key]; return (v === undefined || v === null || v === "") ? fallback : v; };
  var pad = function (n) { return String(n).padStart(2, "0"); };
  var esc = function (s) {
    return String(s === undefined || s === null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var icon = function (name, cls) { return '<svg class="ic ' + (cls || "") + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; };
  var initial = function (s) { s = String(s || "?").trim(); return s ? s.charAt(0).toUpperCase() : "?"; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ─────────── วันที่ (แก้ไขแบบปลอดภัย: รับเว้นวรรคหรือ T ระหว่างวันกับเวลา) ─────────── */
  var THAI_DAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
  var THAI_MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
                     "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
  var EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var weddingDate = new Date(String(C.weddingDate === undefined || C.weddingDate === null ? "" : C.weddingDate).trim().replace(/\s+/, "T"));
  var dateOk = !isNaN(weddingDate.getTime());
  var dateFull = "", dateShort = "", dayName = "", dayNum = "", monthTh = "", yearTh = "", monthEn = "", yearNum = "";
  if (dateOk) {
    dayName = THAI_DAYS[weddingDate.getDay()];
    dayNum = String(weddingDate.getDate());
    monthTh = THAI_MONTHS[weddingDate.getMonth()];
    monthEn = EN_MONTHS[weddingDate.getMonth()];
    yearNum = String(weddingDate.getFullYear());
    yearTh = String(weddingDate.getFullYear() + 543);
    dateFull = dayName + "ที่ " + dayNum + " " + monthTh + " พ.ศ. " + yearTh;
    dateShort = pad(weddingDate.getDate()) + " · " + pad(weddingDate.getMonth() + 1) + " · " + yearNum;
  }

  /* ─────────── ข้อมูลเสริม (มีค่าเริ่มต้นทุกค่า) ─────────── */
  var groomNickEn = opt("groomNickEn", "Nut");
  var brideNickEn = opt("brideNickEn", "Maiy");
  var hashtag = opt("hashtag", "");
  var monogram = initial(groomNickEn) + "&" + initial(brideNickEn);
  var TITLES = { events: "ข้อมูลงาน", timeline: "กำหนดการ", couple: "เจ้าบ่าว เจ้าสาว", gallery: "ความทรงจำของเรา", gift: "ซองของขวัญ", rsvp: "ขอเชิญร่วมแสดงความยินดี" };
  var overrides = (C.sectionTitles && typeof C.sectionTitles === "object") ? C.sectionTitles : {};
  var titleOf = function (key) { return overrides[key] || TITLES[key]; };

  /* ─────────── ผูกข้อความลง HTML ─────────── */
  var bindText = function (key, value) { $$('[data-bind="' + key + '"]').forEach(function (el) { el.textContent = value; }); };
  var bindLines = function (key, value) {
    $$('[data-bind-lines="' + key + '"]').forEach(function (el) {
      el.textContent = "";
      String(value || "").split("\n").forEach(function (line, i) {
        if (i) el.appendChild(doc.createElement("br"));
        el.appendChild(doc.createTextNode(line));
      });
    });
  };
  Object.keys(TITLES).forEach(function (k) { bindText("title:" + k, titleOf(k)); });
  bindText("groomNickEn", groomNickEn); bindText("brideNickEn", brideNickEn);
  bindText("groomNick", C.groomNick); bindText("brideNick", C.brideNick);
  bindText("groomFull", C.groomFull); bindText("brideFull", C.brideFull);
  bindText("groomInfo", C.groomInfo); bindText("brideInfo", C.brideInfo);
  bindText("groomInitial", initial(groomNickEn)); bindText("brideInitial", initial(brideNickEn));
  bindText("monogram", monogram);
  bindText("intro", C.intro); bindText("giftNote", C.giftNote); bindText("rsvpNote", C.rsvpNote);
  bindText("footerNames", C.footerNames);
  bindText("dateFull", dateFull); bindText("dateShort", dateShort);
  bindText("dayName", dayName); bindText("dayNum", dayNum); bindText("monthTh", monthTh); bindText("yearTh", yearTh);
  bindText("yearThFull", yearTh ? "พ.ศ. " + yearTh : "");
  bindText("monthEn", monthEn); bindText("yearNum", yearNum);
  bindLines("outro", C.outro);
  var heroDate = $("#hero-date");
  if (heroDate && dateOk) heroDate.setAttribute("datetime", String(C.weddingDate).trim());
  var tagEl = $("#finale-tag");
  if (tagEl && hashtag) { tagEl.textContent = hashtag; tagEl.hidden = false; }

  /* คำทักทายแขก: จากลิงก์ ?guest=ชื่อ หรือจาก config.greeting */
  var guestName = "";
  try { guestName = (new URLSearchParams(location.search).get("guest") || "").trim().slice(0, 40); } catch (e) { guestName = ""; }
  var greeting = guestName ? (/^(เรียน|คุณ)/.test(guestName) ? guestName : "เรียน คุณ" + guestName) : opt("greeting", "");
  var cover = $("#cover");
  var guestEl = $("#cover-guest");
  if (guestEl && greeting) { guestEl.textContent = greeting; guestEl.hidden = false; if (cover) cover.classList.add("has-guest"); }

  /* ─────────── รูปภาพ (มาจาก config เสมอ พร้อม fallback ถ้าโหลดไม่ได้) ─────────── */
  var photos = (Array.isArray(C.galleryPhotos) ? C.galleryPhotos : []).filter(function (p) { return p && String(p).trim(); });
  var coverSrc = String(opt("coverPhoto", "")).trim() || photos[0] || "";
  var finaleSrc = photos[1] || photos[0] || coverSrc;
  var setImage = function (img, src, frame, fallback) {
    if (!img) return;
    var showFallback = function () { if (fallback) fallback.textContent = monogram; if (frame) frame.classList.add("no-img"); };
    if (!src) { img.removeAttribute("src"); showFallback(); return; }
    img.addEventListener("load", function () {
      if (img.naturalWidth && img.naturalHeight) { img.setAttribute("width", img.naturalWidth); img.setAttribute("height", img.naturalHeight); }
      if (fallback) fallback.textContent = "";
      if (frame) frame.classList.remove("no-img");
    });
    img.addEventListener("error", function () { img.removeAttribute("src"); showFallback(); });
    img.src = src;
  };
  setImage($("#cover-img"), coverSrc, $("#env-card"), $("#cover-mono"));
  setImage($("#hero-img"), coverSrc, $("#hero-painting"), $("#hero-fallback"));
  setImage($("#finale-img"), finaleSrc, $("#finale-frame"), $("#finale-mono"));

  $$("[data-bind-img]").forEach(function (box) {
    var url = C[box.getAttribute("data-bind-img")], img = box.querySelector("img");
    if (!img || !url) return;
    img.addEventListener("load", function () { box.classList.add("has-img"); });
    img.addEventListener("error", function () { img.removeAttribute("src"); img.hidden = true; });
    img.hidden = false; img.src = url;
  });
  var coupleGrid = $("#couple-grid");
  if (coupleGrid) {
    /* ซุ่มสองอันเรียงข้างกันเป็นค่าเริ่มต้น · เรียงเป็นคอลัมน์เดียวเมื่อชื่อหรือข้อมูลยาวจนแคบเกินไป */
    var long = [C.groomFull, C.brideFull].some(function (s) { return String(s || "").length > 20; }) ||
               [C.groomInfo, C.brideInfo].some(function (s) { return String(s || "").length > 64; });
    coupleGrid.classList.toggle("stack", long);
  }

  /* ─────────── Meta (สำหรับแชร์ในเบราว์เซอร์ที่รัน JS — ค่าหลักใน <head> เป็น static) ─────────── */
  doc.title = "การ์ดแต่งงาน · " + C.groomNick + " & " + C.brideNick;
  var setMeta = function (id, v) { var m = doc.getElementById(id); if (m) m.setAttribute("content", v); };
  setMeta("meta-desc", "ขอเชิญร่วมพิธีมงคลสมรส " + C.groomFull + " & " + C.brideFull + (dateFull ? " — " + dateFull : ""));
  setMeta("og-title", "Wedding Invitation · " + C.groomNick + " & " + C.brideNick);
  setMeta("og-desc", (dateFull ? dateFull + " — " : "") + "ขอเชิญร่วมเป็นสักขีพยานในพิธีมงคลสมรส");
  var tw = $('meta[name="twitter:title"]'); if (tw) tw.setAttribute("content", "Wedding Invitation · " + C.groomNick + " & " + C.brideNick);
  var twd = $('meta[name="twitter:description"]'); if (twd) twd.setAttribute("content", (dateFull ? dateFull + " — " : "") + "ขอเชิญร่วมเป็นสักขีพยานในพิธีมงคลสมรส");

  /* ─────────── ข้อมูลงาน ─────────── */
  var TYPE_EYEBROW = { "พิธี": "The Ceremony", "รับรอง": "The Reception" };
  var POS_EYEBROW = ["The Ceremony", "The Reception"];
  var CORNERS = ["c-tl", "c-tr", "c-br", "c-bl"].map(function (c) { return '<svg class="corner ' + c + '" aria-hidden="true"><use href="#i-corner"/></svg>'; }).join("");
  var events = Array.isArray(C.events) ? C.events : [];
  var eventGrid = $("#event-grid"), eventsSec = $("#events");
  if (eventsSec) {
    if (!events.length) { eventsSec.remove(); }
    else if (eventGrid) {
      eventGrid.innerHTML = events.map(function (ev, i) {
        var eyebrow = TYPE_EYEBROW[ev.type] || POS_EYEBROW[i] || "";
        return '<article class="event-card rv" style="--i:' + Math.min(i, 3) + '">' + CORNERS +
          (eyebrow ? '<p class="event-eyebrow">' + esc(eyebrow) + '</p>' : "") +
          '<h3 class="event-title">' + esc(ev.title) + '</h3>' +
          (ev.time ? '<p class="event-time"><span>' + esc(String(ev.time).replace(/\s*-\s*/, " – ")) + '</span><span class="th">น.</span></p>' : "") +
          (ev.place ? '<p class="event-place">' + esc(ev.place) + '</p>' : "") +
          (ev.detail ? '<p class="event-detail">' + esc(ev.detail) + '</p>' : "") +
          (ev.mapUrl ? '<a class="map-link" href="' + esc(ev.mapUrl) + '" target="_blank" rel="noopener">' + icon("pin") + 'เปิดแผนที่</a>' : "") +
          '</article>';
      }).join("");
    }
  }

  /* ─────────── กำหนดการ ─────────── */
  var steps = Array.isArray(C.timeline) ? C.timeline : [];
  var timeline = $("#timeline-list"), timelineSec = $("#timeline");
  if (timelineSec) {
    if (!steps.length) { timelineSec.remove(); }
    else if (timeline) {
      timeline.innerHTML = steps.map(function (t) {
        return '<li class="tl-item"><span class="tl-time">' + esc(t.time) + '</span><span class="tl-dot" aria-hidden="true"></span>' +
          '<div class="tl-body"><p class="tl-title">' + esc(t.title) + '</p>' + (t.desc ? '<p class="tl-desc">' + esc(t.desc) + '</p>' : "") + '</div></li>';
      }).join("");
    }
  }

  /* ─────────── อัลบั้ม (0 / 1 / 2 / หลายภาพ สัดส่วนใดก็ได้) ─────────── */
  var gallerySec = $("#gallery-sec"), gallery = $("#gallery");
  if (gallerySec) {
    if (!photos.length) { gallerySec.remove(); }
    else if (gallery) {
      if (photos.length === 1) gallery.classList.add("n1"); else if (photos.length === 2) gallery.classList.add("n2");
      gallery.innerHTML = photos.map(function (src, i) {
        return '<button type="button" class="g-item" data-index="' + i + '" aria-label="ดูภาพที่ ' + (i + 1) + ' ใหญ่" style="--i:' + Math.min(i, 5) + '">' +
          '<span class="print"><span class="par"><span class="print-in"><img src="' + esc(src) + '" alt="ความทรงจำของเรา ภาพที่ ' + (i + 1) + '" loading="lazy" decoding="async" width="800" height="1000"></span></span></span></button>';
      }).join("");
      /* บันทึกขนาดจริงเมื่อรูปโหลด เพื่อให้ลำดับชั้นคงที่ (lazy load ไม่ทำให้หน้าเลื่อนสั่น) */
      gallery.addEventListener("load", function (e) {
        var img = e.target;
        if (img && img.tagName === "IMG" && img.naturalWidth) { img.setAttribute("width", img.naturalWidth); img.setAttribute("height", img.naturalHeight); }
      }, true);
      gallery.addEventListener("error", function (e) {
        var img = e.target;
        if (img && img.tagName === "IMG") { var item = img.closest(".g-item"); if (item) item.remove(); }
      }, true);
    }
  }

  /* ─────────── ซองของขวัญ ─────────── */
  var group4 = function (s) { return String(s).replace(/(\d{4})(?=\d)/g, "$1 "); };
  var banks = Array.isArray(C.banks) ? C.banks : [];
  var bankList = $("#bank-list"), giftSec = $("#gift");
  if (giftSec) {
    if (!banks.length) { giftSec.remove(); }
    else if (bankList) {
      bankList.innerHTML = banks.map(function (b) {
        return '<div class="bank-card">' +
          '<span class="bank-mark" style="--bank:' + esc(b.color || "#B8963E") + '" aria-hidden="true">' + esc(b.abbr || "") + '</span>' +
          '<div class="bank-info"><p class="bank-name">' + esc(b.name) + '</p>' +
          '<p class="bank-no">' + esc(group4(b.account)) + '</p>' +
          (b.owner ? '<p class="bank-owner">ชื่อบัญชี ' + esc(b.owner) + '</p>' : "") + '</div>' +
          '<button class="copy-btn" type="button" data-copy="' + esc(b.account) + '" aria-label="คัดลอกเลขบัญชี ' + esc(b.account) + '">' +
          icon("copy", "ic-copy") + icon("check", "ic-check") + '<span>คัดลอก</span></button></div>';
      }).join("");
    }
    var qrUrl = String(opt("giftQrUrl", "")).trim();
    var qr = $("#gift-qr"), qrImg = $("#gift-qr-img"), qrCap = $("#gift-qr-cap");
    if (qr && qrImg && qrUrl) { qrImg.addEventListener("error", function () { qr.remove(); }); qrImg.src = qrUrl; if (qrCap) qrCap.textContent = "สแกนเพื่ออวยพร"; qr.hidden = false; }
  }

  /* ─────────── ตอบรับ ─────────── */
  var lineBtn = $("#btn-line"), telBtn = $("#btn-tel");
  if (lineBtn) { if (C.lineUrl) lineBtn.href = C.lineUrl; else lineBtn.remove(); }
  var digits = String(C.tel || "").replace(/\D/g, "");
  if (telBtn) {
    if (digits) {
      telBtn.href = "tel:" + digits;
      bindText("telPretty", (digits.length === 10 && digits.charAt(0) === "0") ? digits.replace(/(\d{3})(\d{3})(\d{4})/, "$1-$2-$3") : String(C.tel));
    } else { telBtn.remove(); }
  }

  /* ─────────── แจ้งเตือน / คัดลอก ─────────── */
  var toastEl = $("#toast"), toastTimer = 0;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = "";
    var sv = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    sv.setAttribute("class", "ic"); sv.setAttribute("aria-hidden", "true");
    var u = doc.createElementNS("http://www.w3.org/2000/svg", "use");
    u.setAttribute("href", "#i-check"); sv.appendChild(u);
    toastEl.appendChild(sv); toastEl.appendChild(doc.createTextNode(msg));
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }
  function copyText(text, msg) {
    var fallback = function () {
      var ok = false;
      try {
        var ta = doc.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        doc.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
        ok = doc.execCommand("copy"); ta.remove();
      } catch (e) { ok = false; }
      return ok;
    };
    var done = function (ok) { toast(ok ? msg : "คัดลอกไม่สำเร็จ กรุณาคัดลอกเอง: " + text); return ok; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return done(true); }, function () { return done(fallback()); });
    }
    return Promise.resolve(done(fallback()));
  }
  doc.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy]");
    if (!btn) return;
    copyText(btn.getAttribute("data-copy"), "คัดลอกเลขบัญชีแล้ว").then(function (ok) {
      if (!ok) return;
      var label = btn.querySelector("span"); if (label) label.textContent = "คัดลอกแล้ว";
      btn.classList.add("is-done");
      clearTimeout(btn._t);
      btn._t = setTimeout(function () { btn.classList.remove("is-done"); if (label) label.textContent = "คัดลอก"; }, 2200);
    });
  });

  /* ─────────── ปฏิทิน: ครอบทั้งพิธีและงานเลี้ยง ───────────
     Google Calendar เป็น <a> จริง (เบราว์เซอร์ใน LINE ไม่รับ window.open)
     ไฟล์ .ics มี VEVENT ต่อรอบงาน สร้างผ่าน Blob */
  var fmtLocal = function (d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "T" + pad(d.getHours()) + pad(d.getMinutes()) + "00"; };
  var parseRange = function (s) {
    var m = String(s || "").match(/(\d{1,2})[:.](\d{2})/g);
    if (!m || m.length < 2) return null;
    var a = m[0].split(/[:.]/), b = m[1].split(/[:.]/);
    return { sh: +a[0], sm: +a[1], eh: +b[0], em: +b[1] };
  };
  var calEvents = [], spanStart = null, spanEnd = null;
  if (dateOk) {
    events.forEach(function (ev) {
      var r = parseRange(ev.time);
      if (!r) return;
      var s = new Date(weddingDate.getTime()); s.setHours(r.sh, r.sm, 0, 0);
      var e = new Date(weddingDate.getTime()); e.setHours(r.eh, r.em, 0, 0);
      if (e <= s) e.setDate(e.getDate() + 1);
      calEvents.push({ title: ev.title || "งานแต่งงาน", place: ev.place || "", detail: ev.detail || "", start: s, end: e });
    });
    spanStart = new Date(weddingDate.getTime());
    spanEnd = new Date(weddingDate.getTime() + ((Number(C.eventDurationHours) || 8) * 3600e3));
    if (calEvents.length) {
      spanStart = new Date(Math.min.apply(null, calEvents.map(function (x) { return x.start.getTime(); })));
      spanEnd = new Date(Math.max.apply(null, calEvents.map(function (x) { return x.end.getTime(); })));
    }
  }
  var eventLine = function (e) { return (e.title || "") + (e.place ? " · " + e.place : "") + (e.time ? " (" + e.time + ")" : ""); };
  var gcalUrl = dateOk ? "https://calendar.google.com/calendar/render?" + new URLSearchParams({
    action: "TEMPLATE",
    text: "งานแต่งงาน " + C.groomNick + " & " + C.brideNick,
    dates: fmtLocal(spanStart) + "/" + fmtLocal(spanEnd),
    ctz: "Asia/Bangkok",
    details: "ขอเชิญร่วมพิธีมงคลสมรส " + C.groomFull + " & " + C.brideFull + (dateFull ? " — " + dateFull : ""),
    location: events.map(eventLine).join(" | ")
  }).toString() : "";
  var calLinks = [$("#btn-calendar"), $("#btn-calendar-2")].filter(Boolean);
  if (dateOk) { calLinks.forEach(function (a) { a.href = gcalUrl; }); }
  else { calLinks.forEach(function (a) { a.remove(); }); }
  var btnIcs = $("#btn-ics");
  if (!dateOk && btnIcs) btnIcs.remove();
  if (btnIcs && dateOk) {
    btnIcs.addEventListener("click", function () {
      try {
        var icsText = function (s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); };
        var now = new Date();
        var stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + "T" + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + pad(now.getUTCSeconds()) + "Z";
        var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Card//TH", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
        var evs = calEvents.length ? calEvents : [{ title: "งานแต่งงาน " + C.groomNick + " & " + C.brideNick, place: "", detail: "", start: spanStart, end: spanEnd }];
        evs.forEach(function (ev, i) {
          lines.push("BEGIN:VEVENT", "UID:" + i + "-" + stamp + "@wedding-card", "DTSTAMP:" + stamp,
            "DTSTART:" + fmtLocal(ev.start), "DTEND:" + fmtLocal(ev.end),
            "SUMMARY:" + icsText(ev.title),
            "LOCATION:" + icsText([ev.place, ev.detail].filter(Boolean).join(", ")),
            "DESCRIPTION:" + icsText("งานแต่งงาน " + C.groomNick + " & " + C.brideNick),
            "END:VEVENT");
        });
        lines.push("END:VCALENDAR");
        var blob = new Blob([lines.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var a = doc.createElement("a");
        a.href = url; a.download = "wedding-" + C.groomNick + "-" + C.brideNick + ".ics";
        doc.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        toast("ดาวน์โหลดไฟล์ปฏิทินแล้ว");
      } catch (e) { toast("สร้างไฟล์ปฏิทินไม่สำเร็จ"); }
    });
  }

  /* ─────────── แชร์ ─────────── */
  var btnShare = $("#btn-share");
  if (btnShare) btnShare.addEventListener("click", function () {
    var url = location.href.split(/[?#]/)[0];
    var data = { title: "การ์ดแต่งงาน " + C.groomNick + " & " + C.brideNick, text: "ขอเชิญร่วมงานมงคลสมรส " + C.groomNick + " & " + C.brideNick + (dateFull ? " — " + dateFull : ""), url: url };
    if (navigator.share) {
      navigator.share(data).catch(function (err) { if (err && err.name === "AbortError") return; copyText(url, "คัดลอกลิงก์การ์ดแล้ว"); });
    } else { copyText(url, "คัดลอกลิงก์การ์ดแล้ว"); }
  });

  /* ─────────── นับถอยหลัง (นับขึ้นจากศูนย์เมื่อเลื่อนถึง แล้วเดินต่อทุกวินาที) ─────────── */
  var cd = { d: $("#cd-days"), h: $("#cd-hours"), m: $("#cd-mins"), s: $("#cd-secs") };
  var countdownSec = $("#countdown");
  if (!dateOk) { if (countdownSec) countdownSec.remove(); var heroDateEl = $(".hero-date"); if (heroDateEl) heroDateEl.remove(); }
  var parts = function (ms) {
    var sec = Math.max(0, Math.floor(ms / 1000));
    return { d: Math.floor(sec / 86400), h: Math.floor(sec / 3600) % 24, m: Math.floor(sec / 60) % 60, s: sec % 60 };
  };
  var render = function (v) { cd.d.textContent = String(v.d); cd.h.textContent = pad(v.h); cd.m.textContent = pad(v.m); cd.s.textContent = pad(v.s); };
  var counted = false, ticking = false;
  function tick() { if (counted) render(parts(weddingDate.getTime() - Date.now())); }
  function countUp() {
    if (counted || !dateOk) return;
    counted = true;
    if (REDUCED) { tick(); return; }
    var target = parts(weddingDate.getTime() - Date.now()), t0 = performance.now(), dur = 1300;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      render({ d: Math.round(target.d * e), h: Math.round(target.h * e), m: Math.round(target.m * e), s: Math.round(target.s * e) });
      if (k < 1) requestAnimationFrame(step); else tick();
    })(t0);
  }
  if (dateOk && !ticking) { ticking = true; if (!REDUCED) render({ d: 0, h: 0, m: 0, s: 0 }); setInterval(tick, 1000); }

  /* ─────────── เอฟเฟกต์ canvas: ประกายทองบนผ้าไหม · กลีบดอกบนกระดาษ ─────────── */
  var fields = [], fxRunning = false, fxFrozen = false;
  function Field(canvas, mode) {
    this.canvas = canvas; this.mode = mode;
    this.ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
    this.parts = []; this.w = 0; this.h = 0; this.visible = true; this.on = true;
    fields.push(this);
  }
  Field.prototype.makeSpark = function (anywhere) {
    return { k: "s", x: Math.random() * this.w, y: anywhere ? Math.random() * this.h : this.h + 8, r: .6 + Math.random() * 1.3,
             vx: (Math.random() - .5) * .1, vy: .08 + Math.random() * .24, ph: Math.random() * 6.28, tw: .6 + Math.random() * 1.2, a: .3 + Math.random() * .5 };
  };
  Field.prototype.makePetal = function (anywhere) {
    return { k: "p", x: Math.random() * this.w, y: anywhere ? Math.random() * this.h : -24, s: 4 + Math.random() * 5,
             vy: .3 + Math.random() * .5, drift: .25 + Math.random() * .45, ph: Math.random() * 6.28, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .02, a: .55 + Math.random() * .3,
             c: ["226,160,170", "236,190,196", "214,140,152"][Math.floor(Math.random() * 3)] };
  };
  Field.prototype.seed = function () {
    var n = this.mode === "petals" ? 12 : Math.max(18, Math.min(48, Math.round(this.w * this.h / 13000)));
    this.parts = [];
    for (var i = 0; i < n; i++) this.parts.push(this.mode === "petals" ? this.makePetal(true) : this.makeSpark(true));
    if (this.mode === "mix") for (i = 0; i < 7; i++) this.parts.push(this.makePetal(true));
  };
  Field.prototype.resize = function () {
    if (!this.ctx) return;
    var r = this.canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = r.width; this.h = r.height;
    this.canvas.width = Math.max(1, Math.round(r.width * dpr)); this.canvas.height = Math.max(1, Math.round(r.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.seed();
  };
  Field.prototype.burst = function (x, y) {
    for (var i = 0; i < 30; i++) {
      var ang = Math.random() * 6.28, sp = 1.5 + Math.random() * 4.5;
      this.parts.push({ k: "b", x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1.2, r: 1 + Math.random() * 2, life: 1,
                        c: Math.random() < .5 ? "243,227,168" : (Math.random() < .5 ? "203,91,99" : "247,243,234") });
    }
  };
  Field.prototype.step = function (t) {
    var ctx = this.ctx, W = this.w, H = this.h, i, p;
    ctx.clearRect(0, 0, W, H);
    for (i = this.parts.length - 1; i >= 0; i--) {
      p = this.parts[i];
      if (p.k === "b") {
        p.x += p.vx; p.y += p.vy; p.vy += .1; p.vx *= .97; p.life -= .022;
        if (p.life <= 0) { this.parts.splice(i, 1); continue; }
        ctx.fillStyle = "rgb(" + p.c + ")"; ctx.globalAlpha = Math.max(0, p.life);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      } else if (p.k === "s") {
        p.x += p.vx + Math.sin(t / 1400 + p.ph) * .06; p.y -= p.vy;
        if (p.y < -8) { this.parts[i] = this.makeSpark(false); continue; }
        var a = Math.max(0, p.a * (.55 + .45 * Math.sin((t / 1000) * p.tw + p.ph)));
        ctx.fillStyle = "rgb(243,227,168)";
        ctx.globalAlpha = a * .22; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.8, 0, 6.283); ctx.fill();
        ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      } else {
        p.ph += .01; p.y += p.vy; p.x += Math.sin(p.ph) * p.drift; p.rot += p.vr;
        if (p.y > H + 24) { this.parts[i] = this.makePetal(false); continue; }
        ctx.fillStyle = "rgb(" + p.c + ")"; ctx.globalAlpha = p.a;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, .72);
        ctx.beginPath(); ctx.moveTo(0, -p.s);
        ctx.quadraticCurveTo(p.s * 1.1, 0, 0, p.s);
        ctx.quadraticCurveTo(-p.s * 1.1, 0, 0, -p.s);
        ctx.fill(); ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  };
  function fxLoop(t) {
    if (!fxRunning) return;
    var any = false;
    for (var i = 0; i < fields.length; i++) { var f = fields[i]; if (f.on && f.visible && f.ctx) { f.step(t); any = true; } }
    if (any) requestAnimationFrame(fxLoop); else fxRunning = false;
  }
  function fxWake() {
    if (REDUCED || fxFrozen || fxRunning) return;
    for (var i = 0; i < fields.length; i++) if (fields[i].on && fields[i].visible) { fxRunning = true; requestAnimationFrame(fxLoop); return; }
  }
  var petals = null, coverField = null;
  if (!REDUCED) {
    $$(".sparks").forEach(function (c) { new Field(c, c.getAttribute("data-fx") === "mix" ? "mix" : "sparks"); });
    coverField = fields.filter(function (f) { return cover && cover.contains(f.canvas); })[0] || null;
    petals = new Field($("#fx"), "petals");
    petals.on = false;                         /* กลีบดอกเริ่มหลังเปิดซอง */
    fields.forEach(function (f) { f.resize(); });
    if (HAS_IO) {
      var fxIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { fields.forEach(function (f) { if (f.canvas === en.target || (en.target.contains && en.target.contains(f.canvas))) f.visible = en.isIntersecting; }); });
        fxWake();
      }, { threshold: 0 });
      $$(".sparks").forEach(function (c) { fxIo.observe(c); });
    }
    doc.addEventListener("visibilitychange", function () { fxFrozen = doc.hidden; if (doc.hidden) fxRunning = false; else fxWake(); });
  }

  /* ─────────── เพลง (สร้างครั้งเดียว preload none สถานะมาจาก event ของตัวเอง) ─────────── */
  var audio = null, musicBtn = $("#music-toggle");
  function setMusic(on) { if (musicBtn) { musicBtn.setAttribute("aria-pressed", on ? "true" : "false"); musicBtn.setAttribute("aria-label", on ? "ปิดเพลง" : "เปิดเพลง"); } }
  function ensureAudio() {
    if (audio || !C.musicUrl) return audio;
    try {
      audio = new Audio();
      audio.preload = "none"; audio.loop = true; audio.volume = .55;
      audio.src = C.musicUrl;
      audio.addEventListener("playing", function () { setMusic(true); });
      audio.addEventListener("pause", function () { setMusic(false); });
      audio.addEventListener("error", function () { audio = null; if (musicBtn) musicBtn.remove(); });
    } catch (e) { audio = null; }
    return audio;
  }
  function playMusic() { if (!audio) return; var p = audio.play(); if (p && p.then) p.then(function () { setMusic(true); }).catch(function () { setMusic(false); }); }
  if (musicBtn) {
    if (!C.musicUrl) { musicBtn.remove(); musicBtn = null; }
    else musicBtn.addEventListener("click", function (e) { e.stopPropagation(); ensureAudio(); if (!audio) return; if (audio.paused) playMusic(); else audio.pause(); });
  }

  /* ─────────── วัดขนาด (ใช้ offsetTop/offsetLeft ซึ่งไม่โดน transform ของการเผยเนื้อหา) ─────────── */
  var hero = $("#hero"), heroPainting = $("#hero-painting"), heroZoom = $("#hero-zoom");
  var dock = $("#dock"), giftEnv = $("#gift-env");
  var heroH = 1, paintH = 1, tlItems = [], dockTargets = [], galleryItems = [], galleryOn = false, parallaxOn = false;
  function measure() {
    heroH = hero ? hero.offsetHeight : 1;
    paintH = heroPainting ? heroPainting.offsetHeight : 1;
    tlItems = [];
    if (timeline) {
      $$(".tl-item", timeline).forEach(function (li) {
        var dot = li.querySelector(".tl-dot");
        tlItems.push({ li: li, y: li.offsetTop + (dot ? dot.offsetTop + dot.offsetHeight / 2 : 0) });
      });
      if (tlItems.length) {
        var top = tlItems[0].y, h = Math.max(1, tlItems[tlItems.length - 1].y - top);
        timeline.style.setProperty("--line-top", top + "px");
        timeline.style.setProperty("--line-h", h + "px");
      }
    }
    dockTargets = dock ? $$("[data-goto]", dock).map(function (b) { return { btn: b, sec: $(b.getAttribute("data-goto")) }; }).filter(function (t) { return !!t.sec; }) : [];
    galleryItems = gallery ? $$(".g-item", gallery) : [];
    galleryItems.forEach(function (it) { var r = it.getBoundingClientRect(); it._cy = r.top + (window.scrollY || 0) + r.height / 2 - (it._py || 0); });
    if (!REDUCED) fields.forEach(function (f) { f.resize(); });
  }

  /* ─────────── เลื่อน: พารัลแลกซ์พาดหัว · เส้นกำหนดการ · พารัลแลกซ์อัลบั้ม · แถบทางลัด ─────────── */
  var lastY = 0, pending = false, idleTimer = 0;
  function updateTimeline(y, vh) {
    if (!timeline || !tlItems.length) return;
    var p = 1;
    if (!REDUCED) {
      var top = timeline.getBoundingClientRect().top;
      p = clamp((vh * .78 - top - tlItems[0].y) / Math.max(1, tlItems[tlItems.length - 1].y - tlItems[0].y), 0, 1);
    }
    timeline.style.setProperty("--p", p.toFixed(4));
    var lineY = tlItems[0].y + p * (tlItems[tlItems.length - 1].y - tlItems[0].y);
    tlItems.forEach(function (it) { it.li.classList.toggle("lit", it.y <= lineY + .5); });
  }
  function updateDock(y, vh, dir) {
    if (!dock || dock.hidden) return;
    var cy = vh / 2, current = null, next = null, nextGap = Infinity, lowest = null, lowestTop = -Infinity;
    for (var i = 0; i < dockTargets.length; i++) {
      var t = dockTargets[i], r = t.sec.getBoundingClientRect();
      if (r.top <= cy && r.bottom > cy) current = t;
      if (r.top > cy && r.top - cy < nextGap) { next = t; nextGap = r.top - cy; }
      if (r.top > lowestTop) { lowest = t; lowestTop = r.top; }
    }
    /* ไฮไลต์: ช่วงที่อยู่ หรือช่วงถัดไปด้านล่าง หรือถ้าผ่านมาหมดแล้วให้ใช้ช่วงสุดท้าย */
    var active = current || next || lowest;
    dockTargets.forEach(function (t) { t.btn.classList.toggle("active", t === active); });
    /* แสดงหลังพาดหัว · ซ่อนเมื่อช่วงปลายทางอยู่บนจอ · ซ่อนขณะเลื่อนลง กลับมาเมื่อหยุดหรือเลื่อนขึ้น */
    var show = y > heroH - 80 && !current && dir <= 0;
    dock.classList.toggle("show", show);
  }
  function onFrame() {
    pending = false;
    var y = window.scrollY || window.pageYOffset || 0, vh = window.innerHeight;
    var dir = y > lastY + 1 ? 1 : y < lastY - 1 ? -1 : 0;
    if (dir) lastY = y;
    if (parallaxOn && !REDUCED && heroZoom && y < paintH * 1.2) heroZoom.style.transform = "translate3d(0," + (y * .1).toFixed(1) + "px,0)";
    updateTimeline(y, vh);
    if (galleryOn && !REDUCED) {
      for (var i = 0; i < galleryItems.length; i++) {
        var it = galleryItems[i], d = (it._cy - y - vh / 2) / vh;
        it._py = d * (i % 2 ? 10 : -8);
        it.style.transform = "translate3d(0," + it._py.toFixed(1) + "px,0)";
      }
    }
    updateDock(y, vh, dir);
  }
  function requestFrame() { if (!pending) { pending = true; requestAnimationFrame(onFrame); } }
  window.addEventListener("scroll", function () { requestFrame(); clearTimeout(idleTimer); idleTimer = setTimeout(requestFrame, 180); }, { passive: true });
  $$("[data-goto]").forEach(function (b) {
    var t = $(b.getAttribute("data-goto"));
    if (!t) { b.remove(); return; }                     /* ช่วงปลายทางถูกลบไป (ไม่มีข้อมูล) ก็ลบปุ่มด้วย */
    b.addEventListener("click", function () { t.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" }); });
  });

  /* ─────────── ซองของขวัญเปิด ─────────── */
  function openGift() {
    if (!giftEnv || giftEnv.classList.contains("is-open")) return;
    if (REDUCED) { giftEnv.classList.add("is-open", "is-behind", "is-risen"); return; }
    giftEnv.classList.add("is-open");
    setTimeout(function () { giftEnv.classList.add("is-behind"); }, 450);
    setTimeout(function () { giftEnv.classList.add("is-risen"); }, 520);
  }

  /* ─────────── เผยเนื้อหาเมื่อเลื่อนถึง (ถ้าไม่มี IntersectionObserver ให้แสดงหมดทันที) ─────────── */
  var countdownBlock = $("#countdown");
  function revealAll() {
    $$(".rv, .wash, .mask").forEach(function (el) { el.classList.add("in"); });
    if (gallery) gallery.classList.add("in");
    countUp(); openGift();
    requestFrame();
  }
  if (HAS_IO && !REDUCED) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        (el._rv || el).classList.add("in");
        if (el === giftEnv) openGift();
        if (el === countdownBlock) countUp();
        io.unobserve(el);
      });
    }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
    $$("#card .rv").forEach(function (el) { if (!el.closest(".hero")) io.observe(el); });
    /* ข้อความในมาสก์ล้นกรอบมาสก์ จึงสังเกตที่ตัวมาสก์แทน */
    $$("#card .rv-m").forEach(function (el) { if (el.closest(".hero")) return; var box = el.parentElement || el; box._rv = el; io.observe(box); });
    $$(".wash").forEach(function (el) { io.observe(el); });
    [countdownBlock, gallery, giftEnv].forEach(function (el) { if (el) io.observe(el); });
    if (gallery) {
      var gIo = new IntersectionObserver(function (en) { galleryOn = en[0].isIntersecting; if (galleryOn) requestFrame(); }, { rootMargin: "20% 0px" });
      gIo.observe(gallery);
    }
  } else { revealAll(); }

  /* ─────────── ดูรูปใหญ่ (กัก focus ปิดด้วย Escape) ─────────── */
  var lb = $("#lightbox"), lbImg = $("#lb-img"), lbClose = $("#lb-close"), lbReturn = null;
  function closeLightbox() {
    if (!lb || lb.hidden) return;
    lb.classList.remove("show");
    doc.body.classList.remove("no-scroll");
    setTimeout(function () { lb.hidden = true; lbImg.removeAttribute("src"); }, REDUCED ? 0 : 300);
    if (lbReturn && lbReturn.focus) lbReturn.focus();
  }
  if (lb && lbImg && lbClose && gallery) {
    gallery.addEventListener("click", function (e) {
      var b = e.target.closest(".g-item");
      if (!b) return;
      var src = photos[Number(b.getAttribute("data-index"))];
      if (!src) return;
      var img = b.querySelector("img");
      lbReturn = b;
      lbImg.src = src; lbImg.alt = img ? img.alt : "";
      lb.hidden = false;
      doc.body.classList.add("no-scroll");
      requestAnimationFrame(function () { lb.classList.add("show"); });
      lbClose.focus();
    });
    lb.addEventListener("click", function (e) { if (e.target !== lbImg) closeLightbox(); });
    lbClose.addEventListener("click", closeLightbox);
    doc.addEventListener("keydown", function (e) {
      if (!lb || lb.hidden) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "Tab") { e.preventDefault(); lbClose.focus(); }
    });
  }

  /* ─────────── หน้าปก: ตราแตก → ฝาเปิด → การ์ดเลื่อนออก → กางเป็นพาดหัว (FLIP) ─────────── */
  var envCard = $("#env-card"), envelope = $("#envelope"), sealBtn = $("#open-card"), card = $("#card");
  var opened = false, finished = false;
  doc.body.classList.add("is-covered");
  if (card) { card.setAttribute("inert", ""); card.setAttribute("aria-hidden", "true"); }
  try { history.scrollRestoration = "manual"; } catch (e) { /* เบราว์เซอร์เก่า */ }
  window.scrollTo(0, 0);

  function revealHero() {
    $$(".hero .rv, .hero .rv-m").forEach(function (el, i) { el.style.setProperty("--i", i); el.classList.add("in"); });
  }
  function finishOpen() {
    if (finished) return;
    finished = true;
    doc.body.classList.remove("is-covered");
    if (card) { card.removeAttribute("inert"); card.removeAttribute("aria-hidden"); }
    if (dock) dock.hidden = false;
    if (coverField) coverField.on = false;
    if (petals) petals.on = true;
    fxWake();
    parallaxOn = true;
    window.scrollTo(0, 0);
    try { card.focus({ preventScroll: true }); } catch (e) { /* ละเว้น */ }
    measure(); requestFrame();
    if (cover) {
      if (REDUCED) { cover.remove(); revealHero(); }
      else { cover.classList.add("is-leaving"); setTimeout(revealHero, 560); setTimeout(function () { cover.remove(); }, 700); }
    } else { revealHero(); }
  }
  function growCard() {
    var target = heroPainting;
    if (!envCard || !target || !envelope || !cover) { finishOpen(); return; }
    var to = target.getBoundingClientRect(), w = envCard.offsetWidth;
    if (!w || !to.width) { finishOpen(); return; }
    var envRect = envelope.getBoundingClientRect();
    var L = envRect.left + envCard.offsetLeft, T = envRect.top + envCard.offsetTop;
    var s = to.width / w;
    var arch = parseFloat(getComputedStyle(target).borderTopLeftRadius) > 2;
    cover.classList.add("is-grow");
    envCard.style.transformOrigin = "0 0";
    /* เริ่มจากตำแหน่งที่เลื่อนออกจากซองแล้ว แล้วค่อยๆ กางไปซ่อนพอดีกับภาพในพาดหัว */
    envCard.style.transition = "none";
    envCard.style.transform = "translate3d(0, -62%, 0)";
    void envCard.offsetWidth;
    envCard.style.transition = "";
    if (!arch) cover.classList.add("is-dissolve");     /* จอแคบ: ขอบล่างการ์ดละลายเป็นกระดาษขณะกาง (เดสก์ท็อปเป็นซุ้มขอบตรง) */
    envCard.style.borderRadius = arch ? "999px 999px 0 0" : "0";
    envCard.style.transform = "translate3d(" + (to.left - L).toFixed(1) + "px," + (to.top - T).toFixed(1) + "px,0) scale(" + s.toFixed(4) + ")";
    var onEnd = function (e) { if (e.target === envCard && e.propertyName === "transform") envCard.removeEventListener("transitionend", onEnd); };
    envCard.addEventListener("transitionend", onEnd);
  }
  function openCard() {
    if (opened) return;
    opened = true;
    window.scrollTo(0, 0);
    ensureAudio(); playMusic();
    if (REDUCED || !cover || !envCard) { finishOpen(); return; }
    var r = sealBtn ? sealBtn.getBoundingClientRect() : null;
    cover.classList.add("is-broken");
    if (r && coverField) coverField.burst(r.left + r.width / 2, r.top + r.height / 2);
    setTimeout(function () { cover.classList.add("is-flap"); }, 250);
    setTimeout(function () { cover.classList.add("is-behind"); }, 700);
    setTimeout(function () { cover.classList.add("is-out"); }, 950);
    setTimeout(growCard, 1650);
    /* ผ้ากำมะหยี่และซองจางลงเป็นกระดาษ "ขณะ" การ์ดกางใหญ่ (ไม่รอให้กางเสร็จก่อน) */
    setTimeout(finishOpen, 2150);
  }
  if (cover) {
    cover.addEventListener("click", openCard);
    cover.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openCard(); } });
  }

  /* ─────────── ขนาดหน้าจอเปลี่ยน (debounce) · ฟอนต์โหลดเสร็จ ─────────── */
  var rsTimer = 0;
  window.addEventListener("resize", function () {
    if (opened && !finished && !REDUCED) finishOpen();
    clearTimeout(rsTimer);
    rsTimer = setTimeout(function () { measure(); requestFrame(); }, 150);
  });
  if (doc.fonts && doc.fonts.ready && doc.fonts.ready.then) doc.fonts.ready.then(function () { measure(); requestFrame(); });

  measure(); requestFrame();
})();
