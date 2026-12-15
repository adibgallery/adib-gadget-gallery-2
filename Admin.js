function showCustomerView() {
  adminPanel.style.display = "none";
  customerView.style.display = "block";
  window.scrollTo(0, 0);
  filterAndRender();
}

loginCancelBtn.addEventListener("click", function () { loginModal.classList.remove("open"); });

loginSubmitBtn.addEventListener("click", async function () {
  const email = loginEmail.value.trim(), password = loginPass.value;
  loginErr.style.display = "none";
  if (!email || !password) { loginErr.textContent = "ইমেইল এবং পাসওয়ার্ড দুটোই দিন।"; loginErr.style.display = "block"; return; }
  const client = getSupabase();
  if (!client) { loginErr.textContent = "সিস্টেম লোড হচ্ছে, ৫ সেকেন্ড পর আবার চেষ্টা করুন।"; loginErr.style.display = "block"; ensureSupabaseReady(function(){}); return; }
  loginSubmitBtn.disabled = true; loginSubmitBtn.textContent = "চেক করা হচ্ছে...";
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  loginSubmitBtn.disabled = false; loginSubmitBtn.textContent = "Login / লগইন";
  if (error || !data.session) { loginErr.textContent = "ভুল ইমেইল বা পাসওয়ার্ড! এটি শুধুমাত্র Owner ও Admin-দের জন্য।"; loginErr.style.display = "block"; return; }
  currentSession = data.session; adminShowPrices = true; loginPass.value = ""; loginModal.classList.remove("open");
  updateAuthUI(); filterAndRender(); showAdminPanel();
});

backToShopBtn.addEventListener("click", showCustomerView);
logoutBtn.addEventListener("click", async function () {
  const client = getSupabase();
  if (client) await client.auth.signOut();
  currentSession = null; sortOrder = "default"; resetAdminForm(); updateAuthUI(); showCustomerView();
});

function compressImage(file) {
  return new Promise(function (resolve) {
    const imgUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = function () {
      const maxSize = 900;
      let width = image.width, height = image.height;
      if (width > height && width > maxSize) { height = Math.round((height * maxSize) / width); width = maxSize; }
      else if (height > maxSize) { width = Math.round((width * maxSize) / height); height = maxSize; }
      const canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = height;
      canvas.getContext("2d").drawImage(image, 0, 0, width, height);
      URL.revokeObjectURL(imgUrl);
      canvas.toBlob(function (blob) { resolve(blob || file); }, "image/jpeg", 0.8);
    };
    image.onerror = function () { URL.revokeObjectURL(imgUrl); resolve(file); };
    image.src = imgUrl;
  });
}

async function uploadSelectedFiles(client, files) {
  const uploadedUrls = [];
  for (let i = 0; i < files.length; i++) {
    adminStatus.textContent = "ছবি ছোট করে আপলোড হচ্ছে (" + (i + 1) + "/" + files.length + ")...";
    const compressedBlob = await compressImage(files[i]);
    const fileName = Date.now() + "_" + i + "_" + Math.random().toString(36).slice(2, 7) + ".jpg";
    const { error: uploadError } = await client.storage.from("product-images").upload(fileName, compressedBlob, { contentType: "image/jpeg" });
    if (uploadError) throw uploadError;
    const { data: urlData } = client.storage.from("product-images").getPublicUrl(fileName);
    uploadedUrls.push(urlData.publicUrl);
  }
  return uploadedUrls;
}

function resetAdminForm() {
  editingProduct = null;
  formTitle.textContent = "➕ নতুন প্রোডাক্ট যোগ করুন";
  pCat.value = "Earbuds"; pName.value = ""; pPrice.value = ""; pDetails.value = ""; pFiles.value = "";
  photoNote.textContent = "গ্যালারি থেকে একসাথে একাধিক ছবিও সিলেক্ট করতে পারবেন।";
  saveProductBtn.textContent = "💾 Save / আপলোড করুন";
  cancelEditBtn.style.display = "none";
}

cancelEditBtn.addEventListener("click", function () { resetAdminForm(); adminStatus.textContent = ""; });

saveProductBtn.addEventListener("click", async function () {
  const client = getSupabase();
  if (!client) { adminStatus.textContent = "❌ নেটওয়ার্ক সমস্যা, পেজ রিফ্রেশ করুন।"; return; }
  const cat = pCat.value, name = pName.value.trim(), details = pDetails.value.trim(), files = pFiles.files;
  let price = pPrice.value.trim();
  if (!name || !price) { adminStatus.textContent = "❌ প্রোডাক্টের নাম এবং দাম অবশ্যই লিখুন!"; return; }
  if (!price.includes("৳")) price = "৳ " + price;
  if (!editingProduct && files.length === 0) { adminStatus.textContent = "❌ অন্তত ১টি প্রোডাক্টের ছবি সিলেক্ট করুন!"; return; }

  saveProductBtn.disabled = true; adminStatus.textContent = "অপেক্ষা করুন, সেভ হচ্ছে...";
  try {
    let finalImgs = editingProduct ? getImages(editingProduct) : [];
    if (files.length > 0) {
      const newUrls = await uploadSelectedFiles(client, files);
      if (editingProduct) await deleteStorageImages(client, editingProduct.imgs);
      finalImgs = newUrls;
    }
    if (editingProduct) {
      const { error } = await client.from("products").update({ cat, name, price, details, imgs: finalImgs, link: "#" }).eq("id", editingProduct.id);
      if (error) throw error;
      adminStatus.textContent = "✅ প্রোডাক্ট আপডেট হয়ে গেছে!";
    } else {
      const { error } = await client.from("products").insert([{ cat, name, price, details, imgs: finalImgs, sold_out: false, link: "#" }]);
      if (error) throw error;
      adminStatus.textContent = "✅ নতুন প্রোডাক্ট ওয়েবসাইটে যোগ হয়ে গেছে!";
    }
    resetAdminForm();
    await loadProducts();
  } catch (err) {
    adminStatus.textContent = "❌ সমস্যা হয়েছে: " + (err.message || "আবার চেষ্টা করুন");
  } finally {
    saveProductBtn.disabled = false;
  }
});

async function deleteStorageImages(client, imgs) {
  if (!client || !Array.isArray(imgs)) return;
  const paths = [];
  imgs.forEach(function (url) {
    if (typeof url === "string" && url.includes("/product-images/")) {
      const parts = url.split("/product-images/");
      if (parts[1]) paths.push(parts[1]);
    }
  });
  if (paths.length > 0) await client.storage.from("product-images").remove(paths);
}

function renderAdminList() {
  const query = (adminSearchInput.value || "").trim().toLowerCase();
  const selectedAdminCat = adminCatFilter.value || "All Products";
  const targetCat = normalizeCat(selectedAdminCat);
  const filtered = allProducts.filter(function (item) {
    const matchesCat = selectedAdminCat === "All Products" || normalizeCat(item.cat) === targetCat;
    const matchesSearch = (item.name || "").toLowerCase().includes(query) || (item.cat || "").toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  adminTotalCount.textContent = allProducts.length;
  adminProductList.innerHTML = "";
  if (filtered.length === 0) {
    const p = document.createElement("p");
    p.style.color = "#666";
    p.textContent = allProducts.length === 0 ? "কোনো প্রোডাক্ট নেই। ওপরের ফর্ম থেকে যোগ করুন।" : "এই ক্যাটাগরিতে বা নামে কোনো প্রোডাক্ট পাওয়া যায়নি।";
    adminProductList.appendChild(p);
    return;
  }

  filtered.forEach(function (item) {
    const imgs = getImages(item);
    const row = document.createElement("div"); row.className = "admin-list-item";
    const left = document.createElement("div"); left.className = "admin-item-left";
    const thumb = document.createElement("img"); thumb.src = imgs[0]; thumb.alt = item.name;
    const info = document.createElement("div"); info.className = "admin-item-info";
    const nameEl = document.createElement("div"); nameEl.className = "admin-item-name"; nameEl.textContent = item.name + (item.sold_out ? " [SOLD OUT]" : "");
    const metaEl = document.createElement("div"); metaEl.className = "admin-item-meta"; metaEl.textContent = (item.cat || "Uncategorized") + " • " + item.price + " • ছবি: " + imgs.length + "টি";
    info.appendChild(nameEl); info.appendChild(metaEl); left.appendChild(thumb); left.appendChild(info);

    const btns = document.createElement("div"); btns.className = "admin-item-btns";
    const soldBtn = document.createElement("button"); soldBtn.type = "button";
    soldBtn.className = "btn-small " + (item.sold_out ? "btn-instock" : "btn-sold");
    soldBtn.textContent = item.sold_out ? "✓ আবার চালু" : "Sold Out";
    soldBtn.addEventListener("click", async function () {
      const client = getSupabase(); if (!client) return;
      soldBtn.disabled = true; await client.from("products").update({ sold_out: !item.sold_out }).eq("id", item.id); await loadProducts();
    });

    const editBtn = document.createElement("button"); editBtn.type = "button"; editBtn.className = "btn-small btn-edit"; editBtn.textContent = "✏️ Edit";
    editBtn.addEventListener("click", function () {
      editingProduct = item; formTitle.textContent = "✏️ প্রোডাক্ট এডিট করুন";
      pCat.value = item.cat || "Earbuds"; pName.value = item.name || ""; pPrice.value = item.price || ""; pDetails.value = item.details || ""; pFiles.value = "";
      photoNote.textContent = "নতুন ছবি সিলেক্ট না করলে আগের ছবিগুলোই থেকে যাবে। নতুন দিলে আগের ছবি বদলে যাবে।";
      saveProductBtn.textContent = "✅ আপডেট সেভ করুন"; cancelEditBtn.style.display = "inline-block"; adminStatus.textContent = ""; window.scrollTo(0, 0);
    });

    const delBtn = document.createElement("button"); delBtn.type = "button"; delBtn.className = "btn-small btn-del"; delBtn.textContent = "🗑️ Delete";
    delBtn.addEventListener("click", async function () {
      if (!confirm("আপনি কি নিশ্চিত '" + item.name + "' প্রোডাক্টটি ডিলিট করতে চান?")) return;
      const client = getSupabase(); if (!client) return;
      delBtn.disabled = true; await deleteStorageImages(client, item.imgs); await client.from("products").delete().eq("id", item.id); await loadProducts();
    });

    btns.appendChild(soldBtn); btns.appendChild(editBtn); btns.appendChild(delBtn);
    row.appendChild(left); row.appendChild(btns);
    adminProductList.appendChild(row);
  });
}

adminCatFilter.addEventListener("change", renderAdminList);
adminSearchInput.addEventListener("input", renderAdminList);

function init() {
  renderCategories();
  renderAdminCatFilter();
  updateAuthUI();
  loadCachedProducts();
  loadProducts();
  trackTodayVisits();
  ensureSupabaseReady(function (client) {
    trackActiveVisitors(client);
    client.auth.getSession().then(function (res) {
      currentSession = res && res.data ? res.data.session : null;
      updateAuthUI();
      filterAndRender();
    }).catch(function () {});
  });
}

init();
