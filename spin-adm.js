(function () {
  const g = (id) => document.getElementById(id);

  async function refreshAdmStats() {
    const cl = typeof getSupabase === "function" ? getSupabase() : null;
    if (!cl || !window._sp || !window._sp.getSes()) return;
    const { data, error } = await cl.rpc("get_spin_admin_stats");
    if (error || !data) return;
    const txt = "📊 আজ স্পিন: " + data.today_spins + " জন • আজ উইন: " + data.today_wins + "/10 (মেগা: " + data.today_big + "/1) • মোট: " + data.round_wins + "/20";
    if (g("spAdmStats")) g("spAdmStats").textContent = txt;
    if (g("admCardStats")) g("admCardStats").textContent = txt;
  }

  function injectSpinPopControls() {
    const card = g("spinCardBox"), clBtn = g("spClose"), foot = g("spinFootTxt");
    if (card && !g("spAdmQuickBar")) {
      const qb = document.createElement("div");
      qb.id = "spAdmQuickBar";
      qb.style.cssText = "display:none;background:#1e293b;border:1px solid #38bdf8;border-radius:8px;padding:8px;margin:0 0 10px;text-align:center;";
      qb.innerHTML = `<div style="font-size:11px;color:#bae6fd;font-weight:bold;margin-bottom:5px;">🔐 Admin Spin Control (শুধু এডমিনের জন্য)</div><div class="spin-mode-row" style="margin-bottom:0;"><button type="button" class="spin-mode-btn" id="qSpTri">🧪 ট্রায়াল</button><button type="button" class="spin-mode-btn" id="qSpPub">🟢 চালু (ON)</button><button type="button" class="spin-mode-btn" id="qSpOff">🔴 বন্ধ (OFF)</button></div><div id="spAdmStats" style="font-size:11px;color:#fde047;margin-top:6px;font-weight:bold;">হিসাব লোড হচ্ছে...</div>`;
      card.insertBefore(qb, clBtn.nextSibling);

      const rb = document.createElement("button");
      rb.id = "admTestResetBtn"; rb.type = "button";
      rb.style.cssText = "display:none;margin-top:10px;background:#334155;color:#fde047;border:1px solid #facc15;border-radius:6px;padding:6px 12px;font-size:12px;font-weight:bold;cursor:pointer;";
      rb.textContent = "🧪 Admin: আমার টেস্ট রিসেট করুন";
      card.insertBefore(rb, foot);

      async function setQMode(m) {
        const cl = typeof getSupabase === "function" ? getSupabase() : null;
        if (!cl || !window._sp || !window._sp.getSes()) return;
        const { error } = await cl.from("spin_settings").update({ mode: m }).eq("id", 1);
        if (!error) { window._sp.getCfg().mode = m; window._sp.updBtn(); loadAdm(cl); }
      }
      g("qSpTri").addEventListener("click", () => setQMode("trial"));
      g("qSpPub").addEventListener("click", () => setQMode("public"));
      g("qSpOff").addEventListener("click", () => setQMode("off"));

      rb.addEventListener("click", async () => {
        if (!window._sp || !window._sp.getSes()) return;
        const rnd = window._sp.getCfg().spin_round || 1;
        const ph = (window._sp.spPhone.value || "").trim().replace(/\s+/g, "");
        localStorage.removeItem("adib_sp_cnt_r" + rnd); localStorage.removeItem("adib_sp_p1_r" + rnd);
        localStorage.removeItem("adib_sp_done_r" + rnd); localStorage.removeItem("adib_fb_followed");
        if (/^01[0-9]{9}$/.test(ph) && typeof getSupabase === "function" && getSupabase()) {
          await getSupabase().from("spin_winners").delete().eq("phone", ph).eq("spin_round", rnd);
          await window._sp.loadAll();
          loadAdm(getSupabase());
        }
        window._sp.openWheel();
      });
    }

    const wLbl = g("winHeadLbl");
    if (wLbl && !g("winBarAdmBtn")) {
      const wb = document.createElement("button");
      wb.id = "winBarAdmBtn"; wb.type = "button";
      wb.style.cssText = "display:none;background:#dc2626;color:#fff;border:none;border-radius:12px;padding:3px 9px;font-size:11px;font-weight:bold;cursor:pointer;";
      wb.textContent = "🗑️ ডিলিট / ম্যানেজ";
      wLbl.appendChild(wb);
      wb.addEventListener("click", openWinDelModal);
    }

    if (!g("winDelModal")) {
      const dm = document.createElement("div");
      dm.id = "winDelModal"; dm.className = "modal-bg"; dm.style.zIndex = "10006";
      dm.innerHTML = `<div class="login-card" style="max-height:85vh;overflow-y:auto;"><div class="qm-head"><h3>🗑️ ওপরের বিজয়ী তালিকা ডিলিট</h3><button class="dm-close" id="wdClose" type="button">✕</button></div><div id="wdList" style="font-size:13px;">লোড হচ্ছে...</div><button id="wdClearAll" type="button" style="width:100%;margin-top:12px;background:#dc2626;color:#fff;border:none;border-radius:6px;padding:10px;font-size:13px;font-weight:bold;cursor:pointer;">🗑️ ওপরের সব বিজয়ী ডিলিট করুন</button></div>`;
      document.body.appendChild(dm);
      g("wdClose").addEventListener("click", () => dm.classList.remove("open"));
      dm.addEventListener("click", (e) => { if (e.target === dm) dm.classList.remove("open"); });
      g("wdClearAll").addEventListener("click", async () => {
        if (!confirm("ওপরের তালিকার সব বিজয়ী ডিলিট করবেন?")) return;
        const cl = typeof getSupabase === "function" ? getSupabase() : null; if (!cl) return;
        const { data } = await cl.from("spin_winners").select("id,photo_url").eq("show_on_site", true);
        if (data) {
          for (const w of data) {
            if (w.photo_url && w.photo_url.includes("/winner-photos/")) { const p = w.photo_url.split("/winner-photos/")[1]; if (p) await cl.storage.from("winner-photos").remove([p]); }
            await cl.from("spin_winners").delete().eq("id", w.id);
          }
        }
        await window._sp.loadAll();
        openWinDelModal();
        loadAdm(cl);
      });
    }
  }

  async function openWinDelModal() {
    const cl = typeof getSupabase === "function" ? getSupabase() : null;
    if (!cl || !window._sp || !window._sp.getSes()) return;
    g("winDelModal").classList.add("open");
    const el = g("wdList"); el.textContent = "লোড হচ্ছে...";
    const { data, error } = await cl.from("spin_winners").select("*").eq("is_win", true).eq("show_on_site", true).order("created_at", { ascending: false });
    if (error) { el.textContent = "লোড হয়নি: " + error.message; return; }
    if (!data || data.length === 0) { el.textContent = "উপরে এখন কোনো বিজয়ী নেই।"; return; }
    el.innerHTML = "";
    data.forEach((w) => {
      const r = document.createElement("div"); r.className = "spin-admin-row";
      const lf = document.createElement("div"); lf.style.cssText = "display:flex;align-items:center;gap:8px;";
      const im = document.createElement("img"); im.src = w.photo_url || "https://placehold.co/40x40"; im.style.cssText = "width:38px;height:38px;border-radius:50%;object-fit:cover;";
      const tx = document.createElement("div");
      tx.innerHTML = "<strong>" + w.name.replace(/</g, "&lt;") + "</strong> (***" + w.phone.slice(-4) + ")<br><span style='color:#0369a1'>" + w.prize.replace(/</g, "&lt;") + "</span>";
      lf.append(im, tx);
      const db = document.createElement("button"); db.type = "button"; db.className = "btn-small btn-del"; db.textContent = "🗑️ ডিলিট";
      db.addEventListener("click", async () => {
        if (w.photo_url && w.photo_url.includes("/winner-photos/")) { const p = w.photo_url.split("/winner-photos/")[1]; if (p) await cl.storage.from("winner-photos").remove([p]); }
        await cl.from("spin_winners").delete().eq("id", w.id);
        await window._sp.loadAll();
        openWinDelModal();
        loadAdm(cl);
      });
      r.append(lf, db); el.appendChild(r);
    });
  }

  function syncAdmUi() {
    injectSpinPopControls();
    const s = window._sp ? window._sp.getSes() : null;
    const m = window._sp ? (window._sp.getCfg().mode || "trial") : "trial";
    if (g("spAdmQuickBar")) {
      g("spAdmQuickBar").style.display = s ? "block" : "none";
      g("qSpPub").className = "spin-mode-btn" + (m === "public" ? " act-public" : "");
      g("qSpTri").className = "spin-mode-btn" + (m === "trial" ? " act-trial" : "");
      g("qSpOff").className = "spin-mode-btn" + (m === "off" ? " act-off" : "");
      if (s) refreshAdmStats();
    }
    if (g("admTestResetBtn")) g("admTestResetBtn").style.display = s ? "inline-block" : "none";
    if (g("winBarAdmBtn")) g("winBarAdmBtn").style.display = s ? "inline-block" : "none";
  }

  function injectAdm() {
    const ap = g("adminPanel"); if (!ap || g("spinAdminCard")) return;
    const c = document.createElement("div"); c.className = "admin-card"; c.id = "spinAdminCard";
    c.innerHTML = `<h3>🎡 Spin &amp; Win কন্ট্রোল ও বিজয়ী তালিকা</h3><div id="admCardStats" style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:6px;padding:8px 10px;font-size:13px;font-weight:bold;color:#0369a1;margin-bottom:12px;">হিসাব লোড হচ্ছে...</div><div class="btn-row" style="margin-bottom:10px;"><div style="flex:1;"><label style="font-size:12px;font-weight:bold;">শুরু (সকাল):</label><select id="admSpinStart" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:6px;"><option value="6">6 AM</option><option value="7">7 AM</option><option value="8">8 AM</option><option value="9">9 AM</option><option value="10">10 AM</option><option value="11">11 AM</option></select></div><div style="flex:1;"><label style="font-size:12px;font-weight:bold;">শেষ (রাত):</label><select id="admSpinEnd" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:6px;"><option value="20">8 PM</option><option value="21">9 PM</option><option value="22">10 PM</option><option value="23">11 PM</option><option value="24">12 AM</option></select></div></div><div class="form-group"><label>১ নম্বর মেগা গিফটের নাম:</label><input type="text" id="admFreePrize" /></div><button class="btn-primary" id="admSaveSpinBtn" type="button">💾 সময় ও গিফটের নাম সেভ করুন</button><button class="spin-reset-btn" id="admResetRoundBtn" type="button">🔄 নতুন স্পিন অফার শুরু করুন (রাউন্ড #<span id="admSpinRound">1</span>)</button><div class="admin-status" id="admSpinStatus"></div><h4 style="margin:16px 0 8px;border-top:1px solid #eee;padding-top:10px;">🏆 স্পিন বিজয়ী তালিকা</h4><div id="admWinnersList">লোড হচ্ছে...</div>`;
    ap.appendChild(c);

    g("admSaveSpinBtn").addEventListener("click", async () => {
      const cl = typeof getSupabase === "function" ? getSupabase() : null; if (!cl) return;
      const stEl = g("admSpinStatus"); stEl.textContent = "সেভ হচ্ছে...";
      const { error } = await cl.from("spin_settings").update({ start_hour: parseInt(g("admSpinStart").value, 10), end_hour: parseInt(g("admSpinEnd").value, 10), free_prize: g("admFreePrize").value.trim() || "🎁 MEGA GIFT (Premium ANC Airpod)" }).eq("id", 1);
      if (error) { stEl.textContent = "❌ " + error.message; return; }
      stEl.textContent = "✅ সেভ হয়েছে!"; if (window._sp) await window._sp.loadAll();
    });

    g("admResetRoundBtn").addEventListener("click", async () => {
      if (!confirm("নতুন স্পিন অফার শুরু করবেন? এতে আগের কাস্টমাররা আবার ২ বার স্পিন পাবে!")) return;
      const cl = typeof getSupabase === "function" ? getSupabase() : null; if (!cl) return;
      const stEl = g("admSpinStatus"); stEl.textContent = "নতুন অফার চালু হচ্ছে...";
      const { data, error } = await cl.rpc("start_new_spin_round");
      if (error) { stEl.textContent = "❌ " + error.message; return; }
      if (window._sp) { window._sp.getCfg().spin_round = data; await window._sp.loadAll(); }
      g("admSpinRound").textContent = String(data || 1); stEl.textContent = "✅ নতুন রাউন্ড #" + data + " চালু হয়েছে!";
      refreshAdmStats();
    });
  }

  async function loadAdm(cl) {
    injectAdm(); refreshAdmStats();
    const cfg = window._sp ? window._sp.getCfg() : { start_hour: 9, end_hour: 22, free_prize: "🎁 MEGA GIFT (Premium ANC Airpod)", spin_round: 1 };
    g("admSpinStart").value = String(cfg.start_hour ?? 9); g("admSpinEnd").value = String(cfg.end_hour ?? 22);
    g("admFreePrize").value = cfg.free_prize || "🎁 MEGA GIFT (Premium ANC Airpod)"; g("admSpinRound").textContent = String(cfg.spin_round || 1);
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
      pb.addEventListener("click", async () => { await cl.from("spin_winners").update({ show_on_site: !w.show_on_site }).eq("id", w.id); if (window._sp) await window._sp.loadAll(); await loadAdm(cl); });
      const cb = document.createElement("button"); cb.type = "button"; cb.className = "btn-small " + (w.collected ? "btn-instock" : "btn-sold"); cb.textContent = w.collected ? "✓ প্রাইজ নিয়েছে" : "Collected?";
      cb.addEventListener("click", async () => { await cl.from("spin_winners").update({ collected: !w.collected }).eq("id", w.id); await loadAdm(cl); });
      const db = document.createElement("button"); db.type = "button"; db.className = "btn-small btn-del"; db.textContent = "🗑️";
      db.addEventListener("click", async () => {
        if (w.photo_url && w.photo_url.includes("/winner-photos/")) { const p = w.photo_url.split("/winner-photos/")[1]; if (p) await cl.storage.from("winner-photos").remove([p]); }
        await cl.from("spin_winners").delete().eq("id", w.id); if (window._sp) await window._sp.loadAll(); await loadAdm(cl);
      });
      bs.append(pb, cb, db); row.append(lf, bs); el.appendChild(row);
    });
  }

  let bound = false;
  function tryBind() {
    if (bound || !window._sp) return false;
    const cl = typeof getSupabase === "function" ? getSupabase() : null;
    if (!cl) return false;
    bound = true;
    window._sp.onUi = syncAdmUi;
    window._sp.refreshAdm = () => loadAdm(cl);
    syncAdmUi();
    cl.auth.getSession().then((r) => {
      const s = r && r.data ? r.data.session : null;
      window._sp.setSes(s); syncAdmUi();
      if (s) loadAdm(cl);
    }).catch(() => {});
    cl.auth.onAuthStateChange((_e, s) => {
      window._sp.setSes(s || null); syncAdmUi();
      if (s) loadAdm(cl);
    });
    return true;
  }

  if (!tryBind()) {
    let tr = 0;
    const iv = setInterval(() => { tr++; if (tryBind() || tr > 60) clearInterval(iv); }, 250);
  }
})();
