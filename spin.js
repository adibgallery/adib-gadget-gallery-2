(function () {
  const P = [
    { l: "🎁 MEGA GIFT", s: "MEGA GIFT", c1: "#f87171", c2: "#991b1b", w: 1 },
    { l: "💰 20% DISCOUNT", s: "20% OFF", c1: "#38bdf8", c2: "#1d4ed8", w: 7 },
    { l: "🎉 BUY 1 GET 1 FREE", s: "BUY 1 GET 1", c1: "#a78bfa", c2: "#5b21b6", w: 2 },
    { l: "⭐ LUCKY CUSTOMER", s: "LUCKY", c1: "#34d399", c2: "#065f46", w: 25 },
    { l: "🪙 50 TAKA OFF", s: "50 TK OFF", c1: "#fbbf24", c2: "#b45309", w: 45 },
    { l: "🎁 SURPRISE GIFT", s: "SURPRISE", c1: "#22d3ee", c2: "#0e7490", w: 20 }
  ];
  let cfg = { mode: "trial", start_hour: 9, end_hour: 22, free_prize: "🎁 MEGA GIFT" };
  let ses = null, busy = false, ang = 0, ledTick = 0;

  const wBar = document.createElement("div"); wBar.className = "winner-bar";
  const wLbl = document.createElement("div"); wLbl.className = "winner-head-lbl"; wLbl.textContent = "🏆 আজকের স্পিন বিজয়ী তালিকা (Spin Winners):";
  const wTrk = document.createElement("div"); wTrk.className = "winner-track"; wBar.append(wLbl, wTrk);
  const srv = document.querySelector(".service-bar");
  if (srv && srv.parentNode) srv.parentNode.insertBefore(wBar, srv.nextSibling);

  const fBtn = document.createElement("button"); fBtn.type = "button"; fBtn.className = "spin-float-btn";
  document.body.appendChild(fBtn);

  const mod = document.createElement("div"); mod.className = "spin-modal-bg";
  mod.innerHTML = `<div class="spin-card"><button class="spin-close" id="spClose" type="button">✕</button><div class="spin-head">🎡 SPIN &amp; WIN</div><div class="spin-brand">ADIB GADGET GALLERY - 2</div><div class="spin-sub">SPIN THE WHEEL • WIN AMAZING REWARDS!</div><div class="spin-rule">📌 <strong>নিয়ম:</strong> ১টি মোবাইল/নম্বর থেকে <strong>সর্বোচ্চ ২ বার</strong> সুযোগ পাবেন—এর বেশি না!<br>📸 জিতলে আপনার <strong>নিজের বা অন্য ১টি ছবি</strong> আপলোড বাধ্যতামূলক, নাহলে WhatsApp মেসেজ বা বিজয়ী লিস্টে নাম যাবে না।</div><div id="spWheelArea"><div class="wheel-stage"><div class="wheel-wrap"><div class="wheel-pointer"></div><canvas id="spinCanvas" width="540" height="540"></canvas></div><div class="wheel-stand"></div></div><div class="spin-inputs"><input type="text" id="spName" name="cust_spin_n" autocomplete="off" placeholder="আপনার নাম লিখুন *" /><input type="tel" id="spPhone" name="cust_spin_p" autocomplete="off" placeholder="মোবাইল নম্বর (017XXXXXXXX) *" /></div><button class="spin-go-btn" id="spGoBtn" type="button">🎡 চাকা ঘোরান (Spin Now)</button><div class="spin-msg" id="spMsg"></div></div><div id="spWinArea" style="display:none;"></div><div class="spin-foot">EVERY SPIN IS A CHANCE TO WIN!<br>THANK YOU FOR SHOPPING WITH US ❤️</div></div>`;
  document.body.appendChild(mod);

  const g = (id) => document.getElementById(id);
  const spClose = g("spClose"), spCanvas = g("spinCanvas"), spName = g("spName"), spPhone = g("spPhone"), spGoBtn = g("spGoBtn"), spMsg = g("spMsg"), spWheelArea = g("spWheelArea"), spWinArea = g("spWinArea");

  function draw(a) {
    const ctx = spCanvas.getContext("2d"), cx = 270, r = 236, rimR = 266, n = P.length, arc = (2 * Math.PI) / n;
    ctx.clearRect(0, 0, 540, 540);

    // 3D মেটালিক গোল্ড রিম
    const rimGrad = ctx.createLinearGradient(0, 0, 540, 540);
    rimGrad.addColorStop(0, "#fef08a"); rimGrad.addColorStop(0.35, "#d97706");
    rimGrad.addColorStop(0.7, "#78350f"); rimGrad.addColorStop(1, "#facc15");
    ctx.beginPath(); ctx.arc(cx, cx, rimR, 0, 2 * Math.PI); ctx.fillStyle = rimGrad; ctx.fill();

    // রিমের ভেতরের 3D শ্যাডো
    ctx.beginPath(); ctx.arc(cx, cx, r + 6, 0, 2 * Math.PI); ctx.fillStyle = "#090d16"; ctx.fill();

    // 3D স্লাইস (রেডিয়াল গ্রেডিয়েন্টসহ)
    for (let i = 0; i < n; i++) {
      const s = a + i * arc;
      const rg = ctx.createRadialGradient(cx, cx, 20, cx, cx, r);
      rg.addColorStop(0, P[i].c2); rg.addColorStop(0.55, P[i].c1); rg.addColorStop(1, P[i].c2);
      ctx.beginPath(); ctx.moveTo(cx, cx); ctx.arc(cx, cx, r, s, s + arc); ctx.closePath();
      ctx.fillStyle = rg; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = "#fef3c7"; ctx.stroke();

      ctx.save(); ctx.translate(cx, cx); ctx.rotate(s + arc / 2);
      ctx.textAlign = "right"; ctx.fillStyle = "#fff"; ctx.font = "bold 21px Arial";
      ctx.shadowColor = "rgba(0,0,0,0.75)"; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
      const t = (i === 0 && cfg.free_prize && cfg.free_prize !== "Free Earphone") ? cfg.free_prize : P[i].s;
      ctx.fillText(t.slice(0, 14), r - 18, 7); ctx.restore();
    }

    // গ্লাস 3D শাইন
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cx, r, 0, 2 * Math.PI); ctx.clip();
    const gl = ctx.createRadialGradient(cx - 80, cyOffset(cx), 10, cx - 50, cx - 60, r);
    gl.addColorStop(0, "rgba(255,255,255,0.26)"); gl.addColorStop(0.6, "rgba(255,255,255,0.05)"); gl.addColorStop(1, "rgba(0,0,0,0.25)");
    ctx.fillStyle = gl; ctx.fillRect(0, 0, 540, 540);
    ctx.restore();

    // ১৮টি ঝলমলে LED লাইট
    for (let k = 0; k < 18; k++) {
      const la = (k * 2 * Math.PI) / 18;
      const lx = cx + Math.cos(la) * 252, ly = cx + Math.sin(la) * 252;
      const on = (k + ledTick) % 2 === 0;
      ctx.save();
      ctx.beginPath(); ctx.arc(lx, ly, on ? 7 : 5, 0, 2 * Math.PI);
      ctx.fillStyle = on ? "#fef08a" : "#38bdf8";
      ctx.shadowColor = on ? "#facc15" : "#0088ff"; ctx.shadowBlur = on ? 12 : 6;
      ctx.fill(); ctx.restore();
    }

    // 3D মাঝের গোল্ডেন হাব (AG)
    const hub = ctx.createRadialGradient(cx - 12, cx - 12, 4, cx, cx, 42);
    hub.addColorStop(0, "#fef9c3"); hub.addColorStop(0.5, "#eab308"); hub.addColorStop(1, "#78350f");
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    ctx.beginPath(); ctx.arc(cx, cx, 40, 0, 2 * Math.PI); ctx.fillStyle = hub; ctx.fill();
    ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = "#fff"; ctx.stroke();
    ctx.fillStyle = "#111"; ctx.font = "bold 20px Arial"; ctx.textAlign = "center"; ctx.fillText("AG", cx, cx + 7);
  }
  function cyOffset(c) { return c - 85; }

  setInterval(() => { if (mod.classList.contains("open")) { ledTick++; draw(ang); } }, 550);

  function bdHr() {
    try { return parseInt(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", hour12: false }).format(new Date()), 10); }
    catch (e) { return new Date(Date.now() + 21600000).getUTCHours(); }
  }
  function fmtHr(h) { return h === 0 || h === 24 ? "রাত ১২টা" : (h === 12 ? "দুপুর ১২টা" : (h < 12 ? "সকাল " + h + "টা" : "রাত " + (h - 12) + "টা")); }

  function updBtn() {
    const m = cfg.mode || "trial";
    if (m === "public") { fBtn.style.display = "inline-flex"; fBtn.innerHTML = '<span class="spin-icon-rot">🎡</span><span>Spin &amp; Win</span>'; }
    else if (m === "trial" && ses) { fBtn.style.display = "inline-flex"; fBtn.innerHTML = '<span class="spin-icon-rot">🎡</span><span>Spin &amp; Win</span><span class="spin-trial-tag">TRIAL</span>'; }
    else fBtn.style.display = "none";
  }

  async function loadAll() {
    const h = { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY };
    try { const r = await fetch(SUPABASE_URL + "/rest/v1/spin_settings?select=*&id=eq.1", { headers: h }); if (r.ok) { const d = await r.json(); if (d && d[0]) cfg = d[0]; } } catch (e) {}
    updBtn(); draw(ang);
    try {
      const wr = await fetch(SUPABASE_URL + "/rest/v1/rpc/get_public_spin_winners", { method: "POST", headers: Object.assign({ "Content-Type": "application/json" }, h), body: "{}" });
      if (wr.ok) {
        const ws = await wr.json(); wTrk.innerHTML = "";
        if (Array.isArray(ws) && ws.length > 0) {
          ws.forEach((w) => {
            const c = document.createElement("span"); c.className = "win-chip";
            const im = document.createElement("img"); im.src = w.photo_url || "https://placehold.co/60x60?text=Win"; im.alt = w.winner_name;
            const tx = document.createElement("span"), b = document.createElement("b");
            b.textContent = w.winner_name + " (***" + (w.phone_last4 || "") + ")";
            tx.append(b, document.createTextNode(" জিতেছেন " + w.prize_name)); c.append(im, tx); wTrk.appendChild(c);
          });
          wBar.style.display = "block";
        } else wBar.style.display = "none";
      }
    } catch (e) {}
  }

  function shrink(file) {
    return new Promise((res) => {
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        let w = im.width, h = im.height, m = 450;
        if (w > h && w > m) { h = Math.round(h * m / w); w = m; } else if (h > m) { w = Math.round(w * m / h); h = m; }
        const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(im, 0, 0, w, h);
        URL.revokeObjectURL(u); c.toBlob((b) => res(b || file), "image/jpeg", 0.78);
      };
      im.onerror = () => { URL.revokeObjectURL(u); res(file); };
      im.src = u;
    });
  }

  function pickIdx() {
    let r = Math.random() * P.reduce((a, b) => a + b.w, 0);
    for (let i = 0; i < P.length; i++) { if (r < P[i].w) return i; r -= P[i].w; }
    return 4;
  }

  function showWin(name, phone, prize, code) {
    spWheelArea.style.display = "none"; spWinArea.style.display = "block";
    const waText = encodeURIComponent("আসসালামুআলাইকুম! আমি ADIB GADGET GALLERY-2 এর Spin & Win-এ জিতেছি!\n🎁 প্রাইজ: " + prize + "\n🔑 কোড: " + code + "\n👤 নাম: " + name + "\n📱 নম্বর: " + phone + "\n📸 ছবি ওয়েবসাইটে সাবমিট করেছি। কবে এসে প্রাইজ নিব:");
    spWinArea.innerHTML = `<div class="win-box"><div style="font-size:17px;font-weight:bold;">🎉 অভিনন্দন! আপনি জিতে গেছেন:</div><div class="win-prize" id="wPr"></div><div class="win-code" id="wCd"></div><div class="win-up-box"><label>📸 আপনার নিজের বা অন্য ১টি ছবি আপলোড করুন * (বাধ্যতামূলক):</label><img id="winPrevImg" class="win-prev-img" alt="Preview" /><input type="file" id="winPhotoInput" accept="image/*" /><button class="win-sub-btn" id="winSubBtn" type="button">📤 ছবি সাবমিট ও কনফার্ম করুন</button><div id="winUpMsg" style="font-size:12px;margin-top:6px;color:#fca5a5;font-weight:bold;">⚠️ ছবি সাবমিট না করলে WhatsApp-এ মেসেজ বা বিজয়ী লিস্টে নাম যাবে না।</div></div><a id="winWaBtn" class="win-wa-btn locked" target="_blank" rel="noopener noreferrer">🔒 আগে ছবি সাবমিট করুন, তারপর WhatsApp-এ মেসেজ দিন</a></div>`;
    g("wPr").textContent = prize; g("wCd").textContent = "কোড: " + code;

    const pi = g("winPhotoInput"), pv = g("winPrevImg"), sb = g("winSubBtn"), um = g("winUpMsg"), wb = g("winWaBtn");
    pi.addEventListener("change", () => { if (pi.files && pi.files[0]) { pv.src = URL.createObjectURL(pi.files[0]); pv.style.display = "block"; } });
    sb.addEventListener("click", async () => {
      if (!pi.files || !pi.files[0]) { um.style.color = "#fca5a5"; um.textContent = "❌ আগে ১টি ছবি সিলেক্ট করুন!"; return; }
      sb.disabled = true; sb.textContent = "⏳ আপলোড হচ্ছে..."; um.style.color = "#bae6fd"; um.textContent = "অপেক্ষা করুন, ছবি সেভ হচ্ছে...";
      try {
        const blob = await shrink(pi.files[0]);
        const fn = "win_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7) + ".jpg";
        const tok = (ses && ses.access_token) ? ses.access_token : SUPABASE_PUBLISHABLE_KEY;
        const ur = await fetch(SUPABASE_URL + "/storage/v1/object/winner-photos/" + fn, { method: "POST", headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + tok, "Content-Type": "image/jpeg" }, body: blob });
        if (!ur.ok) throw new Error("Upload failed");
        const pUrl = SUPABASE_URL + "/storage/v1/object/public/winner-photos/" + fn;
        const cr = await fetch(SUPABASE_URL + "/rest/v1/rpc/confirm_winner_photo", { method: "POST", headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ p_code: code, p_phone: phone, p_photo_url: pUrl }) });
        if (!cr.ok) throw new Error("Save failed");
        sb.textContent = "✅ ছবি কনফার্ম হয়েছে!"; um.style.color = "#4ade80"; um.textContent = "✅ ছবি ও নাম ওয়েবসাইটে প্রকাশ হয়েছে! এখন WhatsApp-এ মেসেজ দিন।";
        wb.classList.remove("locked"); wb.href = "https://wa.me/" + SHOP_WHATSAPP + "?text=" + waText; wb.textContent = "💬 WhatsApp-এ মেসেজ দিয়ে কবে আসবেন জানান";
        await loadAll();
        if (window._sp && window._sp.refreshAdm) window._sp.refreshAdm();
      } catch (e) { sb.disabled = false; sb.textContent = "📤 ছবি সাবমিট ও কনফার্ম করুন"; um.style.color = "#fca5a5"; um.textContent = "❌ আপলোড সমস্যা, আবার চেষ্টা করুন!"; }
    });
  }

  fBtn.addEventListener("click", () => { spName.value = ""; spPhone.value = ""; spMsg.textContent = ""; spWinArea.style.display = "none"; spWheelArea.style.display = "block"; draw(ang); mod.classList.add("open"); });
  spClose.addEventListener("click", () => { if (!busy) mod.classList.remove("open"); });
  mod.addEventListener("click", (e) => { if (e.target === mod && !busy) mod.classList.remove("open"); });

  spGoBtn.addEventListener("click", async () => {
    if (busy) return; spMsg.textContent = "";
    const isAdm = Boolean(ses);
    if (!isAdm) {
      const h = bdHr();
      if (h < cfg.start_hour || h >= cfg.end_hour) { spMsg.textContent = "⏰ স্পিন প্রতিদিন " + fmtHr(cfg.start_hour) + " থেকে " + fmtHr(cfg.end_hour) + " পর্যন্ত চলে!"; return; }
    }
    const name = spName.value.trim(), phone = spPhone.value.trim().replace(/\s+/g, "");
    if (!name || !/^01[0-9]{9}$/.test(phone)) { spMsg.textContent = "❌ সঠিক নাম ও ১১ ডিজিটের মোবাইল নম্বর দিন।"; return; }
    const loc = parseInt(localStorage.getItem("adib_sp_cnt") || "0", 10);
    if (!isAdm && loc >= 2) { spMsg.textContent = "❌ এই মোবাইল থেকে ২ বার সুযোগ শেষ!"; return; }

    spGoBtn.disabled = true;
    const tok = (ses && ses.access_token) ? ses.access_token : SUPABASE_PUBLISHABLE_KEY;
    const hdr = { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + tok, "Content-Type": "application/json" };
    if (!isAdm) {
      try {
        const chk = await fetch(SUPABASE_URL + "/rest/v1/rpc/check_phone_spins", { method: "POST", headers: hdr, body: JSON.stringify({ p_phone: phone }) });
        if (chk.ok) { const cnt = await chk.json(); if (typeof cnt === "number" && cnt >= 2) { spMsg.textContent = "❌ এই নম্বরে ২ বার স্পিন করা হয়ে গেছে!"; spGoBtn.disabled = false; return; } }
      } catch (e) {}
    }

    const wi = pickIdx();
    const prize = (wi === 0 && cfg.free_prize && cfg.free_prize !== "Free Earphone") ? cfg.free_prize : P[wi].l;
    const code = "ADIB-" + Math.floor(1000 + Math.random() * 9000);
    busy = true;
    const arc = (2 * Math.PI) / P.length, dMod = ((-0.5 * Math.PI - (wi + 0.5) * arc) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI), cMod = ((ang % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    let del = dMod - cMod; if (del <= 0) del += 2 * Math.PI;
    const tgt = ang + 12 * Math.PI + del + (Math.random() - 0.5) * arc * 0.4, sA = ang, sT = performance.now();

    function anim(now) {
      const t = Math.min((now - sT) / 4200, 1);
      ang = sA + (tgt - sA) * (1 - Math.pow(1 - t, 3));
      ledTick = Math.floor(t * 24);
      draw(ang);
      if (t < 1) { requestAnimationFrame(anim); return; }
      busy = false; spGoBtn.disabled = false;
      if (!isAdm) localStorage.setItem("adib_sp_cnt", String(loc + 1));
      fetch(SUPABASE_URL + "/rest/v1/rpc/submit_spin_result", { method: "POST", headers: hdr, body: JSON.stringify({ p_name: name, p_phone: phone, p_prize: prize, p_code: code, p_is_win: true }) })
        .then(() => showWin(name, phone, prize, code)).catch(() => showWin(name, phone, prize, code));
    }
    requestAnimationFrame(anim);
  });

  window._sp = {
    getCfg: () => cfg,
    setSes: (s) => { ses = s; updBtn(); },
    updBtn: updBtn,
    loadAll: loadAll,
    refreshAdm: null
  };
  loadAll();
})();
