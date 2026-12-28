(function () {
  const g = (id) => document.getElementById(id);

  function setModeBtns(m) {
    const bp = g("btnSpinPub"), bt = g("btnSpinTri"), bo = g("btnSpinOff");
    if (!bp) return;
    bp.className = "spin-mode-btn" + (m === "public" ? " act-public" : "");
    bt.className = "spin-mode-btn" + (m === "trial" ? " act-trial" : "");
    bo.className = "spin-mode-btn" + (m === "off" ? " act-off" : "");
  }

  function injectAdm() {
    const ap = g("adminPanel");
    if (!ap || g("spinAdminCard")) return;
    const c = document.createElement("div");
    c.className = "admin-card";
    c.id = "spinAdminCard";
    c.innerHTML = `<h3>🎡 Spin &amp; Win কন্ট্রোল ও বিজয়ী তালিকা</h3><div style="font-size:12px;font-weight:bold;margin-bottom:6px;">১ ক্লিকে স্পিন চালু বা বন্ধ করুন (শুধু এডমিন কন্ট্রোল):</div><div class="spin-mode-row"><button type="button" class="spin-mode-btn" id="btnSpinTri">🧪 ট্রায়াল (Admin)</button><button type="button" class="spin-mode-btn" id="btnSpinPub">🟢 চালু (সবার জন্য)</button><button type="button" class="spin-mode-btn" id="btnSpinOff">🔴 বন্ধ (OFF)</button></div><div class="btn-row" style="margin-bottom:10px;"><div style="flex:1;"><label style="font-size:12px;font-weight:bold;">শুরু (সকাল):</label><select id="admSpinStart" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:6px;"><option value="6">6 AM</option><option value="7">7 AM</option><option value="8">8 AM</option><option value="9">9 AM</option><option value="10">10 AM</option><option value="11">11 AM</option></select></div><div style="flex:1;"><label style="font-size:12px;font-weight:bold;">শেষ (রাত):</label><select id="admSpinEnd" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:6px;"><option value="20">8 PM</option><option value="21">9 PM</option><option value="22">10 PM</option><option value="23">11 PM</option><option value="24">12 AM</option></select></div></div><div class="form-group"><label>১ নম্বর গিফটের নাম:</label><input type="text" id="admFreePrize" placeholder="🎁 MEGA GIFT" /></div><button class="btn-primary" id="admSaveSpinBtn" type="button">💾 সময় ও গিফটের নাম সেভ করুন</button><button class="spin-reset-btn" id="admResetRoundBtn" type="button">🔄 নতুন স্পিন অফার শুরু করুন (রাউন্ড #<span id="admSpinRound">1</span>)</button><div class="admin-status" id="admSpinStatus"></div><h4 style="margin:16px 0 8px;border-top:1px solid #eee;padding-top:10px;">🏆 স্পিন বিজয়ী তালিকা</h4><div id="admWinnersList">লোড হচ্ছে...</div>`;
    ap.appendChild(c);

    async function qMode(m) {
      const cl = typeof getSupabase === "function" ? getSupabase() : null;
      if (!cl) return;
      const stEl = g("admSpinStatus");
      stEl.textContent = "আপডেট হচ্ছে...";
      const { error } = await cl.from("spin_settings").update({ mode: m }).eq("id", 1);
      if (error) { stEl.textContent = "❌ " + error.message; return; }
      if (window._sp) { window._sp.getCfg().mode = m; window._sp.updBtn(); }
      setModeBtns(m);
      stEl.textContent = m === "public" ? "✅ স্পিন সবার জন্য চালু হয়েছে!" : (m === "trial" ? "✅ এখন ট্রায়াল মোডে আছে।" : "🔴 স্পিন বন্ধ করা হয়েছে।");
    }

    g("btnSpinTri").addEventListener("click", () => qMode("trial"));
    g("btnSpinPub").addEventListener("click", () => qMode("public"));
    g("btnSpinOff").addEventListener("click", () => qMode("off"));

    g("admSaveSpinBtn").addEventListener("click", async () => {
      const cl = typeof getSupabase === "function" ? getSupabase() : null;
      if (!cl) return;
      const stEl = g("admSpinStatus"); stEl.textContent = "সেভ হচ্ছে...";
      const { error } = await cl.from("spin_settings").update({
        start_hour: parseInt(g("admSpinStart").value, 10),
        end_hour: parseInt(g("admSpinEnd").value, 10),
        free_prize: g("admFreePrize").value.trim() || "🎁 MEGA GIFT"
      }).eq("id", 1);
      if (error) { stEl.textContent = "❌ " + error.message; return; }
      stEl.textContent = "✅ সেভ হয়েছে!";
      if (window._sp) await window._sp.loadAll();
    });

    g("admResetRoundBtn").addEventListener("click", async () => {
      if (!confirm("নতুন স্পিন অফার শুরু করবেন? এতে আগের কাস্টমাররা আবার নতুন করে ২ বার স্পিনের সুযোগ পাবে!")) return;
      const cl = typeof getSupabase === "function" ? getSupabase() : null;
      if (!cl) return;
      const stEl = g("admSpinStatus"); stEl.textContent = "নতুন অফার চালু হচ্ছে...";
      const { data, error } = await cl.rpc("start_new_spin_round");
      if (error) { stEl.textContent = "❌ " + error.message; return; }
      if (window._sp) { window._sp.getCfg().spin_round = data; await window._sp.loadAll(); }
      g("admSpinRound").textContent = String(data || 1);
      stEl.textContent = "✅ নতুন স্পিন অফার (রাউন্ড #" + data + ") শুরু হয়েছে! সবাই আবার ২ বার পাবে।";
    });
  }

  async function loadAdm(cl) {
    injectAdm();
    const cfg = window._sp ? window._sp.getCfg() : { mode: "trial", start_hour: 9, end_hour: 22, free_prize: "🎁 MEGA GIFT", spin_round: 1 };
    setModeBtns(cfg.mode || "trial");
    g("admSpinStart").value = String(cfg.start_hour ?? 9);
    g("admSpinEnd").value = String(cfg.end_hour ?? 22);
    g("admFreePrize").value = cfg.free_prize || "🎁 MEGA GIFT";
    g("admSpinRound").textContent = String(cfg.spin_round || 1);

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
      const pb = document.createElement("button"); pb.type = "button"; pb.className = "btn-small " + (w.show_on_site ? "btn-instock" : "btn-edit");
      pb.textContent = w.show_on_site ? "👁️ হেডলাইনে আছে" : "📢 হেডলাইনে দিন";
      pb.addEventListener("click", async () => {
        await cl.from("spin_winners").update({ show_on_site: !w.show_on_site }).eq("id", w.id);
        if (window._sp) await window._sp.loadAll();
        await loadAdm(cl);
      });

      const cb = document.createElement("button"); cb.type = "button"; cb.className = "btn-small " + (w.collected ? "btn-instock" : "btn-sold");
      cb.textContent = w.collected ? "✓ প্রাইজ নিয়েছে" : "Collected?";
      cb.addEventListener("click", async () => {
        await cl.from("spin_winners").update({ collected: !w.collected }).eq("id", w.id);
        await loadAdm(cl);
      });

      const db = document.createElement("button"); db.type = "button"; db.className = "btn-small btn-del"; db.textContent = "🗑️";
      db.addEventListener("click", async () => {
        if (w.photo_url && w.photo_url.includes("/winner-photos/")) {
          const p = w.photo_url.split("/winner-photos/")[1];
          if (p) await cl.storage.from("winner-photos").remove([p]);
        }
        await cl.from("spin_winners").delete().eq("id", w.id);
        if (window._sp) await window._sp.loadAll();
        await loadAdm(cl);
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
    window._sp.refreshAdm = () => loadAdm(cl);
    cl.auth.getSession().then((r) => {
      const s = r && r.data ? r.data.session : null;
      window._sp.setSes(s);
      if (s) loadAdm(cl);
    }).catch(() => {});
    cl.auth.onAuthStateChange((_e, s) => {
      window._sp.setSes(s || null);
      if (s) loadAdm(cl);
    });
    return true;
  }

  if (!tryBind()) {
    let tr = 0;
    const iv = setInterval(() => { tr++; if (tryBind() || tr > 60) clearInterval(iv); }, 250);
  }
})();
