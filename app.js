const SHOP_WHATSAPP = "8801868963749";
const SUPABASE_URL = "https://hmhnmbrlktvgxqqcokwe.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_1MEJRrIvv1mB1MCXtwCWLA_fCmREPnk";
let sb = null;

function getSupabase() {
  if (sb) return sb;
  if (window.supabase && typeof window.supabase.createClient === "function") {
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  }
  return sb;
}

function ensureSupabaseReady(cb) {
  if (getSupabase()) { cb(sb); return; }
  const existing = document.getElementById("sbFallbackScript");
  if (existing) return;
  const s = document.createElement("script");
  s.id = "sbFallbackScript";
  s.src = "https://unpkg.com/@supabase/supabase-js@2";
  s.onload = function () { if (getSupabase()) cb(sb); };
  document.head.appendChild(s);
}

const categories = [
  "All Products", "Earbuds", "Neckband", "Headphones", "Earphones",
  "Chargers", "Cables", "Adapter", "Power Banks", "Smart Watch",
  "Microphone", "Trimmer", "Speakers"
];

let allProducts = [];
let selectedCategory = "All Products";
let sortOrder = "default";
let currentSession = null;
let adminShowPrices = true;
let editingProduct = null;
let currentImages = [];
let currentIndex = 0;
let dmItem = null;
let dmImages = [];
let dmIdx = 0;

const $ = (id) => document.getElementById(id);
const activeCountEl = $("activeCount"), todayCountEl = $("todayCount"), adminPriceToggle = $("adminPriceToggle");
const customerView = $("customerView"), adminPanel = $("adminPanel");
const grid = $("productGrid"), statusMsg = $("statusMsg"), searchInput = $("searchInput");
const sortBar = $("sortBar"), sortDefault = $("sortDefault"), sortLow = $("sortLow"), sortHigh = $("sortHigh");
const catToggle = $("catToggle"), catToggleText = $("catToggleText"), catArrow = $("catArrow"), catMenu = $("catMenu");
const openMenuBtn = $("openMenuBtn"), quickMenuModal = $("quickMenuModal"), qmClose = $("qmClose");
const settingsPrivacyBtn = $("settingsPrivacyBtn"), spArrow = $("spArrow"), privacySubMenu = $("privacySubMenu"), adminLoginMenuBtn = $("adminLoginMenuBtn");
const loginModal = $("loginModal"), loginEmail = $("loginEmail"), loginPass = $("loginPass"), loginErr = $("loginErr"), loginSubmitBtn = $("loginSubmitBtn"), loginCancelBtn = $("loginCancelBtn");
const backToShopBtn = $("backToShopBtn"), logoutBtn = $("logoutBtn"), formTitle = $("formTitle");
const pCat = $("pCat"), pName = $("pName"), pPrice = $("pPrice"), pDetails = $("pDetails"), pFiles = $("pFiles"), photoNote = $("photoNote");
const saveProductBtn = $("saveProductBtn"), cancelEditBtn = $("cancelEditBtn"), adminStatus = $("adminStatus");
const adminTotalCount = $("adminTotalCount"), adminCatFilter = $("adminCatFilter"), adminSearchInput = $("adminSearchInput"), adminProductList = $("adminProductList");
const detailsModal = $("detailsModal"), dmCat = $("dmCat"), dmClose = $("dmClose"), dmCloseBtn = $("dmCloseBtn");
const dmImg = $("dmImg"), dmImgNav = $("dmImgNav"), dmPrev = $("dmPrev"), dmNext = $("dmNext"), dmCounter = $("dmCounter");
const dmTitle = $("dmTitle"), dmPrice = $("dmPrice"), dmText = $("dmText"), dmOrderWrap = $("dmOrderWrap");
const lightbox = $("lightbox"), lbImg = $("lbImg"), lbTitle = $("lbTitle"), lbPrice = $("lbPrice"), lbCounter = $("lbCounter"), lbClose = $("lbClose"), lbImgArea = $("lbImgArea"), prevBtn = $("prevBtn"), nextBtn = $("nextBtn");

function canSeePrices() {
  return Boolean(currentSession && adminShowPrices);
}

function getTodayBD() {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  } catch (e) {
    return new Date(Date.now() + 6 * 3600 * 1000).toISOString().slice(0, 10);
  }
}

async function trackTodayVisits() {
  const todayBD = getTodayBD();
  const storageKey = "adib_visit_bd_date";
  const headers = { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json" };
  try {
    if (localStorage.getItem(storageKey) !== todayBD) {
      const res = await fetch(SUPABASE_URL + "/rest/v1/rpc/increment_daily_visit", { method: "POST", headers: headers, body: "{}" });
      if (res.ok) {
        const count = await res.json();
        if (typeof count === "number") {
          localStorage.setItem(storageKey, todayBD);
          todayCountEl.textContent = count;
          return;
        }
      }
    }
    const res2 = await fetch(SUPABASE_URL + "/rest/v1/daily_visits?select=visit_count&visit_date=eq." + todayBD, { headers: headers });
    if (res2.ok) {
      const rows = await res2.json();
      if (Array.isArray(rows) && rows[0] && typeof rows[0].visit_count === "number") {
        todayCountEl.textContent = rows[0].visit_count;
      }
    }
  } catch (e) {}
}

function trackActiveVisitors(client) {
  try {
    let visitorKey = sessionStorage.getItem("adib_live_vid");
    if (!visitorKey) {
      visitorKey = "v_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
      sessionStorage.setItem("adib_live_vid", visitorKey);
    }
    const channel = client.channel("adib-live-visitors", {
      config: { presence: { key: visitorKey, enabled: true } }
    });
    function updateCount() {
      const count = Object.keys(channel.presenceState()).length;
      activeCountEl.textContent = count > 0 ? count : 1;
    }
    channel
      .on("presence", { event: "sync" }, updateCount)
      .on("presence", { event: "join" }, updateCount)
      .on("presence", { event: "leave" }, updateCount);
    channel.subscribe(async function (status) {
      if (status === "SUBSCRIBED") {
        await channel.track({ online_at: new Date().toISOString() });
        updateCount();
      }
    });
  } catch (e) { activeCountEl.textContent = "1"; }
}

function normalizeCat(str) {
  return (str || "").toLowerCase().replace(/\s+/g, "").replace(/neckbend/g, "neckband").replace(/s$/, "");
}

function parsePrice(str) {
  if (!str) return 0;
  const bnToEn = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };
  const normalized = String(str).replace(/[০-৯]/g, function (d) { return bnToEn[d]; });
  const digits = normalized.replace(/[^\d.]/g, "");
  const num = parseFloat(digits);
  return isNaN(num) ? 0 : num;
}

function getImages(item) {
  return Array.isArray(item.imgs) && item.imgs.length > 0 ? item.imgs : ["https://placehold.co/300x300?text=No+Image"];
}

function createOrderElement(item) {
  if (item.sold_out) {
    const soldBtn = document.createElement("span");
    soldBtn.className = "link-btn sold-btn";
    soldBtn.textContent = "Sold Out";
    return soldBtn;
  }
  const msgText = canSeePrices()
    ? "আসসালামুআলাইকুম, আমি এই প্রোডাক্টটি অর্ডার করতে চাই:\nপ্রোডাক্ট: " + item.name + "\nদাম: " + item.price
    : "আসসালামুআলাইকুম, এই প্রোডাক্টটির দাম কত? আমি এটি সম্পর্কে জানতে চাই:\nপ্রোডাক্ট: " + item.name;
  const waText = encodeURIComponent(msgText);
  const btn = document.createElement("a");
  btn.className = "link-btn";
  btn.href = "https://wa.me/" + SHOP_WHATSAPP + "?text=" + waText;
  btn.textContent = canSeePrices() ? "Order Now" : "Ask Price / Order";
  btn.target = "_blank";
  btn.rel = "noopener noreferrer";
  return btn;
}

function renderCategories() {
  catMenu.innerHTML = "";
  categories.forEach(function (cat) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cat-item" + (cat === selectedCategory ? " active" : "");
    btn.textContent = cat;
    btn.addEventListener("click", function () {
      selectedCategory = cat;
      catMenu.classList.remove("open");
      catArrow.textContent = "▾";
      catToggleText.textContent = cat === "All Products" ? "☰ Categories / ক্যাটাগরি দেখুন" : "☰ Category: " + cat;
      renderCategories();
      filterAndRender();
    });
    catMenu.appendChild(btn);
  });
}

function renderAdminCatFilter() {
  const prevVal = adminCatFilter.value || "All Products";
  adminCatFilter.innerHTML = "";
  categories.forEach(function (cat) {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat === "All Products" ? "সব ক্যাটাগরি (All Products)" : cat;
    adminCatFilter.appendChild(opt);
  });
  adminCatFilter.value = prevVal;
}

catToggle.addEventListener("click", function () {
  const isOpen = catMenu.classList.toggle("open");
  catArrow.textContent = isOpen ? "▴" : "▾";
});

function setSortOrder(order) {
  sortOrder = order;
  if (sortDefault) sortDefault.classList.toggle("active", order === "default");
  if (sortLow) sortLow.classList.toggle("active", order === "low");
  if (sortHigh) sortHigh.classList.toggle("active", order === "high");
  filterAndRender();
}

if (sortDefault) sortDefault.addEventListener("click", function () { setSortOrder("default"); });
if (sortLow) sortLow.addEventListener("click", function () { setSortOrder("low"); });
if (sortHigh) sortHigh.addEventListener("click", function () { setSortOrder("high"); });

function renderProducts(list) {
  grid.innerHTML = "";
  if (allProducts.length === 0) {
    statusMsg.style.display = "block";
    statusMsg.textContent = "এখনো কোনো প্রোডাক্ট যোগ করা হয়নি।";
    return;
  }
  if (list.length === 0) {
    statusMsg.style.display = "block";
    statusMsg.innerHTML = "";
    const msg = document.createElement("div");
    msg.textContent = "এই ক্যাটাগরি বা নামে কোনো প্রোডাক্ট পাওয়া যায়নি।";
    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "reset-btn";
    reset.textContent = "সব প্রোডাক্ট দেখুন / Show All";
    reset.addEventListener("click", function () {
      selectedCategory = "All Products";
      searchInput.value = "";
      catToggleText.textContent = "☰ Categories / ক্যাটাগরি দেখুন";
      renderCategories();
      setSortOrder("default");
    });
    statusMsg.appendChild(msg);
    statusMsg.appendChild(reset);
    return;
  }
  statusMsg.style.display = "none";

  const showPrice = canSeePrices();
  list.forEach(function (item) {
    const imgs = getImages(item);
    const box = document.createElement("div");
    box.className = "box";
    const topWrap = document.createElement("div");
    const imgWrap = document.createElement("div");
    imgWrap.className = "img-wrap" + (item.sold_out ? " is-sold" : "");
    imgWrap.addEventListener("click", function () { openLightbox(item, 0); });

    const img = document.createElement("img");
    img.src = imgs[0];
    img.alt = item.name;
    img.loading = "lazy";
    imgWrap.appendChild(img);

    if (item.sold_out) {
      const soldBadge = document.createElement("span");
      soldBadge.className = "sold-badge";
      soldBadge.textContent = "SOLD OUT";
      imgWrap.appendChild(soldBadge);
    }
    if (imgs.length > 1) {
      const badge = document.createElement("span");
      badge.className = "multi-badge";
      badge.textContent = "📷 " + imgs.length;
      imgWrap.appendChild(badge);
    }

    const title = document.createElement("h2");
    title.textContent = item.name;
    topWrap.appendChild(imgWrap);
    topWrap.appendChild(title);

    const bottomWrap = document.createElement("div");
    if (showPrice) {
      const price = document.createElement("p");
      price.className = "price" + (item.sold_out ? " sold-price" : "");
      price.textContent = item.price;
      bottomWrap.appendChild(price);
    }

    const detailsBtn = document.createElement("button");
    detailsBtn.type = "button";
    detailsBtn.className = "details-link";
    detailsBtn.textContent = "Full Details";
    detailsBtn.addEventListener("click", function () { openDetailsModal(item); });
    bottomWrap.appendChild(detailsBtn);

    const br = document.createElement("div");
    br.appendChild(createOrderElement(item));
    bottomWrap.appendChild(br);

    box.appendChild(topWrap);
    box.appendChild(bottomWrap);
    grid.appendChild(box);
  });
}

function filterAndRender() {
  const query = searchInput.value.trim().toLowerCase();
  const targetCat = normalizeCat(selectedCategory);
  const filtered = allProducts.filter(function (item) {
    const matchesCat = selectedCategory === "All Products" || normalizeCat(item.cat) === targetCat;
    const matchesSearch = (item.name || "").toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });
  if (canSeePrices()) {
    if (sortOrder === "low") {
      filtered.sort(function (a, b) { return parsePrice(a.price) - parsePrice(b.price); });
    } else if (sortOrder === "high") {
      filtered.sort(function (a, b) { return parsePrice(b.price) - parsePrice(a.price); });
    }
  }
  renderProducts(filtered);
}
searchInput.addEventListener("input", filterAndRender);

function updateDetailsImg() {
  dmImg.src = dmImages[dmIdx];
  dmCounter.textContent = (dmIdx + 1) + " / " + dmImages.length;
  dmImgNav.style.display = dmImages.length > 1 ? "flex" : "none";
}

function openDetailsModal(item) {
  dmItem = item;
  dmImages = getImages(item);
  dmIdx = 0;
  dmCat.textContent = item.cat || "Gadget";
  dmTitle.textContent = item.name + (item.sold_out ? " (SOLD OUT)" : "");
  if (canSeePrices()) {
    dmPrice.style.display = "block";
    dmPrice.textContent = item.price;
    dmPrice.style.color = item.sold_out ? "#dc2626" : "green";
  } else {
    dmPrice.style.display = "none";
    dmPrice.textContent = "";
  }
  const cleanDetails = (item.details || "").trim();
  dmText.textContent = cleanDetails || "এই প্রোডাক্টটির আরও বিস্তারিত জানতে নিচের বাটনে চাপ দিয়ে সরাসরি মেসেজ করুন।";
  dmOrderWrap.innerHTML = "";
  dmOrderWrap.appendChild(createOrderElement(item));
  updateDetailsImg();
  detailsModal.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeDetailsModal() {
  detailsModal.classList.remove("open");
  if (!lightbox.classList.contains("open")) document.body.style.overflow = "";
}

dmClose.addEventListener("click", closeDetailsModal);
dmCloseBtn.addEventListener("click", closeDetailsModal);
detailsModal.addEventListener("click", function (e) { if (e.target === detailsModal) closeDetailsModal(); });
dmPrev.addEventListener("click", function () { dmIdx = (dmIdx - 1 + dmImages.length) % dmImages.length; updateDetailsImg(); });
dmNext.addEventListener("click", function () { dmIdx = (dmIdx + 1) % dmImages.length; updateDetailsImg(); });
dmImg.addEventListener("click", function () { if (dmItem) openLightbox(dmItem, dmIdx); });

function updateLightboxImage() {
  lbImg.src = currentImages[currentIndex];
  lbCounter.textContent = (currentIndex + 1) + " / " + currentImages.length;
  prevBtn.style.display = currentImages.length > 1 ? "inline-block" : "none";
  nextBtn.style.display = currentImages.length > 1 ? "inline-block" : "none";
}

function openLightbox(item, startIndex) {
  currentImages = getImages(item);
  currentIndex = startIndex || 0;
  lbTitle.textContent = item.name + (item.sold_out ? " (SOLD OUT)" : "");
  if (canSeePrices()) {
    lbPrice.style.display = "block";
    lbPrice.textContent = item.price;
  } else {
    lbPrice.style.display = "none";
    lbPrice.textContent = "";
  }
  updateLightboxImage();
  lightbox.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.classList.remove("open");
  if (!detailsModal.classList.contains("open")) document.body.style.overflow = "";
}

function showPrev() { currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length; updateLightboxImage(); }
function showNext() { currentIndex = (currentIndex + 1) % currentImages.length; updateLightboxImage(); }
lbClose.addEventListener("click", closeLightbox);
prevBtn.addEventListener("click", showPrev);
nextBtn.addEventListener("click", showNext);
lbImgArea.addEventListener("click", function (e) { if (e.target === lbImgArea) closeLightbox(); });

let touchStartX = 0;
lbImgArea.addEventListener("touchstart", function (e) { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
lbImgArea.addEventListener("touchend", function (e) {
  if (currentImages.length <= 1) return;
  const diff = e.changedTouches[0].screenX - touchStartX;
  if (diff > 40) showPrev(); else if (diff < -40) showNext();
}, { passive: true });

document.addEventListener("keydown", function (e) {
  if (lightbox.classList.contains("open")) {
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft" && currentImages.length > 1) showPrev();
    if (e.key === "ArrowRight" && currentImages.length > 1) showNext();
  } else if (detailsModal.classList.contains("open") && e.key === "Escape") closeDetailsModal();
});

function loadCachedProducts() {
  try {
    const raw = localStorage.getItem("adib_products_cache");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        allProducts = parsed;
        filterAndRender();
      }
    }
  } catch (e) {}
}

async function loadProducts() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, 12000);
    const res = await fetch(SUPABASE_URL + "/rest/v1/products?select=*&order=created_at.desc", {
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY },
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    allProducts = Array.isArray(data) ? data : [];
    try { localStorage.setItem("adib_products_cache", JSON.stringify(allProducts)); } catch (e) {}
    filterAndRender();
    renderAdminList();
  } catch (err) {
    if (allProducts.length === 0) {
      statusMsg.style.display = "block";
      statusMsg.innerHTML = "";
      const d = document.createElement("div");
      d.textContent = "লোড হতে সমস্যা হয়েছে (" + (err.message || "Network error") + ")";
      const r = document.createElement("button");
      r.type = "button"; r.className = "reset-btn"; r.textContent = "আবার চেষ্টা করুন / Retry";
      r.addEventListener("click", function () { statusMsg.textContent = "লোড হচ্ছে..."; loadProducts(); });
      statusMsg.appendChild(d); statusMsg.appendChild(r);
    }
  }
}

function updateAuthUI() {
  adminLoginMenuBtn.textContent = currentSession ? "⚙️ Admin Panel খুলুন" : "🔒 Admin & Login";
  if (adminPriceToggle) {
    adminPriceToggle.style.display = currentSession ? "inline-block" : "none";
    adminPriceToggle.textContent = adminShowPrices ? "👁️ ৳ ON" : "🙈 ৳ OFF";
  }
  if (sortBar) {
    sortBar.style.display = canSeePrices() ? "flex" : "none";
  }
}

if (adminPriceToggle) {
  adminPriceToggle.addEventListener("click", function () {
    if (!currentSession) return;
    adminShowPrices = !adminShowPrices;
    if (!adminShowPrices) setSortOrder("default");
    updateAuthUI();
    filterAndRender();
  });
}

function closeQuickMenu() {
  quickMenuModal.classList.remove("open");
  privacySubMenu.style.display = "none";
  spArrow.textContent = "▾";
}

openMenuBtn.addEventListener("click", function () {
  privacySubMenu.style.display = "none"; spArrow.textContent = "▾"; quickMenuModal.classList.add("open");
});
qmClose.addEventListener("click", closeQuickMenu);
quickMenuModal.addEventListener("click", function (e) { if (e.target === quickMenuModal) closeQuickMenu(); });
settingsPrivacyBtn.addEventListener("click", function () {
  const isShown = privacySubMenu.style.display === "block";
  privacySubMenu.style.display = isShown ? "none" : "block";
  spArrow.textContent = isShown ? "▾" : "▴";
});
adminLoginMenuBtn.addEventListener("click", function () {
  closeQuickMenu();
  if (currentSession) showAdminPanel();
  else { loginErr.style.display = "none"; loginModal.classList.add("open"); }
});

function showAdminPanel() { customerView.style.display = "none"; adminPanel.style.display = "block"; window.scrollTo(0, 0); renderAdminList(); }
function showCustomerView() { adminPanel.style.display = "none"; customerView.
