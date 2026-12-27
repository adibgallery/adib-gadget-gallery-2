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
    .winner-bar{max-width:900px;margin:0 auto 10px;background:linear-gradient(90deg,#78350f,#b45309,#78350f);color:#fef3c7;border:1px solid #f59e0b;border-radius:6px;padding:7px 0;overflow:hidden;white-space:nowrap;font-size:13px;font-weight:bold;display:none}
    .winner-track{display:inline-block;padding-left:100%;animation:winSlide 20s linear infinite}
    @keyframes winSlide{0%{transform:translateX(0)}100%{transform:translateX(-100%)}}
    .spin-float-btn{position:fixed;right:12px;bottom:24px;z-index:950;background:linear-gradient(135deg,#0066cc,#00aaff);color:#fff;border:2px solid #fff;border-radius:30px;padding:9px 15px;font-size:14px;font-weight:bold;display:none;align-items:center;gap:7px;box-shadow:0 4px 16px rgba(0,136,255,0.45);cursor:pointer;animation:spinPulse 2s infinite}
    @keyframes spinPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
    .spin-icon-rot{display:inline-block;font-size:19px;animation:slowSpin 5s linear infinite}
    @keyframes slowSpin{to{transform:rotate(360deg)}}
    .spin-trial-tag{background:#f59e0b;color:#111;font-size:10px;padding:2px 5px;border-radius:8px;margin-left:2px}
    .spin-modal-bg{position:fixed;inset:0;background:rgba(0,0,0,0.82);z-index:10005;display:none;align-items:center;justify-content:center;padding:12px}
    .spin-modal-bg.open{display:flex}
    .spin-card{background:#0b1324;color:#fff;width:100%;max-width:420px;max-height:92vh;overflow-y:auto;border-radius:12px;border:2px solid #0088ff;padding:16px;text-align:center;position:relative;box-shadow:0 10px 30px rgba(0,0,0,0.5)}
    .spin-close{position:absolute;top:10px;right:10px;background:rgba(255,255,255,0.15);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:50%;width:32px;height:32px;font-size:16px;cursor:pointer}
    .spin-head{font-size:20px;font-weight:bold;color:#38bdf8;margin:0 0 2px}
    .spin-brand{font-size:13px;font-weight:bold;color:#fff;letter-spacing:0.5px}
    .spin-sub{font-size:11px;color:#fbbf24;margin:3px 0 10px;font-weight:bold}
    .spin-rule{background:rgba(255,255,255,0.08);border:1px solid rgba(56,189,248,0.35);border-radius:6px;padding:8px 10px;font-size:12px;line-height:1.45;color:#e0f2fe;margin-bottom:10px;text-align:left}
    .wheel-wrap{position:relative;width:270px;height:270px;margin:8px auto 12px}
    .wheel-pointer{position:absolute;top:-10px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:13px solid transparent;border-right:13px solid transparent;border-top:24px solid #facc15;z-index:5;filter:drop-shadow(0 2px 3px rgba(0,0,0,0.6))}
    #spinCanvas{width:270px;height:270px;border-radius:50%;border:4px solid #38bdf8;box-shadow:0 0 18px rgba(0,136,255,0.5)}
    .spin-inputs input{width:100%;padding:10px 12px;margin-bottom:8px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:15px}
    .spin-go-btn{width:100%;background:linear-gradient(90deg,#f59e0b,#eab308);color:#111;border:none;border-radius:8px;padding:12px;font-size:16px;font-weight:bold;cursor:pointer;margin-top:4px}
    .spin-go-btn:disabled{opacity:0.6;cursor:not-allowed}
    .spin-msg{font-size:13px;color:#fca5a5;margin-top:8px;font-weight:bold}
    .spin-foot{font-size:11px;color:#cbd5e1;margin-top:12px;line-height:1.5;border-top:1px solid rgba(255,255,255,0.12);padding-top:8px}
    .win-box{background:#0f172a;border:2px solid #22c55e;border-radius:10px;padding:14px;margin-top:10px;text-align:center}
    .win-prize{font-size:20px;font-weight:bold;color:#facc15;margin:6px 0}
    .win-code{display:inline-block;background:#1e293b;border:1px dashed #38bdf8;color:#38bdf8;padding:5px 12px;border-radius:6px;font-size:15px;font-weight:bold;margin:6px 0}
    .win-inst{font-size:13px;color:#e2e8f0;line-height:1.55;text-align:left;background:rgba(255,255,255,0.06);padding:10px;border-radius:6px;margin:8px 0}
    .win-wa-btn{display:block;width:100%;background:#16a34a;color:#fff;text-decoration:none;padding:12px;border-radius:8px;font-size:15px;font-weight:bold;margin-top:8px}
    .spin-admin-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid #eee;font-size:13px;text-align:left}
  `;
  document.head.appendChild(style);

  const winnerBar = document.createElement("div");
  winnerBar.className = "winner-bar";
  const winnerTrack = document.createElement("div");
  winnerTrack.className = "winner-track";
  winnerBar.appendChild(winnerTrack);
  const serviceBar = document.querySelector(".service-bar");
  if (serviceBar && serviceBar.parentNode) {
    serviceBar.parentNode.insertBefore(winnerBar, serviceBar.nextSibling);
  }

  const floatBtn = document.createElement("button");
  floatBtn.type = "button";
  floatBtn.className = "spin-float-btn";
  floatBtn.innerHTML = '<span class="spin-icon-rot">🎡</span><span>Spin &amp; Win</span>';
  document.body.appendChild(floatBtn);

  const modal = document.createElement("div");
  modal.className = "spin-modal-bg";
  modal.innerHTML = `
    <div class="spin-card">
      <button class="spin-close" id="spClose" type="button">✕</button>
      <div class="spin-head">🎡 SPIN &amp; WIN</div>
      <div class="spin-brand">ADIB GADGET GALLERY - 2</div>
      <div class="spin-sub">SPIN THE WHEEL • WIN AMAZING REWARDS!</div>
      <div class="spin-rule" id="spRuleText">
        📌 <strong>নিয়ম:</strong> একজন ব্যবহারকারী ১টি মোবাইল/নম্বর থেকে <strong>সর্বোচ্চ ২ বার</strong> সুযোগ পাবেন—এর বেশি পাবেন না!<br>
        🏆 জিতলে আপনার <strong>নিজের ছবি ও মোবাইল নম্বর</strong> WhatsApp-এ পাঠিয়ে কনফার্ম করে দোকান থেকে প্রাইজ নিতে হবে।
      </div>
      <div id="spWheelArea">
        <div class="wheel-wrap">
          <div class="wheel-pointer"></div>
          <canvas id="spinCanvas" width="540" height="540"></canvas>
        </div>
        <div class="spin-inputs" id="spInputs">
          <input type="text" id="spName" placeholder="আপনার নাম লিখুন *" />
          <input type="tel" id="spPhone" placeholder="মোবাইল নম্বর (যেমন: 017XXXXXXXX) *" />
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
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + arc);
      ctx.closePath();
      ctx.fillStyle = SPIN_PRIZES[i].color;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px Arial";
      const txt = (i === 0 && spinSettings.free_prize && spinSettings.free_prize !== "Free Earphone")
        ? spinSettings.free_prize : SPIN_PRIZES[i].short;
      ctx.fillText(txt.slice(0, 14), r - 22, 8);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, 2 * Math.PI);
    ctx.fillStyle = "#111";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#facc15";
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "center";
    ctx.fillText("AG", cx, cy + 6);
  }

  function getBDHour() {
    try {
      return parseInt(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", hour12: false }).format(new Date()), 10);
    } catch (e) {
      return new Date(Date.now() + 6 * 3600 * 1000).getUTCHours();
    }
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
      if (res.ok) {
        const rows = await res.json();
        if (rows && rows[0]) spinSettings = rows[0];
      }
    } catch (e) {}
    updateFloatBtn();
    drawWheel(wheelAngle);

    try {
      const wRes = await fetch(SUPABASE_URL + "/rest/v1/rpc/get_public_spin_winners", {
        method: "POST",
        headers: Object.assign({ "Content-Type": "application/json" }, headers),
        body: "{}"
      });
      if (wRes.ok) {
        const winners = await wRes.json();
        if (Array.isArray(winners) && winners.length > 0) {
          winnerTrack.textContent = "🏆 স্পিন বিজয়ীরা: " + winners.map((w) => "🎉 " + w.winner_name + " জিতেছেন " + w.prize_name).join("  •  ");
          winnerBar.style.display = "block";
        } else {
          winnerBar.style.display = "none";
        }
      }
    } catch (e) {}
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
      "🎁 প্রাইজ: " + prizeLabel + "\n" +
      "🔑 গোপন কোড: " + code + "\n" +
      "👤 নাম: " + name + "\n" +
      "📱 মোবাইল নম্বর: " + phone + "\n" +
      "📸 আমার ছবি ও দোকানে আসার তারিখ নিচে দিলাম:"
    );
    spWinArea.innerHTML = "";
    const box = document.createElement("div"); box.className = "win-box";
    const h = document.createElement("div"); h.style.fontSize = "17px"; h.style.fontWeight = "bold";
    h.textContent = "🎉 অভিনন্দন, " + name + "! আপনি জিতে গেছেন:";
    const pr = document.createElement("div"); pr.className = "win-prize"; pr.textContent = prizeLabel;
    const cd = document.createElement("div"); cd.className = "win-code"; cd.textContent = "কোড: " + code;
    const inst = document.createElement("div"); inst.className = "win-inst";
    inst.innerHTML = "দয়া করে আমাদের <strong>WhatsApp-এ যোগাযোগ করুন</strong> এবং আপনার <strong>নিজের ১টি ফটো (ছবি)</strong> সহ নাম ও নম্বর দিয়ে ফিলাপ করুন।<br><br>📅 পরে <strong>কবে দোকানে এসে প্রাইজটি কালেক্ট করবেন</strong> তা WhatsApp-এ জানিয়ে দিন। (দোকানে এসে আপনার ছবি ও মোবাইল নম্বর মিলিয়ে প্রাইজ সংগ্রহ করতে হবে।)";
    const waBtn = document.createElement("a"); waBtn.className = "win-wa-btn";
    waBtn.href = "https://wa.me/" + SHOP_WHATSAPP + "?text=" + waText;
    waBtn.target = "_blank"; waBtn.rel = "noopener noreferrer";
    waBtn.textContent = "💬 WhatsApp-এ ফটো ও তথ্য পাঠান";
    box.append(h, pr, cd, inst, waBtn);
    spWinArea.appendChild(box);
  }

  floatBtn.addEventListener("click", function () {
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

    const localUsed = parseInt(localStorage.getItem("adib_sp_cnt") || "0", 10);
    if (!isAdmin && localUsed >= 2) {
      spMsg.textContent = "❌ আপনি ইতিমধ্যে এই মোবাইল থেকে ২ বার সুযোগ ব্যবহার করে ফেলেছেন!";
      return;
    }

    spGoBtn.disabled = true;
    const headers = { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json" };

    if (!isAdmin) {
      try {
        const chk = await fetch(SUPABASE_URL + "/rest/v1/rpc/check_phone_spins", { method: "POST", headers, body: JSON.stringify({ p_phone: phone }) });
        if (chk.ok) {
          const cnt = await chk.json();
          if (typeof cnt === "number" && cnt >= 2) {
            spMsg.textContent = "❌ এই মোবাইল নম্বর থেকে ২ বার স্পিন করা হয়ে গেছে, আর সুযোগ নেই!";
            spGoBtn.disabled = false;
            return;
          }
        }
      } catch (e) {}
    }

    const winIdx = pickWeightedIndex();
    const prizeLabel = (winIdx === 0 && spinSettings.free_prize && spinSettings.free_prize !== "Free Earphone")
      ? spinSettings.free_prize : SPIN_PRIZES[winIdx].label;
    const code = "ADIB-" + Math.floor(1000 + Math.random() * 9000);

    isSpinning = true;
    const n = SPIN_PRIZES.length, arc = (2 * Math.PI) / n;
    const desiredMod = ((-0.5 * Math.PI - (winIdx + 0.5) * arc) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    const curMod = ((wheelAngle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    let delta = desiredMod - curMod;
    if (delta <= 0) delta += 2 * Math.PI;
    const targetAngle = wheelAngle + 6 * 2 * Math.PI + delta + (Math.random() - 0.5) * arc * 0.4;
    const startAngle = wheelAngle, startTime = performance.now(), duration = 4200;

    function anim(now) {
      const t = Math.min((now - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      wheelAngle = startAngle + (targetAngle - startAngle) * ease;
      drawWheel(wheelAngle);
      if (t < 1) { requestAnimationFrame(anim); return; }

      isSpinning = false;
      spGoBtn.disabled = false;
      if (!isAdmin) localStorage.setItem("adib_sp_cnt", String(localUsed + 1));

      fetch(SUPABASE_URL + "/rest/v1/rpc/submit_spin_result", {
        method: "POST",
        headers,
        body: JSON.stringify({ p_name: name, p_phone: phone, p_prize: prizeLabel, p_code: code, p_is_win: true })
      }).then(() => loadSpinSettingsAndWinners()).catch(() => {});

      showWinScreen(name, phone, prizeLabel, code);
    }
    requestAnimationFrame(anim);
  });

  function injectSpinAdminCard() {
    const adminPanel = document.getElementById("adminPanel");
    if (!adminPanel || document.getElementById("spinAdminCard")) return;
    const card = document.createElement("div");
    card.className = "admin-card";
    card.id = "spinAdminCard";
    card.innerHTML = `
      <h3>🎡 Spin &amp; Win কন্ট্রোল ও বিজয়ী তালিকা</h3>
      <div class="form-group">
        <label>স্পিন অবস্থা (Trial / Public):</label>
        <select id="admSpinMode">
          <option value="trial">Admin Trial Only (শুধু এডমিন টেস্ট করবে)</option>
          <option value="public">Open for Customers (কাস্টমারের জন্য উন্মুক্ত)</option>
          <option value="off">OFF (বন্ধ রাখুন)</option>
        </select>
      </div>
      <div class="btn-row" style="margin-bottom:10px;">
        <div style="flex:1;"><label style="font-size:12px;font-weight:bold;">শুরু (সকাল):</label><select id="admSpinStart" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:6px;"><option value="6">6 AM</option><option value="7">7 AM</option><option value="8">8 AM</option><option value="9">9 AM</option><option value="10">10 AM</option><option value="11">11 AM</option></select></div>
        <div style="flex:1;"><label style="font-size:12px;font-weight:bold;">শেষ (রাত):</label><select id="admSpinEnd" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:6px;"><option value="20">8 PM</option><option value="21">9 PM</option><option value="22">10 PM</option><option value="23">11 PM</option><option value="24">12 AM</option></select></div>
      </div>
      <div class="form-group">
        <label>১ নম্বর গিফটের নাম (MEGA GIFT বদলাতে চাইলে লিখুন):</label>
        <input type="text" id="admFreePrize" placeholder="🎁 MEGA GIFT" />
      </div>
      <div style="margin-bottom:10px;font-size:13px;font-weight:bold;">
        <label><input type="checkbox" id="admAutoPub" /> বিজয়ীর নাম অটোমেটিক ওয়েবসাইটের হেডলাইনে দেখাবে</label>
      </div>
      <button class="btn-primary" id="admSaveSpinBtn" type="button">💾 স্পিন সেটিংস সেভ করুন</button>
      <div class="admin-status" id="admSpinStatus"></div>
      <h4 style="margin:16px 0 8px;border-top:1px solid #eee;padding-top:10px;">🏆 স্পিন বিজয়ী তালিকা</h4>
      <div id="admWinnersList">লোড হচ্ছে...</div>
    `;
    adminPanel.appendChild(card);

    document.getElementById("admSaveSpinBtn").addEventListener("click", async function () {
      const client = typeof getSupabase === "function" ? getSupabase() : null;
      if (!client) return;
      const payload = {
        mode: document.getElementById("admSpinMode").value,
        start_hour: parseInt(document.getElementById("admSpinStart").value, 10),
        end_hour: parseInt(document.getElementById("admSpinEnd").value, 10),
        free_prize: document.getElementById("admFreePrize").value.trim() || "🎁 MEGA GIFT",
        auto_publish: document.getElementById("admAutoPub").checked
      };
      const st = document.getElementById("admSpinStatus");
      st.textContent = "সেভ হচ্ছে...";
      const { error } = await client.from("spin_settings").update(payload).eq("id", 1);
      if (error) { st.textContent = "❌ " + error.message; return; }
      st.textContent = "✅ স্পিন সেটিংস সেভ হয়েছে!";
      await loadSpinSettingsAndWinners();
    });
  }

  async function loadAdminSpinPanel(client) {
    injectSpinAdminCard();
    document.getElementById("admSpinMode").value = spinSettings.mode || "trial";
    document.getElementById("admSpinStart").value = String(spinSettings.start_hour ?? 9);
    document.getElementById("admSpinEnd").value = String(spinSettings.end_hour ?? 22);
    document.getElementById("admFreePrize").value = spinSettings.free_prize || "🎁 MEGA GIFT";
    document.getElementById("admAutoPub").checked = Boolean(spinSettings.auto_publish);

    const listEl = document.getElementById("admWinnersList");
    const { data, error } = await client.from("spin_winners").select("*").order("created_at", { ascending: false }).limit(40);
    if (error) { listEl.textContent = "লোড হয়নি: " + error.message; return; }
    if (!data || data.length === 0) { listEl.textContent = "এখনো কেউ স্পিন করেনি।"; return; }

    listEl.innerHTML = "";
    data.forEach(function (w) {
      const row = document.createElement("div"); row.className = "spin-admin-row";
      const info = document.createElement("div");
      info.innerHTML = "<strong>" + w.name.replace(/</g, "&lt;") + "</strong> (" + w.phone.replace(/</g, "&lt;") + ")<br>" +
        "<span style='color:#0369a1;font-weight:bold;'>" + w.prize.replace(/</g, "&lt;") + "</span> • কোড: <strong>" + w.code.replace(/</g, "&lt;") + "</strong>";
      const btns = document.createElement("div"); btns.className = "admin-item-btns";

      const pubBtn = document.createElement("button"); pubBtn.type = "button";
      pubBtn.className = "btn-small " + (w.show_on_site ? "btn-instock" : "btn-edit");
      pubBtn.textContent = w.show_on_site ? "👁️ হেডলাইনে আছে" : "📢 হেডলাইনে দিন";
      pubBtn.addEventListener("click", async function () {
        await client.from("spin_winners").update({ show_on_site: !w.show_on_site }).eq("id", w.id);
        await loadSpinSettingsAndWinners();
        await loadAdminSpinPanel(client);
      });

      const colBtn = document.createElement("button"); colBtn.type = "button";
      colBtn.className = "btn-small " + (w.collected ? "btn-instock" : "btn-sold");
      colBtn.textContent = w.collected ? "✓ প্রাইজ নিয়েছে" : "Collected?";
      colBtn.addEventListener("click", async function () {
        await client.from("spin_winners").update({ collected: !w.collected }).eq("id", w.id);
        await loadAdminSpinPanel(client);
      });

      const delBtn = document.createElement("button"); delBtn.type = "button";
      delBtn.className = "btn-small btn-del"; delBtn.textContent = "🗑️";
      delBtn.addEventListener("click", async function () {
        await client.from("spin_winners").delete().eq("id", w.id);
        await loadSpinSettingsAndWinners();
        await loadAdminSpinPanel(client);
      });

      btns.append(pubBtn, colBtn, delBtn);
      row.append(info, btns);
      listEl.appendChild(row);
    });
  }

  let spinBound = false;
  function tryBindSpin() {
    if (spinBound) return true;
    const client = typeof getSupabase === "function" ? getSupabase() : null;
    if (!client) return false;
    spinBound = true;
    client.auth.getSession().then(function (res) {
      spinSession = res && res.data ? res.data.session : null;
      updateFloatBtn();
      if (spinSession) loadAdminSpinPanel(client);
    }).catch(function () {});
    client.auth.onAuthStateChange(function (_ev, session) {
      spinSession = session || null;
      updateFloatBtn();
      if (spinSession) loadAdminSpinPanel(client);
    });
    return true;
  }

  loadSpinSettingsAndWinners();
  if (!tryBindSpin()) {
    let tries = 0;
    const t = setInterval(function () {
      tries++;
      if (tryBindSpin() || tries > 60) clearInterval(t);
    }, 250);
  }
})();
