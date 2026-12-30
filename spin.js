(function () {
  const FB_URL = "https://www.facebook.com/share/1EkU7uFkUy/";
  const P = [
    { s: "MEGA GIFT", c1: "#f87171", c2: "#991b1b" },
    { s: "TRY AGAIN", c1: "#64748b", c2: "#1e293b" },
    { s: "20% OFF", c1: "#38bdf8", c2: "#1d4ed8" },
    { s: "50 TK OFF", c1: "#fbbf24", c2: "#b45309" },
    { s: "BUY 1 GET 1", c1: "#a78bfa", c2: "#5b21b6" },
    { s: "TRY AGAIN", c1: "#475569", c2: "#0f172a" },
    { s: "LUCKY", c1: "#34d399", c2: "#065f46" },
    { s: "SURPRISE", c1: "#22d3ee", c2: "#0e7490" }
  ];
  let cfg = { mode: "trial", start_hour: 9, end_hour: 22, free_prize: "🎁 MEGA GIFT (Premium ANC Airpod)", spin_round: 1 };
  let pubStat = { today_wins: 0, today_big: 0, round_wins: 0 };
  let ses = null, busy = false, ang = 0, ledTick = 0;

  const extraCss = document.createElement("style");
  extraCss.textContent = ".win-chip{font-size:13px;padding:4px 12px 4px 5px}.win-chip img{width:38px;height:38px;border-width:2px}";
  document.head.appendChild(extraCss);

  const wBar = document.createElement("div"); wBar.className = "winner-bar";
  const wLbl = document.createElement("div"); wLbl.className = "winner-head-lbl"; wLbl.id = "winHeadLbl";
  wLbl.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;";
  const wLblTxt = document.createElement("span"); wLblTxt.textContent = "🏆 আজকের স্পিন বিজয়ী তালিকা:";
  wLbl.appendChild(wLblTxt);
  const wTrk = document.createElement("div"); wTrk.className = "winner-track"; wBar.append(wLbl, wTrk);
  const srv = document.querySelector(".service-bar");
  if (srv && srv.parentNode) srv.parentNode.insertBefore(wBar, srv.nextSibling);

  const fBtn = document.createElement("button"); fBtn.type = "button"; fBtn.className = "spin-float-btn";
  document.body.appendChild(fBtn);

  const mod = document.createElement("div"); mod.className = "spin-modal-bg";
  mod.innerHTML = `<div class="spin-card" id="spinCardBox"><button class="spin-close" id="spClose" type="button">✕</button><div class="spin-head">🎡 SPIN &amp; WIN</div><div class="spin-brand">ADIB GADGET GALLERY - 2</div><div class="spin-sub">SPIN THE WHEEL • WIN AMAZING REWARDS!</div><div id="megaPrizeBanner" style="font-size:12px;font-weight:bold;color:#fde047;margin-bottom:8px;">🎁 Mega Prize: MEGA GIFT (Premium ANC Airpod)</div><div class="spin-rule">📌 <strong>নিয়ম:</strong> ১টি মোবাইল/নম্বর থেকে <strong>সর্বোচ্চ ২ বার</strong> সুযোগ পাবেন। যেকোনো ১ বার জিতলেই আর ঘোরানো যাবে না।<br>📸 জিতলে <strong>১টি ছবি আপলোড</strong> করলে WhatsApp ও বিজয়ী লিস্ট আনলক হবে।</div><div id="fbLockArea" class="fb-lock-box" style="display:none;"><div class="fb-lock-title">🔒 স্পিন আনলক করতে Facebook পেজ Follow করুন</div><div class="fb-lock-desc">নিচের বাটনে চাপ দিয়ে আমাদের Facebook পেজ <strong>Follow</strong> করে এখানে ফিরে আসুন—ফিরে আসলেই স্পিন আনলক হবে!</div><a id="fbFollowBtn" class="fb-follow-btn" href="${FB_URL}" target="_blank" rel="noopener noreferrer">👍 Facebook পেজ Follow করুন</a><button id="fbDoneBtn" type="button" style="display:none;width:100%;margin-top:8px;background:#16a34a;color:#fff;border:none;border-radius:8px;padding:10px;font-size:14px;font-weight:bold;cursor:pointer;">✅ Follow করেছি — স্পিন খুলুন</button><div id="fbWaitMsg" class="fb-wait-msg"></div><button id="fbAdmSkip" type="button" style="display:none;margin-top:8px;background:none;border:none;color:#94a3b8;text-decoration:underline;font-size:12px;cursor:pointer;">Admin Test: Skip Follow</button></div><div id="spWheelArea" style="display:none;"><div class="spin-badge-row" id="spRemBadge">🎯 সুযোগ বাকি: ২টির মধ্যে ২টি</div><div class="spin-mid-win" id="spMidWin" style="display:none;"></div><div class="wheel-stage"><div class="wheel-wrap"><div class="wheel-pointer"></div><canvas id="spinCanvas" width="540" height="540"></canvas></div><div class="wheel-stand"></div></div><div class="spin-inputs"><input type="text" id="spName" name="cust_spin_n" autocomplete="off" placeholder="আপনার নাম লিখুন *" /><input type="tel" id="spPhone" name="cust_spin_p" autocomplete="off" placeholder="মোবাইল নম্বর (017XXXXXXXX) *" /></div><button class="spin-go-btn" id="spGoBtn" type="button">🎡 চাকা ঘোরান (Spin Now)</button><div class="spin-msg" id="spMsg"></div></div><div id="spWinArea" style="display:none;"></div><div class="spin-foot" id="spinFootTxt">EVERY SPIN IS A CHANCE TO WIN!<br>THANK YOU FOR SHOPPING WITH US ❤️</div></div>`;
  document.body.appendChild(mod);

  const g = (id) => document.getElementById(id);
  const spClose = g("spClose"), spCanvas = g("spinCanvas"), spName = g("spName"), spPhone = g("spPhone"), spGoBtn = g("spGoBtn"), spMsg = g("spMsg");
  const fbLockArea = g("fbLockArea"), fbFollowBtn = g("fbFollowBtn"), fbDoneBtn = g("fbDoneBtn"), fbWaitMsg = g("fbWaitMsg"), fbAdmSkip = g("fbAdmSkip");
  const spWheelArea = g("spWheelArea"), spWinArea = g("spWinArea"), spRemBadge = g("spRemBadge"), spMidWin = g("spMidWin"), megaBanner = g("megaPrizeBanner");

  function updMegaBanner() {
    if (!megaBanner) return;
    if (pubStat.today_wins >= 10 || pubStat.round_wins >= 20) {
      megaBanner.style.color = "#fca5a5";
      megaBanner.textContent = "🔒 আজকের ১০টি প্রাইজই জিতে নেওয়া হয়েছে! কাল আবার চেষ্টা করুন।";
    } else if (pubStat.today_big >= 1) {
      megaBanner.style.color = "#fbbf24";
      megaBanner.textContent = "🔒 আজকের Mega Prize (ANC Airpod) ১ জন জিতে নিয়েছেন! বাকি অফার চালু আছে।";
    } else {
      megaBanner.style.color = "#fde047";
      megaBanner.textContent = "🎁 Mega Prize: MEGA GIFT (Premium ANC Airpod)";
    }
  }

  function draw(a) {
    const ctx = spCanvas.getContext("2d"), cx = 270, r = 236, n = P.length, arc = (2 * Math.PI) / n;
    ctx.clearRect(0, 0, 540, 540);
    const rgRim = ctx.createLinearGradient(0, 0, 540, 540);
    rgRim.addColorStop(0, "#fef08a"); rgRim.addColorStop(0.5, "#d97706"); rgRim.addColorStop(1, "#facc15");
    ctx.beginPath(); ctx.arc(cx, cx, 266, 0, 2 * Math.PI); ctx.fillStyle = rgRim; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cx, r + 6, 0, 2 * Math.PI); ctx.fillStyle = "#090d16"; ctx.fill();

    for (let i = 0; i < n; i++) {
      const megaLocked = (i === 0 && pubStat.today_big >= 1);
      const s = a + i * arc, rg = ctx.createRadialGradient(cx, cx, 20, cx, cx, r);
      rg.addColorStop(0, megaLocked ? "#1e293b" : P[i].c2);
      rg.addColorStop(0.55, megaLocked ? "#475569" : P[i].c1);
      rg.addColorStop(1, megaLocked ? "#0f172a" : P[i].c2);
      ctx.beginPath(); ctx.moveTo(cx, cx); ctx.arc(cx, cx, r, s, s + arc); ctx.closePath();
      ctx.fillStyle = rg; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = "#fef3c7"; ctx.stroke();
      ctx.save(); ctx.translate(cx, cx); ctx.rotate(s + arc / 2); ctx.textAlign = "right";
      ctx.shadowColor = "rgba(0,0,0,0.85)"; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2;
      if (i === 0) {
        if (megaLocked) {
          ctx.fillStyle = "#cbd5e1"; ctx.font = "bold 16px Arial";
          ctx.fillText("🔒 CLAIMED", r - 14, -4);
          ctx.fillStyle = "#fca5a5"; ctx.font = "bold 11px Arial";
          ctx.fillText("(আজকের মেগা শেষ)", r - 14, 12);
        } else {
          ctx.fillStyle = "#fff"; ctx.font = "bold 17px Arial";
          ctx.fillText("🎁 MEGA GIFT", r - 14, -4);
          ctx.fillStyle = "#fef08a"; ctx.font = "bold 11px Arial";
          ctx.fillText("(Premium ANC Airpod)", r - 14, 12);
        }
      } else {
        ctx.fillStyle = "#fff"; ctx.font = "bold 19px Arial";
        ctx.fillText(P[i].s, r - 16, 6);
      }
      ctx.restore();
    }
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cx, r, 0, 2 * Math.PI); ctx.clip();
    const gl = ctx.createRadialGradient(cx - 80, cx - 85, 10, cx - 50, cx - 60, r);
    gl.addColorStop(0, "rgba(255,255,255,0.24)"); gl.addColorStop(1, "rgba(0,0,0,0.22)");
    ctx.fillStyle = gl; ctx.fillRect(0, 0, 540, 540); ctx.restore();

    for (let k = 0; k < 18; k++) {
      const la = (k * 2 * Math.PI) / 18, lx = cx + Math.cos(la) * 252, ly = cx + Math.sin(la) * 252, on = (k + ledTick) % 2 === 0;
      ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, on ? 7 : 5, 0, 2 * Math.PI);
      ctx.fillStyle = on ? "#fef08a" : "#38bdf8"; ctx.shadowColor = on ? "#facc15" : "#0088ff"; ctx.shadowBlur = 10; ctx.fill(); ctx.restore();
    }
    const hub = ctx.createRadialGradient(cx - 10, cx - 10, 4, cx, cx, 40);
    hub.addColorStop(0, "#fef9c3"); hub.addColorStop(0.5, "#eab308"); hub.addColorStop(1, "#78350f");
    ctx.beginPath(); ctx.arc(cx, cx, 38, 0, 2 * Math.PI); ctx.fillStyle = hub; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "#fff"; ctx.stroke();
    ctx.fillStyle = "#111"; ctx.font = "bold 19px Arial"; ctx.textAlign = "center"; ctx.fillText("AG", cx, cx + 6);
  }
  setInterval(() => { if (mod.classList.contains("open")) { ledTick++; draw(ang); } }, 550);

  function bdHr() {
    try { return parseInt(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", hour12: false }).format(new Date()), 10); }
    catch (e) { return new Date(Date.now() + 21600000).getUTCHours(); }
  }
  function fmtHr(h) { return h === 0 || h === 24 ? "রাত ১২টা" : (h === 12 ? "দুপুর ১২টা" : (h < 12 ? "সকাল " + h + "টা" : "রাত " + (h - 12) + "টা")); }

  function updBtn() {
    const m = cfg.mode || "trial";
    if (m === "public") {
      fBtn.style.display = "inline-flex";
      fBtn.innerHTML = '<span class="spin-icon-rot">🎡</span><span>Spin &amp; Win</span>';
    } else if (ses) {
      fBtn.style.display = "inline-flex";
      const tag = m === "trial" ? '<span class="spin-trial-tag">TRIAL</span>' : '<span class="spin-trial-tag" style="background:#dc2626;color:#fff;">OFF</span>';
      fBtn.innerHTML = '<span class="spin-icon-rot">🎡</span><span>Spin &amp; Win</span>' + tag;
    } else {
      fBtn.style.display = "none";
    }
    if (window._sp && window._sp.onUi) window._sp.onUi();
  }

  async function loadAll() {
    const h = { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY };
    const hPost = Object.assign({ "Content-Type": "application/json" }, h);
    try { const r = await fetch(SUPABASE_URL + "/rest/v1/spin_settings?select=*&id=eq.1", { headers: h }); if (r.ok) { const d = await r.json(); if (d && d[0]) cfg = d[0]; } } catch (e) {}
    try { const sr = await fetch(SUPABASE_URL + "/rest/v1/rpc/get_spin_public_status", { method: "POST", headers: hPost, body: "{}" }); if (sr.ok) { const st = await sr.json(); if (st) pubStat = st; } } catch (e) {}
    updBtn(); updMegaBanner(); draw(ang);
    try {
      const wr = await fetch(SUPABASE_URL + "/rest/v1/rpc/get_public_spin_winners", { method: "POST", headers: hPost, body: "{}" });
      if (wr.ok) {
        const ws = await wr.json(); wTrk.innerHTML = "";
        if (Array.isArray(ws) && ws.length > 0) {
          ws.forEach((w) => {
            const c = document.createElement("span"); c.className = "win-chip";
            const im = document.createElement("img"); im.src = w.photo_url || "https://placehold.co/80x80?text=Win"; im.alt = w.winner_name;
            const tx = document.createElement("span"), b = document.createElement("b");
            b.textContent = w.winner_name + " (***" + (w.phone_last4 || "") + ")";
            tx.append(b, document.createTextNode(" • " + w.prize_name)); c.append(im, tx); wTrk.appendChild(c);
          });
          wBar.style.display = "block";
        } else wBar.style.display = "none";
      }
    } catch (e) {}
  }

  function shrink(file) {
    return new Promise((res) => {
      const rd = new FileReader();
      rd.onload = (ev) => {
        const im = new Image();
        im.onload = () => {
          let w = im.width, h = im.height, m = 450;
          if (w > h && w > m) { h = Math.round(h * m / w); w = m; } else if (h > m) { w = Math.round(w * m / h); h = m; }
          const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(im, 0, 0, w, h);
          c.toBlob((b) => {
            if (b) { res(b); return; }
            try {
              const d = c.toDataURL("image/jpeg", 0.78).split(",")[1], bin = atob(d), arr = new Uint8Array(bin.length);
              for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
              res(new Blob([arr], { type: "image/jpeg" }));
            } catch (e) { res(file); }
          }, "image/jpeg", 0.78);
        };
        im.onerror = () => res(file);
        im.src = ev.target.result;
      };
      rd.onerror = () => res(file);
      rd.readAsDataURL(file);
    });
  }

  function showWin(name, phone, prize, code, savedPhoto) {
    fbLockArea.style.display = "none"; spWheelArea.style.display = "none"; spWinArea.style.display = "block";
    const waText = encodeURIComponent("আসসালামুআলাইকুম! আমি ADIB GADGET GALLERY-2 এর Spin & Win-এ জিতেছি!\n🎁 প্রাইজ: " + prize + "\n🔑 কোড: " + code + "\n👤 নাম: " + name + "\n📱 নম্বর: " + phone + "\n📸 ছবি ওয়েবসাইটে সাবমিট করেছি। কবে এসে প্রাইজ নিব:");
    spWinArea.innerHTML = `<div class="win-box"><div style="font-size:17px;font-weight:bold;">🎉 অভিনন্দন! আপনি জিতে গেছেন:</div><div class="win-prize" id="wPr"></div><div class="win-code" id="wCd"></div><div class="win-up-box"><label>📸 আপনার নিজের বা অন্য ১টি ছবি আপলোড করুন * (বাধ্যতামূলক):</label><img id="winPrevImg" class="win-prev-img" alt="Preview" /><input type="file" id="winPhotoInput" accept="image/*" /><button class="win-sub-btn" id="winSubBtn" type="button">📤 ছবি সাবমিট ও কনফার্ম করুন</button><div id="winUpMsg" style="font-size:12px;margin-top:6px;color:#fca5a5;font-weight:bold;">⚠️ ছবি সাবমিট না করলে WhatsApp-এ মেসেজ বা বিজয়ী লিস্টে নাম যাবে না।</div></div><a id="winWaBtn" class="win-wa-btn locked" target="_blank" rel="noopener noreferrer">🔒 আগে ছবি সাবমিট করুন, তারপর WhatsApp-এ মেসেজ দিন</a></div>`;
    g("wPr").textContent = prize; g("wCd").textContent = "কোড: " + code;

    const pi = g("winPhotoInput"), pv = g("winPrevImg"), sb = g("winSubBtn"), um = g("winUpMsg"), wb = g("winWaBtn");
    if (savedPhoto) {
      pv.src = savedPhoto; pv.style.display = "block"; pi.style.display = "none"; sb.style.display = "none";
      um.style.color = "#4ade80"; um.textContent = "✅ ছবি ও নাম ওয়েবসাইটে প্রকাশ হয়েছে! এখন WhatsApp-এ মেসেজ দিন।";
      wb.classList.remove("locked"); wb.href = "https://wa.me/" + SHOP_WHATSAPP + "?text=" + waText; wb.textContent = "💬 WhatsApp-এ মেসেজ দিয়ে কবে আসবেন জানান";
      return;
    }

    pi.addEventListener("change", () => {
      if (pi.files && pi.files[0]) {
        const rd = new FileReader();
        rd.onload = (e) => { pv.src = e.target.result; pv.style.display = "block"; };
        rd.readAsDataURL(pi.files[0]);
      }
    });

    sb.addEventListener("click", async () => {
      if (!pi.files || !pi.files[0]) { um.style.color = "#fca5a5"; um.textContent = "❌ আগে ১টি ছবি সিলেক্ট করুন!"; return; }
      sb.disabled = true; sb.textContent = "⏳ আপলোড হচ্ছে..."; um.style.color = "#bae6fd"; um.textContent = "অপেক্ষা করুন, ছবি ছোট করে সেভ হচ্ছে...";
      try {
        const blob = await shrink(pi.files[0]);
        const fn = "win_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7) + ".jpg";
        const cType = (blob && blob.type) ? blob.type : "image/jpeg";
        const ur = await fetch(SUPABASE_URL + "/storage/v1/object/winner-photos/" + fn, {
          method: "POST", headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY, "Content-Type": cType, "x-upsert": "true" }, body: blob
        });
        if (!ur.ok) throw new Error("Storage " + ur.status);
        const pUrl = SUPABASE_URL + "/storage/v1/object/public/winner-photos/" + fn;
        const cr = await fetch(SUPABASE_URL + "/rest/v1/rpc/confirm_winner_photo", {
          method: "POST", headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json" },
          body: JSON.stringify({ p_code: code, p_phone: phone, p_photo_url: pUrl })
        });
        if (!cr.ok) throw new Error("DB " + cr.status);
        const rnd = cfg.spin_round || 1;
        try { localStorage.setItem("adib_sp_done_r" + rnd, JSON.stringify({ name, phone, prize, code, photo: pUrl })); } catch (e) {}
        sb.textContent = "✅ ছবি কনফার্ম হয়েছে!"; um.style.color = "#4ade80"; um.textContent = "✅ ছবি ও নাম ওয়েবসাইটে প্রকাশ হয়েছে! এখন WhatsApp-এ মেসেজ দিন।";
        wb.classList.remove("locked"); wb.href = "https://wa.me/" + SHOP_WHATSAPP + "?text=" + waText; wb.textContent = "💬 WhatsApp-এ মেসেজ দিয়ে কবে আসবেন জানান";
        await loadAll();
        if (window._sp && window._sp.refreshAdm) window._sp.refreshAdm();
      } catch (e) { sb.disabled = false; sb.textContent = "📤 ছবি সাবমিট ও কনফার্ম করুন"; um.style.color = "#fca5a5"; um.textContent = "❌ আপলোড ব্যর্থ (" + (e.message || "Error") + "), আবার চেষ্টা করুন!"; }
    });
  }

  function openWheelStage() {
    fbLockArea.style.display = "none"; spWinArea.style.display = "none"; spWheelArea.style.display = "block"; spMsg.textContent = "";
    const rnd = cfg.spin_round || 1;
    const doneRaw = localStorage.getItem("adib_sp_done_r" + rnd);
    if (doneRaw) { try { const d = JSON.parse(doneRaw); showWin(d.name, d.phone, d.prize, d.code, d.photo || ""); return; } catch (e) {} }

    const used = parseInt(localStorage.getItem("adib_sp_cnt_r" + rnd) || "0", 10);
    if (used >= 2) {
      spName.disabled = true; spPhone.disabled = true; spGoBtn.disabled = true;
      spRemBadge.textContent = "🎯 সুযোগ বাকি: ০টি (২/২ শেষ)"; spMidWin.style.display = "none";
      spGoBtn.textContent = "সুযোগ শেষ (0/2)"; spMsg.textContent = "❌ আপনার এই অফারের ২টি সুযোগই শেষ হয়েছে!";
      draw(ang); return;
    }

    const p1Raw = localStorage.getItem("adib_sp_p1_r" + rnd);
    if (used === 1 && p1Raw) {
      try {
        const p1 = JSON.parse(p1Raw);
        spName.value = p1.name; spPhone.value = p1.phone; spName.disabled = true; spPhone.disabled = true; spGoBtn.disabled = false;
        spRemBadge.textContent = "🎯 সুযোগ বাকি: ২টির মধ্যে ১টি"; spMidWin.style.display = "block";
        spMidWin.textContent = "😅 ১ম স্পিনে হয়নি (TRY AGAIN) — আপনার আরও ১টি শেষ সুযোগ আছে!";
        spGoBtn.textContent = "🎡 ২য় ও শেষ স্পিন ঘোরান (Spin 2/2)";
        draw(ang); return;
      } catch (e) {}
    }

    spName.value = ""; spPhone.value = ""; spName.disabled = false; spPhone.disabled = false; spGoBtn.disabled = false;
    spRemBadge.textContent = "🎯 সুযোগ বাকি: ২টির মধ্যে ২টি"; spMidWin.style.display = "none";
    spGoBtn.textContent = "🎡 ১ম স্পিন ঘোরান (Spin 1/2)"; draw(ang);
  }

  let fbClickAt = 0;
  function tryUnlockOnReturn() {
    if (!fbClickAt) return;
    if (Date.now() - fbClickAt < 4000) { fbWaitMsg.textContent = "⚠️ দয়া করে আগে Facebook পেজে গিয়ে Follow করুন, তারপর ৪ সেকেন্ড পর ফিরে আসুন!"; return; }
    fbClickAt = 0; localStorage.setItem("adib_fb_followed", "1"); fbWaitMsg.textContent = "✅ ধন্যবাদ! স্পিন আনলক হয়েছে..."; setTimeout(openWheelStage, 500);
  }
  fbFollowBtn.addEventListener("click", () => { fbClickAt = Date.now(); fbWaitMsg.textContent = "⏳ পেজে গিয়ে Follow করুন, তারপর এখানে ফিরে আসুন..."; setTimeout(() => { if (fbClickAt) fbDoneBtn.style.display = "block"; }, 4500); });
  fbDoneBtn.addEventListener("click", tryUnlockOnReturn);
  window.addEventListener("focus", () => { if (fbClickAt && Date.now() - fbClickAt >= 4000) tryUnlockOnReturn(); });
  document.addEventListener("visibilitychange", () => { if (fbClickAt && document.visibilityState === "visible") tryUnlockOnReturn(); });
  fbAdmSkip.addEventListener("click", () => { fbClickAt = 0; localStorage.setItem("adib_fb_followed", "1"); openWheelStage(); });

  fBtn.addEventListener("click", () => {
    loadAll();
    const rnd = cfg.spin_round || 1;
    if (localStorage.getItem("adib_sp_done_r" + rnd) || localStorage.getItem("adib_fb_followed") === "1") {
      openWheelStage();
    } else {
      fbClickAt = 0; fbDoneBtn.style.display = "none"; spWheelArea.style.display = "none"; spWinArea.style.display = "none";
      fbLockArea.style.display = "block"; fbWaitMsg.textContent = ""; fbAdmSkip.style.display = ses ? "inline-block" : "none";
    }
    if (window._sp && window._sp.onUi) window._sp.onUi();
    mod.classList.add("open");
  });

  spClose.addEventListener("click", () => { if (!busy) mod.classList.remove("open"); });
  mod.addEventListener("click", (e) => { if (e.target === mod && !busy) mod.classList.remove("open"); });

  spGoBtn.addEventListener("click", async () => {
    if (busy) return; spMsg.textContent = "";
    const isAdm = Boolean(ses), rnd = cfg.spin_round || 1;
    if (!isAdm) {
      const h = bdHr();
      if (h < cfg.start_hour || h >= cfg.end_hour) { spMsg.textContent = "⏰ স্পিন প্রতিদিন " + fmtHr(cfg.start_hour) + " থেকে " + fmtHr(cfg.end_hour) + " পর্যন্ত চলে!"; return; }
    }
    const name = spName.value.trim(), phone = spPhone.value.trim().replace(/\s+/g, "");
    if (!name || !/^01[0-9]{9}$/.test(phone)) { spMsg.textContent = "❌ সঠিক নাম ও ১১ ডিজিটের মোবাইল নম্বর দিন।"; return; }

    spGoBtn.disabled = true;
    const hdr = { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json" };
    let turn;
    try {
      const res = await fetch(SUPABASE_URL + "/rest/v1/rpc/play_spin_turn", { method: "POST", headers: hdr, body: JSON.stringify({ p_name: name, p_phone: phone }) });
      if (!res.ok) throw new Error("Server error");
      turn = await res.json();
    } catch (e) { spMsg.textContent = "❌ নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন!"; spGoBtn.disabled = false; return; }

    if (turn.status === "already_won") { spMsg.textContent = "❌ আপনি ইতিমধ্যে জিতে গেছেন! আর স্পিন দিতে পারবেন না।"; spGoBtn.disabled = false; return; }
    if (turn.status === "limit") { spMsg.textContent = "❌ এই নম্বরের ২টি সুযোগই শেষ! নতুন অফারে আবার পাবেন।"; spGoBtn.disabled = false; return; }

    const wi = turn.slice; busy = true;
    const arc = (2 * Math.PI) / P.length, dMod = ((-0.5 * Math.PI - (wi + 0.5) * arc) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI), cMod = ((ang % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    let del = dMod - cMod; if (del <= 0) del += 2 * Math.PI;
    const tgt = ang + 12 * Math.PI + del + (Math.random() - 0.5) * arc * 0.4, sA = ang, sT = performance.now();

    function anim(now) {
      const t = Math.min((now - sT) / 4200, 1);
      ang = sA + (tgt - sA) * (1 - Math.pow(1 - t, 3)); ledTick = Math.floor(t * 24); draw(ang);
      if (t < 1) { requestAnimationFrame(anim); return; }
      busy = false; localStorage.setItem("adib_sp_cnt_r" + rnd, String(turn.used));
      if (turn.is_win) {
        localStorage.removeItem("adib_sp_p1_r" + rnd);
        try { localStorage.setItem("adib_sp_done_r" + rnd, JSON.stringify({ name, phone, prize: turn.prize, code: turn.code, photo: "" })); } catch (e) {}
        loadAll();
        showWin(name, phone, turn.prize, turn.code, "");
      } else if (turn.used < 2) {
        spGoBtn.disabled = false; localStorage.setItem("adib_sp_p1_r" + rnd, JSON.stringify({ name, phone }));
        spName.disabled = true; spPhone.disabled = true; spRemBadge.textContent = "🎯 সুযোগ বাকি: ২টির মধ্যে ১টি"; spMidWin.style.display = "block";
        spMidWin.textContent = "😅 এবার হলো না (TRY AGAIN)! আপনার আরও ১টি শেষ সুযোগ আছে—আবার ঘোরান!"; spGoBtn.textContent = "🎡 ২য় ও শেষ স্পিন ঘোরান (Spin 2/2)";
      } else {
        spName.disabled = true; spPhone.disabled = true; spGoBtn.disabled = true; localStorage.removeItem("adib_sp_p1_r" + rnd);
        spRemBadge.textContent = "🎯 সুযোগ বাকি: ০টি (২/২ শেষ)"; spMidWin.style.display = "none";
        spGoBtn.textContent = "সুযোগ শেষ (0/2)"; spMsg.textContent = "😅 দুঃখিত! ২টি সুযোগেই জিততে পারেননি। পরের অফারে আবার চেষ্টা করবেন!";
      }
      if (window._sp && window._sp.refreshAdm) window._sp.refreshAdm();
    }
    requestAnimationFrame(anim);
  });

  window._sp = {
    getCfg: () => cfg, getSes: () => ses, setSes: (s) => { ses = s; updBtn(); },
    updBtn: updBtn, loadAll: loadAll, openWheel: openWheelStage, spPhone: spPhone, refreshAdm: null, onUi: null
  };
  loadAll();
})();
