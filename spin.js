(function () {
  const SPIN_PRIZES = [
    { label: "🎁 MEGA GIFT", short: "MEGA GIFT", color: "#dc2626", weight: 1 },
    { label: "💰 20% DISCOUNT", short: "20% OFF", color: "#0088ff", weight: 7 },
    { label: "🎉 BUY 1 GET 1 FREE", short: "BUY 1 GET 1", color: "#7c3aed", weight: 2 },
    { label: "⭐ LUCKY CUSTOMER", short: "LUCKY", color: "#059669", weight: 25 },
    { label: "🪙 50 TAKA OFF", short: "50 TK OFF", color: "#d97706", weight: 45 },
    { label: "🎁 SURPRISE GIFT", short: "SURPRISE", color: "#0284c7", weight: 20 }
  ];

  let spinSettings = { mode: "trial", start_hour: 9, end_hour: 22, free_prize: "🎁 MEGA GIFT", auto_publish: false };
  let spinSession = null;
  let isSpinning = false;
  let wheelAngle = 0;

  const style = document.createElement("style");
  style.textContent = `
    .winner-bar{max-width:900px;margin:0 auto 10px;background:linear-gradient(90deg,#1e1b4b,#312e81,#1e1b4b);color:#fef3c7;border:1px solid #f59e0b;border-radius:8px;padding:7px 8px;overflow:hidden;white-space:nowrap;display:none}
    .winner-head-lbl{font-size:11px;color:#fbbf24;font-weight:bold;margin-bottom:4px;text-align:left}
    .winner-track{display:inline-flex;align-items:center;gap:12px;padding-left:100%;animation:winSlide 22s linear infinite}
    .winner-bar:hover .winner-track{animation-play-state:paused}
    @keyframes winSlide{0%{transform:translateX(0)}100%{transform:translateX(-100%)}}
    .win-chip{display:inline-flex;align-items:center;gap:7px;background:rgba(255,255,255,0.12);border:1px solid rgba(250,204,21,0.45);border-radius:24px;padding:3px 10px 3px 4px;font-size:12px;color:#fff}
    .win-chip img{width:28px;height:28px;border-radius:50%;object-fit:cover;border:1.5px solid #facc15;background:#111}
    .win-chip b{color:#fde047}
    .spin-float-btn{position:fixed;right:12px;bottom:24px;z-index:950;background:linear-gradient(135deg,#0066cc,#00aaff);color:#fff;border:2px solid #fff;border-radius:30px;padding:9px 15px;font-size:14px;font-weight:bold;display:none;align-items:center;gap:7px;box-shadow:0 4px 16px rgba(0,136,255,0.45);cursor:pointer;animation:spinPulse 2s infinite}
    @keyframes spinPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
    .spin-icon-rot{display:inline-block;font-size:19px;animation:slowSpin 5s linear infinite}
    @keyframes slowSpin{to{transform:rotate(360deg)}}
    .spin-trial-tag{background:#f59e0b;color:#111;font-size:10px;padding:2px 5px;border-radius:8px;margin-left:2px}
    .spin-modal-bg{position:fixed;inset:0;background:rgba(0,0,0,0.84);z-index:10005;display:none;align-items:center;justify-content:center;padding:12px}
    .spin-modal-bg.open{display:flex}
    .spin-card{background:#0b1324;color:#fff;width:100%;max-width:420px;max-height:92vh;overflow-y:auto;border-radius:12px;border:2px solid #0088ff;padding:16px;text-align:center;position:relative;box-shadow:0 10px 30px rgba(0,0,0,0.5)}
    .spin-close{position:absolute;top:10px;right:10px;background:rgba(255,255,255,0.15);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:50%;width:32px;height:32px;font-size:16px;cursor:pointer}
    .spin-head{font-size:20px;font-weight:bold;color:#38bdf8;margin:0 0 2px}
    .spin-brand{font-size:13px;font-weight:bold;color:#fff;letter-spacing:0.5px}
    .spin-sub{font-size:11px;color:#fbbf24;margin:3px 0 10px;font-weight:bold}
    .spin-rule{background:rgba(255,255,255,0.08);border:1px solid rgba(56,189,248,0.35);border-radius:6px;padding:8px 10px;font-size:12px;line-height:1.45;color:#e0f2fe;margin-bottom:10px;text-align:left}
    .wheel-wrap{position:relative;width:260px;height:260px;margin:8px auto 12px}
    .wheel-pointer{position:absolute;top:-10px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:13px solid transparent;border-right:13px solid transparent;border-top:24px solid #facc15;z-index:5;filter:drop-shadow(0 2px 3px rgba(0,0,0,0.6))}
    #spinCanvas{width:260px;height:260px;border-radius:50%;border:4px solid #38bdf8;box-shadow:0 0 18px rgba(0,136,255,0.5)}
    .spin-inputs input{width:100%;padding:10px 12px;margin-bottom:8px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:15px}
    .spin-go-btn{width:100%;background:linear-gradient(90deg,#f59e0b,#eab308);color:#111;border:none;border-radius:8px;padding:12px;font-size:16px;font-weight:bold;cursor:pointer;margin-top:4px}
    .spin-go-btn:disabled{opacity:0.6;cursor:not-allowed}
    .spin-msg{font-size:13px;color:#fca5a5;margin-top:8px;font-weight:bold}
    .spin-foot{font-size:11px;color:#cbd5e1;margin-top:12px;line-height:1.5;border-top:1px solid rgba(255,255,255,0.12);padding-top:8px}
    .win-box{background:#0f172a;border:2px solid #22c55e;border-radius:10px;padding:14px;margin-top:8px;text-align:center}
    .win-prize{font-size:20px;font-weight:bold;color:#facc15;margin:5px 0}
    .win-code{display:inline-block;background:#1e293b;border:1px dashed #38bdf8;color:#38bdf8;padding:4px 12px;border-radius:6px;font-size:14px;font-weight:bold;margin:4px 0}
    .win-up-box{background:rgba(255,255,255,0.07);border:1px solid #38bdf8;border-radius:8px;padding:10px;margin:10px 0;text-align:left}
    .win-up-box label{display:block;font-size:12px;font-weight:bold;color:#bae6fd;margin-bottom:6px}
    .win-up-box input[type=file]{width:100%;color:#fff;font-size:13px;margin-bottom:8px}
    .win-prev-img{width:70px;height:70px;border-radius:50%;object-fit:cover;border:2px solid #facc15;display:none;margin:6px auto}
    .win-sub-btn{width:100%;background:#0088ff;color:#fff;border:none;border-radius:6px;padding:10px;font-size:14px;font-weight:bold;cursor:pointer}
    .win-sub-btn:disabled{opacity:0.6;cursor:not-allowed}
    .win-wa-btn{display:block;width:100%;background:#16a34a;color:#fff;text-decoration:none;padding:12px;border-radius:8px;font-size:15px;font-weight:bold;margin-top:8px}
    .win-wa-btn.locked{background:#475569;color:#cbd5e1;pointer-events:none;opacity:0.65}
    .spin-mode-row{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
    .spin-mode-btn{flex:1;min-width:90px;padding:9px 6px;border:1px solid #ccc;border-radius:6px;background:#f3f4f6;color:#222;font-size:12px;font-weight:bold;cursor:pointer}
    .spin-mode-btn.act-public{background:#16a34a;color:#fff;border-color:#16a34a}
    .spin-mode-btn.act-trial{background:#f59e0b;color:#111;border-color:#d97706}
    .spin-mode-btn.act-off{background:#dc2626;color:#fff;border-color:#dc2626}
    .spin-admin-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid #eee;font-size:13px;text-align:left}
  `;
  document.head.appendChild(style);

  const winnerBar = document.createElement("div");
  winnerBar.className = "winner-bar";
  const winnerLbl = document.createElement("div");
  winnerLbl.className = "winner-head-lbl";
  winnerLbl.textContent = "🏆 আজকের স্পিন বিজয়ী তালিকা (Spin Winners):";
  const winnerTrack = document.createElement("div");
  winnerTrack.className = "winner-track";
  winnerBar.append(winnerLbl, winnerTrack);
  const serviceBar = document.querySelector(".service-bar");
  if (serviceBar && serviceBar.parentNode) {
    serviceBar.parentNode.insertBefore(winnerBar, serviceBar.nextSibling);
  }

  const floatBtn = document.createElement("button");
  floatBtn.type = "button";
  floatBtn.className = "spin-float-btn";
  document.body.appendChild(floatBtn);

  const modal = document.createElement("div");
  modal.className = "spin-modal-bg";
  modal.innerHTML = `
    <div class="spin-card">
      <button class="spin-close" id="spClose" type="button">✕</button>
      <div class="spin-head">🎡 SPIN &amp; WIN</div>
      <div class="spin-brand">ADIB GADGET GALLERY - 2</div>
      <div class="spin-sub">SPIN THE WHEEL • WIN AMAZING REWARDS!</div>
      <div class="spin-rule">
        📌 <strong>নিয়ম:</strong> একজন ব্যবহারকারী ১টি মোবাইল/নম্বর থেকে <strong>সর্বোচ্চ ২ বার</strong> সুযোগ পাবেন—এর বেশি পাবেন না!<br>
        📸 জিতলে আপনার <strong>নিজের বা অন্য কোনো ১টি ছবি</strong> আপলোড করা বাধ্যতামূলক, নাহলে WhatsApp মেসেজ বা বিজয়ী লিস্টে নাম যাবে না।
      </div>
      <div id="spWheelArea">
        <div class="wheel-wrap">
          <div class="wheel-pointer"></div>
          <canvas id="spinCanvas" width="540" height="540"></canvas>
        </div>
        <div class="spin-inputs">
          <input type="text" id="spName" name="cust_spin_n" autocomplete="off" placeholder="আপনার নাম লিখুন *" />
          <input type="tel" id="spPhone" name="cust_spin_p" autocomplete="off" placeholder="মোবাইল নম্বর (যেমন: 017XXXXXXXX) *" />
        </div>
        <button class="spin-go-btn" id="spGoBtn" type="button">🎡 চাকা ঘোরান (Spin Now)</button>
        <div class="spin-msg" id="spMsg"></div>
      </div>
      <div id="spWinArea" style="display:none;"></div>
      <div class="spin-foot">EVERY SPIN IS A CHANCE TO WIN!<br>THANK YOU FOR SHOPPING WITH US ❤️</div>
    </div>
  `;
  document.body.appendChild(modal);

  const spClose = document.getElementById("spClose");
  const spCanvas = document.getElementById("spinCanvas");
  const spName = document.getElementById("spName");
  const spPhone = document.getElementById("spPhone");
  const spGoBtn = document.getElementById("spGoBtn");
  const spMsg = document.getElementById("spMsg");
  const spWheelArea = document.getElementById("spWheelArea");
  const spWinArea = document.getElementById("spWinArea");

  function drawWheel(angle) {
    const ctx = spCanvas.getContext("2d");
    const size = 540, cx = size / 2, cy = size / 2, r = 264;
    const n = SPIN_PRIZES.length, arc = (2 * Math.PI) / n;
    ctx.clearRect(0, 0, size, size);
    for (let i = 0; i < n; i++) {
      const start = angle + i * arc;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, start, start + arc); ctx.closePath();
      ctx.fillStyle = SPIN_PRIZES[i].color; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = "#ffffff"; ctx.stroke();
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(start + arc / 2);
      ctx.textAlign = "right"; ctx.fillStyle = "#ffffff"; ctx.font = "bold 22px Arial";
      const txt = (i === 0 && spinSettings.free_prize && spinSettings.free_prize !== "Free Earphone") ? spinSettings.free_prize : SPIN_PRIZES[i].short;
      ctx.fillText(txt.slice(0, 14), r - 22, 8); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 2 * Math.PI); ctx.fillStyle = "#111"; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = "#facc15"; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 18px Arial"; ctx.textAlign = "center"; ctx.fillText("AG", cx, cy + 6);
  }

  function getBDHour() {
    try { return parseInt(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", hour12: false }).format(new Date()), 10); }
    catch (e) { return new Date(Date.now() + 6 * 3600 * 1000).getUTCHours(); }
  }

  function formatHour(h) {
    if (h === 0 || h === 24) return "রাত ১২টা";
    if (h === 12) return "দুপুর ১২টা";
    return h < 12 ? "সকাল " + h + "টা" : "রাত " + (h - 12) + "টা";
  }

  function updateFloatBtn() {
    const mode = spinSettings.mode || "trial";
    if (mode === "public") {
      floatBtn.style.display = "inline-flex";
      floatBtn.innerHTML = '<span class="spin-icon-rot">🎡</span><span>Spin &amp; Win</span>';
    } else if (mode === "trial" && spinSession) {
      floatBtn.style.display = "inline-flex";
      floatBtn.innerHTML = '<span class="spin-icon-rot">🎡</span><span>Spin &amp; Win</span><span class="spin-trial-tag">TRIAL</span>';
    } else {
      floatBtn.style.display = "none";
    }
  }

  async function loadSpinSettingsAndWinners() {
    const headers = { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY };
    try {
      const res = await fetch(SUPABASE_URL + "/rest/v1/spin_settings?select=*&id=eq.1", { headers });
      if (res.ok) { const rows = await res.json(); if (rows && rows[0]) spinSettings = rows[0]; }
    } catch (e) {}
    updateFloatBtn();
    drawWheel(wheelAngle);

    try {
      const wRes = await fetch(SUPABASE_URL + "/rest/v1/rpc/get_public_spin_winners", {
        method: "POST", headers: Object.assign({ "Content-Type": "application/json" }, headers), body: "{}"
      });
      if (wRes.ok) {
        const winners = await wRes.json();
        winnerTrack.innerHTML = "";
        if (Array.isArray(winners) && winners.length > 0) {
          winners.forEach(function (w) {
            const chip = document.createElement("span");
            chip.className = "win-chip";
            const im = document.createElement("img");
            im.src = w.photo_url || "https://placehold.co/60x60?text=Win";
            im.alt = w.winner_name;
            const txt = document.createElement("span");
            const b = document.createElement("b");
            b.textContent = w.winner_name + " (***" + (w.phone_last4 || "") + ")";
            txt.append(b, document.createTextNode(" জিতেছেন " + w.prize_name));
            chip.append(im, txt);
            winnerTrack.appendChild(chip);
          });
          winnerBar.style.display = "block";
        } else {
          winnerBar.style.display = "none";
        }
      }
    } catch (e) {}
  }

  function compressSmallPhoto(file) {
    return new Promise(function (resolve) {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = function () {
        const max = 450;
        let w = im.width, h = im.height;
        if (w > h && w > max) { h = Math.round((h * max) / w); w = max; }
        else if (h > max) { w = Math.round((w * max) / h); h = max; }
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        c.getContext("2d").drawImage(im, 0, 0, w, h);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { resolve(b || file); }, "image/jpeg", 0.78);
      };
      im.onerror = function () { URL.revokeObjectURL(url); resolve(file); };
      im.src = url;
    });
  }

  function pickWeightedIndex() {
    const total = SPIN_PRIZES.reduce((s, p) => s + p.weight, 0);
    let r = Math.random() * total;
    for (let i = 0; i < SPIN_PRIZES.length; i++) {
      if (r < SPIN_PRIZES[i].weight) return i;
      r -= SPIN_PRIZES[i].weight;
    }
    return 4;
  }

  function showWinScreen(name, phone, prizeLabel, code) {
    spWheelArea.style.display = "none";
    spWinArea.style.display = "block";
    const waText = encodeURIComponent(
      "আসসালামুআলাইকুম! আমি ADIB GADGET GALLERY-2 এর Spin & Win-এ জিতেছি!\n" +
      "🎁 প্রাইজ: " + prizeLabel + "\n🔑 কোড: " + code + "\n👤 নাম: " + name + "\n📱 নম্বর: " + phone +
      "\n📸 ছবি ওয়েবসাইটে সাবমিট করেছি। কবে এসে প্রাইজ নিব:"
    );
    spWinArea.innerHTML = "";
    const box = document.createElement("div"); box.className = "win-box";
    box.innerHTML = `
      <div style="font-size:17px;font-weight:bold;">🎉 অভিনন্দন! আপনি জিতে গেছেন:</div>
      <div class="win-prize" id="wPr"></div>
      <div class="win-code" id="wCd"></div>
      <div class="win-up-box">
        <label>📸 আপনার নিজের বা অন্য ১টি ছবি আপলোড করুন * (বাধ্যতামূলক):</label>
        <img id="winPrevImg" class="win-prev-img" alt="Preview" />
        <input type="file" id="winPhotoInput" accept="image/*" />
        <button class="win-sub-btn" id="winSubBtn" type="button">📤 ছবি সাবমিট ও কনফার্ম করুন</button>
        <div id="winUpMsg" style="font-size:12px;margin-top:6px;color:#fca5a5;font-weight:bold;">⚠️ আগে ছবি সাবমিট না করলে WhatsApp-এ মেসেজ দিতে পারবেন না ও বিজয়ী লিস্টে নাম উঠবে না।</div>
      </div>
      <a id="winWaBtn" class="win-wa-btn locked" target="_blank" rel="noopener noreferrer">🔒 আগে ছবি সাবমিট করুন, তারপর WhatsApp-এ মেসেজ দিন</a>
    `;
    spWinArea.appendChild(box);
    document.getElementById("wPr").textContent = prizeLabel;
    document.getElementById("wCd").textContent = "কোড: " + code;

    const photoInput = document.getElementById("winPhotoInput");
    const prevImg = document.getElementById("winPrevImg");
    const subBtn = document.getElementById("winSubBtn");
    const upMsg = document.getElementById("winUpMsg");
    const waBtn = document.getElementById("winWaBtn");

    photoInput.addEventListener("change", function () {
      if (photoInput.files && photoInput.files[0]) {
        prevImg.src = URL.createObjectURL(photoInput.files[0]);
        prevImg.style.display = "block";
      }
    });

    subBtn.addEventListener("click", async function () {
      if (!photoInput.files || !photoInput.files[0]) {
        upMsg.style.color = "#fca5a5";
        upMsg.textContent = "❌ দয়া করে আগে ১টি ছবি সিলেক্ট করুন!";
        return;
      }
      subBtn.disabled = true;
      subBtn.textContent = "⏳ ছবি আপলোড হচ্ছে...";
      upMsg.style.color = "#bae6fd";
      upMsg.textContent = "অপেক্ষা করুন, আপনার ছবি সেভ হচ্ছে...";
      try {
        const blob = await compressSmallPhoto(photoInput.files[0]);
        const fileName = "win_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7) + ".jpg";
        const token = (spinSession && spinSession.access_token) ? spinSession.access_token : SUPABASE_PUBLISHABLE_KEY;
        const upRes = await fetch(SUPABASE_URL + "/storage/v1/object/winner-photos/" + fileName, {
          method: "POST",
          headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + token, "Content-Type": "image/jpeg" },
          body: blob
        });
        if (!upRes.ok) throw new Error("Upload failed");
        const photoUrl = SUPABASE_URL + "/storage/v1/object/public/winner-photos/" + fileName;

        const confRes = await fetch(SUPABASE_URL + "/rest/v1/rpc/confirm_winner_photo", {
          method: "POST",
          headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + token, "Content-Type": "application/json" },
          body: JSON.stringify({ p_code: code, p_phone: phone, p_photo_url: photoUrl })
        });
        if (!confRes.ok) throw new Error("Save failed");

        subBtn.textContent = "✅ ছবি কনফার্ম হয়েছে!";
        upMsg.style.color = "#4ade80";
        upMsg.textContent = "✅ আপনার ছবি ও নাম ওয়েবসাইটে প্রকাশ হয়েছে! এখন নিচের বাটনে চাপ দিয়ে WhatsApp-এ কবে আসবেন তা জানিয়ে দিন।";
        waBtn.classList.remove("locked");
        waBtn.href = "https://wa.me/" + SHOP_WHATSAPP + "?text=" + waText;
        waBtn.textContent = "💬 WhatsApp-এ মেসেজ দিয়ে কবে আসবেন জানান";
        await loadSpinSettingsAndWinners();
        if (spinSession && typeof getSupabase === "function" && getSupabase()) loadAdminSpinPanel(getSupabase());
      } catch (e) {
        subBtn.disabled = false;
        subBtn.textContent = "📤 ছবি সাবমিট ও কনফার্ম করুন";
        upMsg.style.color = "#fca5a5";
        upMsg.textContent = "❌ আপলোড সমস্যা হয়েছে, আবার চেষ্টা করুন!";
      }
    });
  }

  floatBtn.addEventListener("click", function () {
    spName.value = "";
    spPhone.value = "";
    spMsg.textContent = "";
    spWinArea.style.display = "none";
    spWheelArea.style.display = "block";
    drawWheel(wheelAngle);
    modal.classList.add("open");
  });

  spClose.addEventListener("click", function () { if (!isSpinning) modal.classList.remove("open"); });
  modal.addEventListener("click", function (e) { if (e.target === modal && !isSpinning) modal.classList.remove("open"); });

  spGoBtn.addEventListener("click", async function () {
    if (isSpinning) return;
    spMsg.textContent = "";
    const isAdmin = Boolean(spinSession);

    if (!isAdmin) {
      const hr = getBDHour();
      if (hr < spinSettings.start_hour || hr >= spinSettings.end_hour) {
        spMsg.textContent = "⏰ স্পিন অফারটি প্রতিদিন " + formatHour(spinSettings.start_hour) + " থেকে " + formatHour(spinSettings.end_hour) + " পর্যন্ত চালু থাকে!";
        return;
      }
    }

    const name = spName.value.trim();
    const phone = spPhone.value.trim().replace(/\s+/g, "");
    if (!name || !/^01[0-9]{9}$/.test(phone)) {
      spMsg.textContent = "❌ আপনার সঠিক নাম ও ১১ ডিজিটের মোবাইল নম্বর (01XXXXXXXXX) দিন।";
      return;
    }

    const localUsed = pa
