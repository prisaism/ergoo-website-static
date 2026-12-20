(function () {
  const cfg = window.ERGOO_CONFIG || {};
  const allProducts = window.ERGOO_PRODUCTS || [];
  const categories = window.ERGOO_CATEGORIES || [];
  const perPage = cfg.perPage || 10;

  // Detect relative base path ('./' on Home, '../' on /katalog/)
  const basePrefix = document.body.dataset.base || "";

  let state = {
    category: new URLSearchParams(window.location.search).get("kategori") || "all",
    search: "",
    sort: "popular",
    page: 1
  };

  // Fallback mapping for small SKUs without dedicated photo folder
  const FALLBACK_IMG = {
    KS: "assets/img/products/tc1.webp",
    CN: "assets/img/products/nr4.webp",
    WQ: "assets/img/products/hdg.webp",
    CT1: "assets/img/products/tc1.webp",
    GKJ: "assets/img/products/aw.webp",
    BR1: "assets/img/products/tc1.webp",
    WAS1: "assets/img/products/aw.webp"
  };

  function getImgSrc(product) {
    const rel = FALLBACK_IMG[product.sku] || product.image;
    return basePrefix + rel;
  }

  function buildWaUrl(productName, sku) {
    const msg = `Halo kak, saya mau tanya produk ${productName} (${sku}) dari website Ergoo. Bisa dibantu?`;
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
    if (state.sort === "az") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (state.sort === "za") {
      list.sort((a, b) => b.name.localeCompare(a.name));
    } else {
      list.sort((a, b) => b.popularity - a.popularity);
    }
    return list;
  }

  function renderFilterPills() {
    const wrap = document.getElementById("filterPills");
    if (!wrap) return;
    wrap.innerHTML = categories
      .map(
        (c) =>
          `<button type="button" class="filter-pill ${state.category === c.slug ? "active" : ""}" data-cat="${c.slug}">${c.name}</button>`
      )
      .join("");
    wrap.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.cat;
        state.page = 1;
        renderAll();
      });
    });
  }

  function renderProducts() {
    const grid = document.getElementById("productGrid");
    const meta = document.getElementById("catalogMeta");
    const pagination = document.getElementById("paginationBar");
    if (!grid) return;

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
      .map(
        (p) => `
      <article class="product-card">
        <a href="${p.shopeeUrl}" target="_blank" rel="noopener" class="product-thumb-wrap">
          <img src="${getImgSrc(p)}" alt="${p.name}" loading="lazy" />
          <span class="badge-sku">${p.sku}</span>
          ${p.badge ? `<span class="badge-tag">${p.badge}</span>` : ""}
        </a>
        <div class="product-body">
          <div class="product-cat">${p.categoryLabel}</div>
          <h3 class="product-title">${p.name}</h3>
          <p class="product-spec">${p.spec}</p>
          <div class="product-actions">
            <a href="${p.shopeeUrl}" target="_blank" rel="noopener" class="btn-shopee">Lihat di Shopee</a>
            <a href="${buildWaUrl(p.name, p.sku)}" target="_blank" rel="noopener" class="btn-wa-card">Tanya WA</a>
          </div>
        </div>
      </article>`
      )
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

  function renderAll() {
    renderFilterPills();
    renderProducts();
  }

  // Category cards on Home Page click -> filter & scroll
  document.querySelectorAll("[data-select-cat]").forEach((el) => {
    el.addEventListener("click", (e) => {
      const cat = el.dataset.selectCat;
      const grid = document.getElementById("productGrid");
      if (grid && cat) {
        e.preventDefault();
        state.category = cat;
        state.page = 1;
        renderAll();
        const target = document.getElementById("semua-produk");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      state.page = 1;
      renderProducts();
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

  // Benefit & Quality Tabs (LP Malaysia pattern)
  document.querySelectorAll(".info-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.tab;
      document.querySelectorAll(".info-tab-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      document.querySelectorAll(".tab-panel").forEach((panel) => {
        panel.classList.toggle("active", panel.id === targetId);
      });
    });
  });

  renderAll();
})();
