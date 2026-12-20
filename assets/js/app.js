(function () {
  const cfg = window.ERGOO_CONFIG || {};
  const allProducts = window.ERGOO_PRODUCTS || [];
  const categories = window.ERGOO_CATEGORIES || [];
  const basePrefix = document.body.dataset.base || "";
  const pageMode = document.body.dataset.page || "catalog";

  let state = {
    category: new URLSearchParams(window.location.search).get("kategori") || "all",
    search: "",
    sort: "popular",
    page: 1
  };

  const SHOPEE_ICON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>`;
  const WA_ICON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>`;
  const TRUCK_ICON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>`;
  const SHIELD_ICON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg>`;

  function formatRupiah(n) {
    if (typeof n !== "number" || !isFinite(n)) return "";
    return "Rp " + Math.round(n).toLocaleString("id-ID");
  }

  function getCardPriceText(p) {
    if (typeof p.price !== "number") return "Tanya Admin untuk harga";
    if (typeof p.priceMax === "number" && p.priceMax > p.price) {
      return `Mulai ${formatRupiah(p.price)}`;
    }
    return formatRupiah(p.price);
  }

  function getSizePriceText(product, size) {
    const map = product.sizePrices || {};
    const val = typeof map[size] === "number" ? map[size] : product.price;
    return typeof val === "number" ? formatRupiah(val) : "Tanya Admin untuk harga";
  }

  function getPerPage() {
    return window.innerWidth <= 640 ? (cfg.perPageMobile || 8) : (cfg.perPageDesktop || 9);
  }

  function buildWaUrl(productName, sku, size) {
    const sizeText = size ? ` ukuran ${size}` : "";
    const msg = `Halo kak, saya mau tanya produk ${productName} (${sku})${sizeText} dari website Ergoo. Bisa dibantu?`;
    return `https://api.whatsapp.com/send?phone=${cfg.waNumber}&text=${encodeURIComponent(msg)}`;
  }

  function getFilteredProducts() {
    let list = allProducts.slice();
    if (state.category !== "all") {
      list = list.filter((p) => p.category === state.category);
    }
    if (state.search.trim()) {
      const q = state.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q)
      );
    }
    if (state.sort === "price-asc") {
      list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    } else if (state.sort === "price-desc") {
      list.sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
    } else if (state.sort === "az") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (state.sort === "za") {
      list.sort((a, b) => b.name.localeCompare(a.name));
    } else {
      list.sort((a, b) => b.popularity - a.popularity);
    }
    return list;
  }

  function populateCategoryDropdown() {
    const catSelect = document.getElementById("categorySelect");
    if (!catSelect) return;
    catSelect.innerHTML = categories
      .map((c) => `<option value="${c.slug}" ${state.category === c.slug ? "selected" : ""}>${c.name}</option>`)
      .join("");
    catSelect.value = state.category;
  }

  function renderProducts() {
    const grid = document.getElementById("productGrid");
    const meta = document.getElementById("catalogMeta");
    const pagination = document.getElementById("paginationBar");
    if (!grid) return;

    const perPage = getPerPage();
    const filtered = getFilteredProducts();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    if (state.page > totalPages) state.page = totalPages;

    const start = (state.page - 1) * perPage;
    const pageItems = filtered.slice(start, start + perPage);

    if (meta) {
      const endNum = Math.min(start + pageItems.length, total);
      meta.textContent = total
        ? `Menampilkan ${start + 1}–${endNum} dari ${total} produk Ergoo`
        : "Tidak ada produk yang cocok dengan pencarianmu.";
    }

    grid.innerHTML = pageItems
      .map((p) => {
        const detailHref = `${basePrefix}produk/?sku=${encodeURIComponent(p.sku)}`;
        return `
      <article class="product-card">
        <a href="${detailHref}" class="product-thumb-wrap">
          <img src="${basePrefix + p.image}" alt="${p.name}" loading="lazy" />
          ${p.badge ? `<span class="badge-tag">${p.badge}</span>` : ""}
        </a>
        <div class="product-body">
          <div class="product-cat">${p.categoryLabel}</div>
          <a href="${detailHref}"><h3 class="product-title">${p.name}</h3></a>
          <div class="product-price">${getCardPriceText(p)}</div>
          <p class="product-spec">${p.spec}</p>
          <div class="product-actions">
            <a href="${p.shopeeUrl}" target="_blank" rel="noopener" class="btn-shopee">${SHOPEE_ICON_SVG}<span>Beli di Shopee</span></a>
            <a href="${buildWaUrl(p.name, p.sku)}" target="_blank" rel="noopener" class="btn-wa-card">${WA_ICON_SVG}<span>Tanya WA</span></a>
          </div>
        </div>
      </article>`;
      })
      .join("");

    if (pagination) {
      if (totalPages <= 1) {
        pagination.innerHTML = "";
        return;
      }
      let html = `<button type="button" class="page-btn" data-page="${state.page - 1}" ${state.page === 1 ? "disabled" : ""}>&lsaquo; Prev</button>`;
      for (let i = 1; i <= totalPages; i++) {
        html += `<button type="button" class="page-btn ${i === state.page ? "active" : ""}" data-page="${i}">${i}</button>`;
      }
      html += `<button type="button" class="page-btn" data-page="${state.page + 1}" ${state.page === totalPages ? "disabled" : ""}>Next &rsaquo;</button>`;
      pagination.innerHTML = html;
      pagination.querySelectorAll(".page-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = Number(btn.dataset.page);
          if (target >= 1 && target <= totalPages) {
            state.page = target;
            renderProducts();
            const sec = document.getElementById("semua-produk");
            if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        });
      });
    }
  }

  function renderProductDetail() {
    const root = document.getElementById("productDetailRoot");
    if (!root) return;
    const skuParam = new URLSearchParams(window.location.search).get("sku") || "CA12";
    const product = allProducts.find((p) => p.sku.toLowerCase() === skuParam.toLowerCase()) || allProducts[0];
    if (!product) return;

    document.title = `${product.name} — ERGOO Official`;
    const crumb = document.getElementById("crumbSku");
    if (crumb) crumb.textContent = product.name;

    const gallery = (product.gallery && product.gallery.length ? product.gallery : [product.image]).map((g) => basePrefix + g);
    const sizes = product.sizes && product.sizes.length ? product.sizes : ["Standar"];
    let selectedSize = sizes[0];

    root.innerHTML = `
      <div>
        <div class="pd-main-img-wrap">
          <img id="pdMainImg" src="${gallery[0]}" alt="${product.name}" />
        </div>
        ${gallery.length > 1 ? `
        <div class="pd-thumbs">
          ${gallery.map((src, i) => `
            <button type="button" class="pd-thumb-btn ${i === 0 ? "active" : ""}" data-src="${src}" aria-label="Foto ${i + 1}">
              <img src="${src}" alt="${product.name} ${i + 1}" />
            </button>
          `).join("")}
        </div>` : ""}
      </div>

      <div>
        <span class="pd-sku-badge">${product.categoryLabel}</span>
        <h1 class="pd-title">${product.name}</h1>
        <div class="pd-price-box">
          <div id="pdPrice" class="pd-price-value">${getSizePriceText(product, selectedSize)}</div>
          <p class="pd-price-note">*Harga dapat berubah sewaktu-waktu, konfirmasi admin untuk harga terbaru.</p>
        </div>
        <p class="pd-desc">${product.description || product.spec}</p>

        <div class="pd-label">Pilih Ukuran / Varian:</div>
        <div class="pd-size-pills" id="pdSizePills">
          ${sizes.map((s, i) => `<button type="button" class="pd-size-btn ${i === 0 ? "active" : ""}" data-size="${s}">${s}</button>`).join("")}
        </div>

        <div class="shopee-meta-list">
          <button id="btnOpenShipping" type="button" class="shopee-meta-row">
            <span class="shopee-meta-icon">${TRUCK_ICON_SVG}</span>
            <span class="shopee-meta-body">
              <span class="shopee-meta-title">
                <span>Pengiriman</span>
                <span class="shopee-meta-chevron">▾</span>
              </span>
              <span class="shopee-meta-sub">Dikirim dari Bantul, DI Yogyakarta · Packing peti triplek</span>
            </span>
          </button>
          <button id="btnOpenWarranty" type="button" class="shopee-meta-row">
            <span class="shopee-meta-icon">${SHIELD_ICON_SVG}</span>
            <span class="shopee-meta-body">
              <span class="shopee-meta-title">
                <span>Garansi Kepuasan</span>
                <span class="shopee-meta-chevron">▾</span>
              </span>
              <span class="shopee-meta-sub">Free Retur 100% · Tanpa Video Unboxing · Full Refund</span>
            </span>
          </button>
        </div>

        <table class="pd-spec-table">
          <tbody>
            <tr><th>Material</th><td>${product.material || "Plywood Grade A"}</td></tr>
            <tr><th>Finishing</th><td>${product.finish || "Vernis Halus Anti-Jamur"}</td></tr>
            <tr><th>Pemasangan</th><td>${product.mount || "Paku & Penyangkut Disediakan"}</td></tr>
            <tr><th>Dikirim Dari</th><td>Bantul, DI Yogyakarta, Indonesia</td></tr>
          </tbody>
        </table>

        <div class="pd-cta-row" style="margin-top:16px; margin-bottom:0;">
          <a href="${product.shopeeUrl}" target="_blank" rel="noopener" class="btn-shopee" style="padding:12px 14px; font-size:13.5px;">${SHOPEE_ICON_SVG}<span>Beli di Shopee</span></a>
          <a id="pdWaBtn" href="${buildWaUrl(product.name, product.sku, selectedSize)}" target="_blank" rel="noopener" class="btn-wa-card" style="padding:12px 14px; font-size:13.5px;">${WA_ICON_SVG}<span>Tanya via WhatsApp</span></a>
        </div>
      </div>
    `;

    root.querySelectorAll(".pd-thumb-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mainImg = document.getElementById("pdMainImg");
        if (mainImg) mainImg.src = btn.dataset.src;
        root.querySelectorAll(".pd-thumb-btn").forEach((b) => b.classList.toggle("active", b === btn));
      });
    });

    root.querySelectorAll(".pd-size-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedSize = btn.dataset.size;
        root.querySelectorAll(".pd-size-btn").forEach((b) => b.classList.toggle("active", b === btn));
        const priceEl = document.getElementById("pdPrice");
        if (priceEl) priceEl.textContent = getSizePriceText(product, selectedSize);
        const waBtn = document.getElementById("pdWaBtn");
        if (waBtn) waBtn.href = buildWaUrl(product.name, product.sku, selectedSize);
      });
    });

    const shippingModal = document.getElementById("shippingModal");
    const warrantyModal = document.getElementById("warrantyModal");
    const openModal = (m) => {
      if (!m) return;
      m.classList.add("open");
      m.setAttribute("aria-hidden", "false");
    };
    const closeModal = (m) => {
      if (!m) return;
      m.classList.remove("open");
      m.setAttribute("aria-hidden", "true");
    };

    const btnOpenShipping = document.getElementById("btnOpenShipping");
    const btnOpenWarranty = document.getElementById("btnOpenWarranty");
    const btnCloseShipping = document.getElementById("shippingModalClose");
    const btnCloseWarranty = document.getElementById("warrantyModalClose");
    if (btnOpenShipping) btnOpenShipping.addEventListener("click", () => openModal(shippingModal));
    if (btnOpenWarranty) btnOpenWarranty.addEventListener("click", () => openModal(warrantyModal));
    if (btnCloseShipping) btnCloseShipping.addEventListener("click", () => closeModal(shippingModal));
    if (btnCloseWarranty) btnCloseWarranty.addEventListener("click", () => closeModal(warrantyModal));
    [shippingModal, warrantyModal].forEach((m) => {
      if (!m) return;
      m.addEventListener("click", (e) => {
        if (e.target === m) closeModal(m);
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal(shippingModal);
        closeModal(warrantyModal);
      }
    });

    const revWrap = document.getElementById("reviewsContainer");
    if (revWrap) {
      if (product.reviews && product.reviews.length) {
        revWrap.innerHTML = `<div class="pd-review-grid">` + product.reviews.map((r) => `
          <div class="pd-review-card">
            <div class="pd-review-head">
              <span class="pd-review-author">${r.author}</span>
              <span class="pd-review-stars" aria-label="5 bintang">★★★★★</span>
            </div>
            ${(r.variant || r.date) ? `<div class="pd-review-meta">${[r.variant, r.date].filter(Boolean).join(" &middot; ")}</div>` : ""}
            ${r.comment ? `<p style="margin:0; color:var(--text-main); line-height:1.45;">${r.comment}</p>` : ""}
            ${r.photos && r.photos.length ? `
              <div class="pd-review-photos">
                ${r.photos.map((ph, idx) => `<a href="${basePrefix + ph}" target="_blank" rel="noopener" aria-label="Foto ulasan ${idx + 1}"><img src="${basePrefix + ph}" alt="Foto ulasan ${product.name}" loading="lazy" /></a>`).join("")}
              </div>` : ""}
          </div>`).join("") + `</div>
          <div style="margin-top:14px; text-align:right;">
            <a href="${product.shopeeUrl}" target="_blank" rel="noopener" class="btn-shopee" style="padding:10px 16px;">${SHOPEE_ICON_SVG}<span>Lihat Ulasan Lainnya di Shopee</span></a>
          </div>`;
      } else {
        revWrap.innerHTML = `
          <div class="pd-review-empty">
            <span>Ulasan lengkap pembeli terverifikasi untuk <strong>${product.name}</strong> dapat dilihat langsung di halaman produk Shopee Official kami.</span>
            <a href="${product.shopeeUrl}" target="_blank" rel="noopener" class="btn-shopee" style="padding:10px 16px;">${SHOPEE_ICON_SVG}<span>Lihat Ulasan di Shopee</span></a>
          </div>`;
      }
    }
  }

  // Category dropdown + Search + Sort
  const catSelect = document.getElementById("categorySelect");
  if (catSelect) {
    populateCategoryDropdown();
    catSelect.addEventListener("change", (e) => {
      state.category = e.target.value;
      state.page = 1;
      renderProducts();
    });
  }

  document.querySelectorAll("[data-select-cat]").forEach((el) => {
    el.addEventListener("click", (e) => {
      const cat = el.dataset.selectCat;
      const grid = document.getElementById("productGrid");
      if (grid && cat) {
        e.preventDefault();
        state.category = cat;
        state.page = 1;
        if (catSelect) catSelect.value = cat;
        renderProducts();
        const target = document.getElementById("semua-produk");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  const searchInput = document.getElementById("searchInput");
  const searchModal = document.getElementById("searchModal");
  const openSearchModalBtn = document.getElementById("openSearchModalBtn");
  const searchModalClose = document.getElementById("searchModalClose");
  const applySearchBtn = document.getElementById("applySearchBtn");
  const clearSearchBtn = document.getElementById("clearSearchBtn");

  function syncSearchIndicator() {
    if (openSearchModalBtn) {
      openSearchModalBtn.classList.toggle("has-query", Boolean(state.search.trim()));
    }
  }
  function openSearchModal() {
    if (!searchModal) return;
    searchModal.classList.add("open");
    searchModal.setAttribute("aria-hidden", "false");
    if (searchInput) setTimeout(() => searchInput.focus(), 50);
  }
  function closeSearchModal() {
    if (!searchModal) return;
    searchModal.classList.remove("open");
    searchModal.setAttribute("aria-hidden", "true");
  }

  if (openSearchModalBtn) openSearchModalBtn.addEventListener("click", openSearchModal);
  if (searchModalClose) searchModalClose.addEventListener("click", closeSearchModal);
  if (applySearchBtn) applySearchBtn.addEventListener("click", closeSearchModal);
  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      state.search = "";
      state.page = 1;
      syncSearchIndicator();
      renderProducts();
      closeSearchModal();
    });
  }
  if (searchModal) {
    searchModal.addEventListener("click", (e) => {
      if (e.target === searchModal) closeSearchModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeSearchModal();
    });
  }
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      state.page = 1;
      syncSearchIndicator();
      renderProducts();
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        closeSearchModal();
      }
    });
  }

  const sortSelect = document.getElementById("sortSelect");
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      state.sort = e.target.value;
      state.page = 1;
      renderProducts();
    });
  }

  // Sticky header scroll behavior on Hero pages
  const header = document.getElementById("siteHeader");
  if (header && header.classList.contains("over-hero")) {
    const onScroll = () => {
      if (window.scrollY > 40) header.classList.add("scrolled");
      else header.classList.remove("scrolled");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Hero Carousel
  const track = document.getElementById("heroTrack");
  const dotsWrap = document.getElementById("heroDots");
  const prevBtn = document.getElementById("heroPrev");
  const nextBtn = document.getElementById("heroNext");
  if (track && dotsWrap) {
    const slides = track.querySelectorAll(".hero-slide");
    const totalSlides = slides.length;
    let current = 0;
    let timer = null;

    function goToSlide(idx) {
      current = (idx + totalSlides) % totalSlides;
      track.style.transform = `translateX(-${current * 100}%)`;
      dotsWrap.querySelectorAll(".hero-dot").forEach((d, i) => {
        d.classList.toggle("active", i === current);
      });
    }

    function startAuto() {
      stopAuto();
      timer = setInterval(() => goToSlide(current + 1), 5000);
    }

    function stopAuto() {
      if (timer) clearInterval(timer);
    }

    if (prevBtn) prevBtn.addEventListener("click", () => { goToSlide(current - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener("click", () => { goToSlide(current + 1); startAuto(); });
    dotsWrap.querySelectorAll(".hero-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        goToSlide(Number(dot.dataset.slide));
        startAuto();
      });
    });

    const carousel = document.getElementById("heroCarousel");
    if (carousel) {
      carousel.addEventListener("mouseenter", stopAuto);
      carousel.addEventListener("mouseleave", startAuto);
    }
    startAuto();
  }

  // Mobile Hamburger Menu Drawer
  const menuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileNavDrawer");
  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2-Pill Tabs: Kenapa Memilih ERGOO?
  const whyTabs = document.querySelectorAll(".why-tab-btn");
  const panelKeunggulan = document.getElementById("whyPanelKeunggulan");
  const panelGaransi = document.getElementById("whyPanelGaransi");
  if (whyTabs.length && panelKeunggulan && panelGaransi) {
    whyTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.whyTab;
        whyTabs.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", isActive ? "true" : "false");
        });
        panelKeunggulan.classList.toggle("active", target === "keunggulan");
        panelGaransi.classList.toggle("active", target === "garansi");
      });
    });
  }

  // Homepage FAQ Accordion
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      if (!item) return;
      const isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      const icon = btn.querySelector(".faq-icon");
      if (icon) icon.textContent = isOpen ? "−" : "+";
    });
  });

  if (pageMode === "product-detail") {
    renderProductDetail();
  } else {
    renderProducts();
    window.addEventListener("resize", renderProducts);
  }
})();
