(function () {
  const P = [
    { l: "🎁 MEGA GIFT", s: "MEGA GIFT", c: "#dc2626", w: 1 },
    { l: "💰 20% DISCOUNT", s: "20% OFF", c: "#0088ff", w: 7 },
    { l: "🎉 BUY 1 GET 1 FREE", s: "BUY 1 GET 1", c: "#7c3aed", w: 2 },
    { l: "⭐ LUCKY CUSTOMER", s: "LUCKY", c: "#059669", w: 25 },
    { l: "🪙 50 TAKA OFF", s: "50 TK OFF", c: "#d97706", w: 45 },
    { l: "🎁 SURPRISE GIFT", s: "SURPRISE", c: "#0284c7", w: 20 }
  ];
  let cfg = { mode: "trial", start_hour: 9, end_hour: 22, free_prize: "🎁 MEGA GIFT" };
  let ses = null, busy = false, ang = 0;

  const st = document.createElement("style");
  st.textContent = `.winner-bar{max-width:900px;margin:0 auto 10px;background:linear-gradient(90deg,#1e1b4b,#312e81,#1e1b4b);color:#fef3c7;border:1px solid #f59e0b;border-radius:8px;padding:7px 8px;overflow:hidden;white-space:nowrap;display:none}.winner-head-lbl{font-size:11px;color:#fbbf24;font-weight:bold;margin-bottom:4px;text-align:left}.winner-track{display:inline-flex;align-items:center;gap:12px;padding-left:100%;animation:winSlide 22s linear infinite}.winner-bar:hover .winner-track{animation-play-state:paused}@keyframes winSlide{0%{transform:translateX(0)}100%{transform:translateX(-100%)}}.win-chip{display:inline-flex;align-items:center;gap:7px;background:rgba(255,255,255,0.12);border:1px solid rgba(250,204,21,0.45);border-radius:24px;padding:3px 10px 3px 4px;font-size:12px;color:#fff}.win-chip img{width:28px;height:28px;border-radius:50%;object-fit:cover;border:1.5px solid #facc15;background:#111}.win-chip b{color:#fde047}.spin-float-btn{position:fixed;right:12px;bottom:24px;z-index:950;background:linear-gradient(135deg,#0066cc,#00aaff);color:#fff;border:2px solid #fff;border-radius:30px;padding:9px 15px;font-size:14px;font-weight:bold;display:none;align-items:center;gap:7px;box-shadow:0 4px 16px rgba(0,136,255,0.45);cursor:pointer;animation:spinPulse 2s infinite}@keyframes spinPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}.spin-icon-rot{display:inline-block;font-size:19px;animation:slowSpin 5s linear infinite}@keyframes slowSpin{to{transform:rotate(360deg)}}.spin-trial-tag{background:#f59e0b;color:#111;font-size:10px;padding:2px 5px;border-radius:8px;margin-left:2px}.spin-modal-bg{position:fixed;inset:0;background:rgba(0,0,0,0.84);z-index:10005;display:none;align-items:center;justify-content:center;padding:12px}.spin-modal-bg.open{display:flex}.spin-card{background:#0b1324;color:#fff;width:100%;max-width:420px;max-height:92vh;overflow-y:auto;border-radius:12px;border:2px solid #0088ff;padding:16px;text-align:center;position:relative}.spin-close{position:absolute;top:10px;right:10px;background:rgba(255,255,255,0.15);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:50%;width:32px;height:32px;font-size:16px;cursor:pointer}.spin-head{font-size:20px;font-weight:bold;color:#38bdf8}.spin-brand{font-size:13px;font-weight:bold;color:#fff}.spin-sub{font-size:11px;color:#fbbf24;margin:3px 0 10px;font-weight:bold}.spin-rule{background:rgba(255,255,255,0.08);border:1px solid rgba(56,189,248,0.35);border-radius:6px;padding:8px 10px;font-size:12px;line-height:1.45;color:#e0f2fe;margin-bottom:10px;text-align:left}.wheel-wrap{position:relative;width:260px;height:260px;margin:8px auto 12px}.wheel-pointer{position:absolute;top:-10px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:13px solid transparent;border-right:13px solid transparent;border-top:24px solid #facc15;z-index:5}#spinCanvas{width:260px;height:260px;border-radius:50%;border:4px solid #38bdf8}.spin-inputs input{width:100%;padding:10px 12px;margin-bottom:8px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:15px}.spin-go-btn{width:100%;background:linear-gradient(90deg,#f59e0b,#eab308);color:#111;border:none;border-radius:8px;padding:12px;font-size:16px;font-weight:bold;cursor:pointer}.spin-go-btn:disabled{opacity:0.6}.spin-msg{font-size:13px;color:#fca5a5;margin-top:8px;font-weight:bold}.spin-foot{font-size:11px;color:#cbd5e1;margin-top:12px;border-top:1px solid rgba(255,255,255,0.12);padding-top:8px}.win-box{background:#0f172a;border:2px solid #22c55e;border-radius:10px;padding:14px;margin-top:8px}.win-prize{font-size:20px;font-weight:bold;color:#facc15;margin:5px 0}.win-code{display:inline-block;background:#1e293b;border:1px dashed #38bdf8;color:#38bdf8;padding:4px 12px;border-radius:6px;font-size:14px;font-weight:bold}.win-up-box{background:rgba(255,255,255,0.07);border:1px solid #38bdf8;border-radius:8px;padding:10px;margin:10px 0;text-align:left}.win-up-box label{display:block;font-size:12px;font-weight:bold;color:#bae6fd;margin-bottom:6px}.win-up-box input{width:100%;color:#fff;font-size:13px;margin-bottom:8px}.win-prev-img{width:70px;height:70px;border-radius:50%;object-fit:cover;border:2px solid #facc15;display:none;margin:6px auto}.win-sub-btn{width:100%;background:#0088ff;color:#fff;border:none;border-radius:6px;padding:10px;font-size:14px;font-weight:bold;cursor:pointer}.win-wa-btn{display:block;width:100%;background:#16a34a;color:#fff;text-decoration:none;padding:12px;border-radius:8px;font-size:15px;font-weight:bold;margin-top:8px}.win-wa-btn.locked{background:#475569;color:#cbd5e1;pointer-events:none;opacity:0.65}.spin-mode-row{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.spin-mode-btn{flex:1;min-width:85px;padding:9px 6px;border:1px solid #ccc;border-radius:6px;background:#f3f4f6;color:#222;font-size:12px;font-weight:bold;cursor:pointer}.spin-mode-btn.act-public{background:#16a34a;color:#fff}.spin-mode-btn.act-trial{background:#f59e0b;color:#111}.spin-mode-btn.act-off{background:#dc2626;color:#fff}.spin-admin-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid #eee;font-size:13px;text-align:left}`;
  document.head.appendChild(st);

  const wBar = document.createElement("div"); wBar.className = "winner-bar";
  const wLbl = document.createElement("div"); wLbl.className = "winner-head-lbl"; wLbl.textContent = "🏆 আজকের স্পিন বিজয়ী তালিকা (Spin Winners):";
  const wTrk = document.createElement("div"); wTrk.className = "winner-track"; wBar.append(wLbl, wTrk);
  const srv = document.querySelector(".service-bar");
  if (srv && srv.parentNode) srv.parentNode.insertBefore(wBar, srv.nextSibling);

  const fBtn = document.createElement("button"); fBtn.type = "button"; fBtn.className = "spin-float-btn";
  document.body.appendChild(fBtn);

  const mod = document.createElement("div"); mod.className = "spin-modal-bg";
  mod.innerHTML = `<div class="spin-card"><button class="spin-close" id="spClose" type="button">✕</button><div class="spin-head">🎡 SPIN &amp; WIN</div><div class="spin-brand">ADIB GADGET GALLERY - 2</div><div class="spin-sub">SPIN THE WHEEL • WIN AMAZING REWARDS!</div><div class="spin-rule">📌 <strong>নিয়ম:</strong> ১টি মোবাইল/নম্বর থেকে <strong>সর্বোচ্চ ২ বার</strong> সুযোগ পাবেন—এর বেশি না!<br>📸 জিতলে আপনার <strong>নিজের বা অন্য ১টি ছবি</strong> আপলোড বাধ্যতামূলক, নাহলে WhatsApp মেসেজ বা বিজয়ী লিস্টে নাম যাবে না।</div><div id="spWheelArea"><div class="wheel-wrap"><div class="wheel-pointer"></div><canvas id="spinCanvas" width="540" height="540"></canvas></div><div class="spin-inputs"><input type="text" id="spName" name="cust_spin_n" autocomplete="off" placeholder="আপনার নাম লিখুন *" /><input type="tel" id="spPhone" name="cust_spin_p" autocomplete="off" placeholder="মোবাইল নম্বর (017XXXXXXXX) *" /></div><button class="spin-go-btn" id="spGoBtn" type="button">🎡 চাকা ঘোরান (Spin Now)</button><div class="spin-msg" id="spMsg"></div></div><div id="spWinArea" style="display:none;"></div><div class="spin-foot">EVERY SPIN IS A CHANCE TO WIN!<br>THANK YOU FOR SHOPPING WITH US ❤️</div></div>`;
  document.body.appendChild(mod);

  const g = (id) => document.getElementById(id);
  const spClose = g("spClose"), spCanvas = g("spinCanvas"), spName = g("spName"), spPhone = g("spPhone"), spGoBtn = g("spGoBtn"), spMsg = g("spMsg"), spWheelArea = g("spWheelArea"), spWinArea = g("spWinArea");

  function draw(a) {
    const ctx = spCanvas.getContext("2d"), sz = 540, cx = 270, r = 264, n = P.length, arc = (2 * Math.PI) / n;
    ctx.clearRect(0, 0, sz, sz);
    for (let i = 0; i < n; i++) {
      const s = a + i * arc;
      ctx.beginPath(); ctx.moveTo(cx, cx); ctx.arc(cx, cx, r, s, s + arc); ctx.closePath();
      ctx.fillStyle = P[i].c; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#fff"; ctx.stroke();
      ctx.save(); ctx.translate(cx, cx); ctx.rotate(s + arc / 2); ctx.textAlign = "right"; ctx.fillStyle = "#fff"; ctx.font = "bold 22px Arial";
      const t = (i === 0 && cfg.free_prize && cfg.free_prize !== "Free Earphone") ? cfg.free_prize : P[i].s;
      ctx.fillText(t.slice(0, 14), r - 22, 8); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(cx, cx, 34, 0, 2 * Math.PI); ctx.fillStyle = "#111"; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = "#facc15"; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 18px Arial"; ctx.textAlign = "center"; ctx.fillText("AG", cx, cx + 6);
  }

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
        if (ses && typeof getSupabase === "function" && getSupabase()) loadAdm(getSupabase());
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
      ang = sA + (tgt - sA) * (1 - Math.pow(1 - t, 3)); draw(ang);
      if (t < 1) { requestAnimationFrame(anim); return; }
      busy = false; spGoBtn.disabled = false;
      if (!isAdm) localStorage.setItem("adib_sp_cnt", String(loc + 1));
      fetch(SUPABASE_URL + "/rest/v1/rpc/submit_spin_result", { method: "POST", headers: hdr, body: JSON.stringify({ p_name: name, p_phone: phone, p_prize: prize, p_code: code, p_is_win: true }) })
        .then(() => showWin(name, phone, prize, code)).catch(() => showWin(name, phone, prize, code));
    }
    requestAnimationFrame(anim);
  });

  function setModeBtns(m) {
    const bp = g("btnSpinPub"), bt = g("btnSpinTri"), bo = g("btnSpinOff");
    if (!bp) return;
    bp.className = "spin-mode-btn" + (m === "public" ? " act-public" : "");
    bt.className = "spin-mode-btn" + (m === "trial" ? " act-trial" : "");
    bo.className = "spin-mode-btn" + (m === "off" ? " act-off" : "");
  }

  function injectAdm() {
    const ap = g("adminPanel"); if (!ap || g("spinAdminCard")) return;
    const c = document.createElement("div"); c.className = "admin-card"; c.id = "spinAdminCard";
    c.innerHTML = `<h3>🎡 Spin &amp; Win কন্ট্রোল ও বিজয়ী তালিকা</h3><div style="font-size:12px;font-weight:bold;margin-bottom:6px;">১ ক্লিকে স্পিন চালু বা বন্ধ করুন (শুধু এডমিন কন্ট্রোল):</div><div class="spin-mode-row"><button type="button" class="spin-mode-btn" id="btnSpinTri">🧪 ট্রায়াল (Admin)</button><button type="button" class="spin-mode-btn" id="btnSpinPub">🟢 চালু (সবার জন্য)</button><button type="button" class="spin-mode-btn" id="btnSpinOff">🔴 বন্ধ (OFF)</button></div><div class="btn-row" style="margin-bottom:10px;"><div style="flex:1;"><label style="font-size:12px;font-weight:bold;">শুরু (সকাল):</label><select id="admSpinStart" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:6px;"><option value="6">6 AM</option><option value="7">7 AM</option><option value="8">8 AM</option><option value="9">9 AM</option><option value="10">10 AM</option><option value="11">11 AM</option></select></div><div style="flex:1;"><label style="font-size:12px;font-weight:bold;">শেষ (রাত):</label><select id="admSpinEnd" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:6px;"><option value="20">8 PM</option><option value="21">9 PM</option><option value="22">10 PM</option><option value="23">11 PM</option><option value="24">12 AM</option></select></div></div><div class="form-group"><label>১ নম্বর গিফটের নাম:</label><input type="text" id="admFreePrize" placeholder="🎁 MEGA GIFT" /></div><button class="btn-primary" id="admSaveSpinBtn" type="button">💾 সময় ও গিফটের নাম সেভ করুন</button><div class="admin-status" id="admSpinStatus"></div><h4 style="margin:16px 0 8px;border-top:1px solid #eee;padding-top:10px;">🏆 স্পিন বিজয়ী তালিকা</h4><div id="admWinnersList">লোড হচ্ছে...</div>`;
    ap.appendChild(c);

    async function qMode(m) {
      const cl = typeof getSupabase === "function" ? getSupabase() : null; if (!cl) return;
      const stEl = g("admSpinStatus"); stEl.textContent = "আপডেট হচ্ছে...";
      const { error } = await cl.from("spin_settings").update({ mode: m }).eq("id", 1);
      if (error) { stEl.textContent = "❌ " + error.message; return; }
      cfg.mode = m; setModeBtns(m); updBtn();
      stEl.textContent = m === "public" ? "✅ স্পিন সবার জন্য চালু হয়েছে!" : (m === "trial" ? "✅ এখন ট্রায়াল মোডে আছে।" : "🔴 স্পিন বন্ধ করা হয়েছে।");
    }
    g("btnSpinTri").addEventListener("click", () => qMode("trial"));
    g("btnSpinPub").addEventListener("click", () => qMode("public"));
    g("btnSpinOff").addEventListener("click", () => qMode("off"));
    g("admSaveSpinBtn").addEventListener("click", async () => {
      const cl = typeof getSupabase === "function" ? getSupabase() : null; if (!cl) return;
      const stEl = g("admSpinStatus"); stEl.textContent = "সেভ হচ্ছে...";
      const { error } = await cl.from("spin_settings").update({ start_hour: parseInt(g("admSpinStart").value, 10), end_hour: parseInt(g("admSpinEnd").value, 10), free_prize: g("admFreePrize").value.trim() || "🎁 MEGA GIFT" }).eq("id", 1);
      if (error) { stEl.textContent = "❌ " + error.message; return; }
      stEl.textContent = "✅ সেভ হয়েছে!"; await loadAll();
    });
  }

  async function loadAdm(cl) {
    injectAdm(); setModeBtns(cfg.mode || "trial");
    g("admSpinStart").value = String(cfg.start_hour ?? 9); g("admSpinEnd").value = String(cfg.end_hour ?? 22); g("admFreePrize").value = cfg.free_prize || "🎁 MEGA GIFT";
    const el = g("admWinnersList");
    const { data, error } = await cl.from("spin_winners").select("*").order("created_at", { ascending: false }).limit(40);
    if (error) { el.textContent = "লোড হয়নি: " + error.message; return; }
    if (!data || data.length === 0) { el.textContent = "এখনো কেউ স্পিন করেনি।"; return; }
    el.innerHTML = "";
    data.forEach((w) => {
      const row = document.createElement("div"); row.className = "spin-admin-row";
      const lf = document.createElement("div"); lf.style.cssText = "display:flex;align-items:center;gap:8px;";
      const th = document.createElement("img"); th.src = w.photo_url || "https://placehold.co/50x50?text=No+Pic"; th.style.cssText = "width:42px;height:42px;border-radius:50%;object-fit:cover;";
      const inf = document.createElement("div");
      inf.innerHTML = "<strong>" + w.name.replace(/</g, "&lt;") + "</strong> (" + w.phone.replace(/</g, "&lt;") + ")<br><span style='color:#0369a1;font-weight:bold;'>" + w.prize.replace(/</g, "&lt;") + "</span> • কোড: <strong>" + w.code.replace(/</g, "&lt;") + "</strong>" + (w.photo_url ? "" : " <span style='color:#dc2626;'>(ছবি দেয়নি)</span>");
      lf.append(th, inf);
      const bs = document.createElement("div"); bs.className = "admin-item-btns";
      const pb = document.createElement("button"); pb.type = "button"; pb.className = "btn-small " + (w.show_on_site ? "btn-instock" : "btn-edit"); pb.textContent = w.show_on_site ? "👁️ হেডলাইনে আছে" : "📢 হেডলাইনে দিন";
      pb.addEventListener("click", async () => { await cl.from("spin_winners").update({ show_on_site: !w.show_on_site }).eq("id", w.id); await loadAll(); await loadAdm(cl); });
      const cb = document.createElement("button"); cb.type = "button"; cb.className = "btn-small " + (w.collected ? "btn-instock" : "btn-sold"); cb.textContent = w.collected ? "✓ প্রাইজ নিয়েছে" : "Collected?";
      cb.addEventListener("click", async () => { await cl.from("spin_winners").update({ collected: !w.collected }).eq("id", w.id); await loadAdm(cl); });
      const db = document.createElement("button"); db.type = "button"; db.className = "btn-small btn-del"; db.textContent = "🗑️";
      db.addEventListener("click", async () => {
        if (w.photo_url && w.photo_url.includes("/winner-photos/")) { const p = w.photo_url.split("/winner-photos/")[1]; if (p) await cl.storage.from("winner-photos").remove([p]); }
        await cl.from("spin_winners").delete().eq("id", w.id); await loadAll(); await loadAdm(cl);
      });
      bs.append(pb, cb, db); row.append(lf, bs); el.appendChild(row);
    });
  }

  let bound = false;
  function tryBind() {
    if (bound) return true;
    const cl = typeof getSupabase === "function" ? getSupabase() : null;
    if (!cl) return false;
    bound = true;
    cl.auth.getSession().then((r) => { ses = r && r.data ? r.data.session : null; updBtn(); if (ses) loadAdm(cl); }).catch(() => {});
    cl.auth.onAuthStateChange((_e, s) => { ses = s || null; updBtn(); if (ses) loadAdm(cl); });
    return true;
  }

  loadAll();
  if (!tryBind()) {
    let tr = 0;
    const iv = setInterval(() => { tr++; if (tryBind() || tr > 60) clearInterval(iv); }, 250);
  }
})();
