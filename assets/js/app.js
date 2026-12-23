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

  function trackMeta(eventName, params) {
    if (typeof window.fbq === "function") {
      window.fbq("track", eventName, params);
    }
  }

  function trackMetaCustom(eventName, params) {
    if (typeof window.fbq === "function") {
      window.fbq("trackCustom", eventName, params);
    }
  }

  function getSizePriceNumber(product, size) {
    const map = product.sizePrices || {};
    const val = typeof map[size] === "number" ? map[size] : product.price;
    return typeof val === "number" && isFinite(val) ? val : 0;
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
            <a href="${p.shopeeUrl}" target="_blank" rel="noopener" class="btn-shopee" data-track-type="product-shopee" data-sku="${p.sku}" data-name="${p.name.replace(/"/g, '&quot;')}" data-price="${typeof p.price === 'number' ? p.price : 0}">${SHOPEE_ICON_SVG}<span>Beli di Shopee</span></a>
            <a href="${buildWaUrl(p.name, p.sku)}" target="_blank" rel="noopener" class="btn-wa-card" data-track-type="product-wa" data-sku="${p.sku}" data-name="${p.name.replace(/"/g, '&quot;')}" data-price="${typeof p.price === 'number' ? p.price : 0}">${WA_ICON_SVG}<span>Tanya WA</span></a>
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
    const crumbCat = document.getElementById("crumbCategory");
    if (crumbCat) {
      crumbCat.textContent = product.categoryLabel || "Katalog";
      crumbCat.href = product.category
        ? `${basePrefix}katalog/?kategori=${encodeURIComponent(product.category)}`
        : `${basePrefix}katalog/`;
    }
    const crumb = document.getElementById("crumbSku");
    if (crumb) crumb.textContent = product.name;

    const gallery = (product.gallery && product.gallery.length ? product.gallery : [product.image]).map((g) => basePrefix + g);
    const hasTwoLevels =
      Array.isArray(product.variant1Options) &&
      product.variant1Options.length > 0 &&
      Array.isArray(product.variant2Options) &&
      product.variant2Options.length > 0;
    const sizes = product.sizes && product.sizes.length ? product.sizes : ["Standar"];
    let selectedSize = !hasTwoLevels && sizes.length === 1 ? sizes[0] : "";
    let selectedV1 = "";
    let selectedV2 = "";

    function getCurrentVariantLabel() {
      if (hasTwoLevels) {
        return [selectedV1, selectedV2].filter(Boolean).join(" · ");
      }
      return selectedSize;
    }

    function getCurrentPriceNumber() {
      if (hasTwoLevels) {
        const vp = product.variantPrices || {};
        if (selectedV1 && selectedV2) {
          const key = `${selectedV1}|${selectedV2}`;
          if (typeof vp[key] === "number" && isFinite(vp[key])) return vp[key];
        }
        return typeof product.price === "number" && isFinite(product.price) ? product.price : 0;
      }
      return selectedSize
        ? getSizePriceNumber(product, selectedSize)
        : typeof product.price === "number" && isFinite(product.price)
          ? product.price
          : 0;
    }

    function getCurrentPriceText() {
      if (hasTwoLevels) {
        const vp = product.variantPrices || {};
        if (selectedV1 && selectedV2) {
          const exact = vp[`${selectedV1}|${selectedV2}`];
          if (typeof exact === "number" && isFinite(exact)) return formatRupiah(exact);
        }
        if (selectedV1) {
          const vals = product.variant2Options
            .map((v2) => vp[`${selectedV1}|${v2}`])
            .filter((n) => typeof n === "number" && isFinite(n));
          if (vals.length) {
            const min = Math.min(...vals);
            const max = Math.max(...vals);
            return max > min ? `${formatRupiah(min)} – ${formatRupiah(max)}` : formatRupiah(min);
          }
        }
        if (typeof product.price === "number") {
          if (typeof product.priceMax === "number" && product.priceMax > product.price) {
            return `${formatRupiah(product.price)} – ${formatRupiah(product.priceMax)}`;
          }
          return formatRupiah(product.price);
        }
        return "Tanya Admin untuk harga";
      }

      if (selectedSize) {
        return getSizePriceText(product, selectedSize);
      }
      if (typeof product.price === "number") {
        if (typeof product.priceMax === "number" && product.priceMax > product.price) {
          return `${formatRupiah(product.price)} – ${formatRupiah(product.priceMax)}`;
        }
        return formatRupiah(product.price);
      }
      return "Tanya Admin untuk harga";
    }

    trackMeta("ViewContent", {
      content_ids: [product.sku],
      content_name: product.name,
      content_category: product.categoryLabel || product.category || "",
      content_type: "product",
      currency: "IDR",
      value: getCurrentPriceNumber()
    });

    root.innerHTML = `
      <div class="pd-col-left">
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

      <div class="pd-col-right">
        <h1 class="pd-title">${product.name}</h1>
        <div class="pd-stats-row">
          ${product.rating || product.reviewCount || product.soldCount ? `
            <a href="#testimoni" class="pd-stat-rating">
              <span class="pd-stat-score">${product.rating || "5.0"}</span>
              <span class="pd-stat-stars" aria-label="Rating ${product.rating || "5.0"} dari 5">&#9733;&#9733;&#9733;&#9733;&#9733;</span>
            </a>
            <span class="pd-stat-sep" aria-hidden="true"></span>
            <a href="#testimoni" class="pd-stat-item"><strong>${product.reviewCount || "0"}</strong> Penilaian</a>
            <span class="pd-stat-sep" aria-hidden="true"></span>
            <span class="pd-stat-item"><strong>${product.soldCount || "0"}</strong> Terjual di Shopee</span>
          ` : `<span class="pd-stat-item">Official ERGOO &middot; Shopee @ergoo.yk</span>`}
        </div>
        <div class="pd-price-box">
          <div id="pdPrice" class="pd-price-value">${getCurrentPriceText()}</div>
          <p class="pd-price-note">*Harga dapat berubah sewaktu-waktu, konfirmasi admin untuk harga terbaru.</p>
        </div>

        <div class="shopee-meta-list" style="margin-bottom:16px;">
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

        ${hasTwoLevels ? `
        <div class="pd-variant-grid">
          <div>
            <span class="pd-label">${product.variant1Label || "Pilih Motif"}</span>
            <div class="pd-dropdown" data-dd="v1">
              <button type="button" class="pd-dropdown-trigger is-placeholder" aria-haspopup="listbox" aria-expanded="false">
                <span class="pd-dropdown-value">${product.variant1Label || "Pilih Motif"}</span>
                <svg class="pd-dropdown-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
              <div class="pd-dropdown-menu" role="listbox">
                ${product.variant1Options.map((opt) => `<button type="button" class="pd-dropdown-option" role="option" data-value="${opt.replace(/"/g, '&quot;')}">${opt}</button>`).join("")}
              </div>
            </div>
          </div>
          <div>
            <span class="pd-label">${product.variant2Label || "Pilih Ukuran"}</span>
            <div class="pd-dropdown" data-dd="v2">
              <button type="button" class="pd-dropdown-trigger is-placeholder" aria-haspopup="listbox" aria-expanded="false">
                <span class="pd-dropdown-value">${product.variant2Label || "Pilih Ukuran"}</span>
                <svg class="pd-dropdown-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
              <div class="pd-dropdown-menu" role="listbox">
                ${product.variant2Options.map((opt) => `<button type="button" class="pd-dropdown-option" role="option" data-value="${opt.replace(/"/g, '&quot;')}">${opt}</button>`).join("")}
              </div>
            </div>
          </div>
        </div>` : `
        <div class="pd-variant-single">
          <span class="pd-label">${product.variantLabel || "Pilih Ukuran"}</span>
          <div class="pd-dropdown" data-dd="size">
            <button type="button" class="pd-dropdown-trigger ${selectedSize ? "" : "is-placeholder"}" aria-haspopup="listbox" aria-expanded="false">
              <span class="pd-dropdown-value">${selectedSize || product.variantLabel || "Pilih Ukuran"}</span>
              <svg class="pd-dropdown-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
            <div class="pd-dropdown-menu" role="listbox">
              ${sizes.map((s) => `<button type="button" class="pd-dropdown-option ${selectedSize === s ? "active" : ""}" role="option" data-value="${s.replace(/"/g, '&quot;')}">${s}</button>`).join("")}
            </div>
          </div>
        </div>`}

        <div class="pd-cta-row">
          <a id="pdWaBtn" href="${buildWaUrl(product.name, product.sku, getCurrentVariantLabel())}" target="_blank" rel="noopener" class="btn-wa-card" data-track-type="product-wa" data-sku="${product.sku}" data-name="${product.name.replace(/"/g, '&quot;')}" data-size="${getCurrentVariantLabel()}" data-price="${getCurrentPriceNumber()}">${WA_ICON_SVG}<span>Tanya via WhatsApp</span></a>
          <a id="pdShopeeBtn" href="${product.shopeeUrl}" target="_blank" rel="noopener" class="btn-shopee" data-track-type="product-shopee" data-sku="${product.sku}" data-name="${product.name.replace(/"/g, '&quot;')}" data-size="${getCurrentVariantLabel()}" data-price="${getCurrentPriceNumber()}">${SHOPEE_ICON_SVG}<span>Beli di Shopee</span></a>
        </div>
      </div>
    `;

    const detailsBelow = document.getElementById("productDetailsBelow");
    if (detailsBelow) {
      detailsBelow.innerHTML = `
        <div class="pd-detail-card pd-tabs-card">
          <div class="pd-tab-nav" role="tablist" aria-label="Detail Produk ERGOO">
            <button type="button" class="pd-tab-btn active" role="tab" aria-selected="true" data-pd-tab="spec">Spesifikasi Produk</button>
            <button type="button" class="pd-tab-btn" role="tab" aria-selected="false" data-pd-tab="desc">Deskripsi Produk</button>
            <button type="button" class="pd-tab-btn" role="tab" aria-selected="false" data-pd-tab="why">Kenapa ERGOO</button>
            <button type="button" class="pd-tab-btn" role="tab" aria-selected="false" data-pd-tab="qc">Standar Kualitas</button>
          </div>

          <div class="pd-tab-panel active" role="tabpanel" data-pd-panel="spec">
            <table class="pd-spec-table">
              <tbody>
                <tr><th>Kategori</th><td>${product.categoryLabel || "-"}</td></tr>
                <tr><th>Material</th><td>${product.material || "Plywood Grade A"}</td></tr>
                <tr><th>Finishing</th><td>${product.finish || "Vernis Halus Anti-Jamur"}</td></tr>
                <tr><th>Pemasangan</th><td>${product.mount || "Paku & Penyangkut Disediakan"}</td></tr>
                <tr><th>Dikirim Dari</th><td>Bantul, DI Yogyakarta, Indonesia</td></tr>
              </tbody>
            </table>
          </div>

          <div class="pd-tab-panel" role="tabpanel" data-pd-panel="desc">
            <p class="pd-desc-body">${product.description || product.spec}</p>
          </div>

          <div class="pd-tab-panel" role="tabpanel" data-pd-panel="why">
            <table class="pd-spec-table pd-spec-table--wide">
              <tbody>
                <tr><th>Official Shopee Mall</th><td>Toko resmi terverifikasi dengan jaminan produk 100% original ERGOO</td></tr>
                <tr><th>Terjual 4.000+ Sejak 2019</th><td>Dipercaya ribuan keluarga Indonesia mempercantik ruang rumah</td></tr>
                <tr><th>Standar Kualitas Ketat</th><td>Potongan presisi, permukaan halus, dan lolos 4 tahap QC sebelum kirim</td></tr>
                <tr><th>Packing Aman Peti Kayu</th><td>Pelindung peti triplek berlapis untuk pengiriman ke seluruh Indonesia</td></tr>
              </tbody>
            </table>
          </div>

          <div class="pd-tab-panel" role="tabpanel" data-pd-panel="qc">
            <table class="pd-spec-table pd-spec-table--wide">
              <tbody>
                <tr><th>Potongan Rapi &amp; Detail</th><td>Setiap lengkuk huruf khat dipotong laser-cut presisi</td></tr>
                <tr><th>Cat / Vernis Anti-Jamur</th><td>Seluruh permukaan dilapisi cat atau vernis pelindung</td></tr>
                <tr><th>Permukaan Depan Halus</th><td>Bagian depan papan &amp; huruf terasa rata dan mulus</td></tr>
                <tr><th>Bebas Goresan (QC)</th><td>Lolos pengecekan visual tanpa lecet sebelum packing peti</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `;

      detailsBelow.querySelectorAll(".pd-tab-btn").forEach((tabBtn) => {
        tabBtn.addEventListener("click", () => {
          const target = tabBtn.dataset.pdTab;
          detailsBelow.querySelectorAll(".pd-tab-btn").forEach((b) => {
            const active = b === tabBtn;
            b.classList.toggle("active", active);
            b.setAttribute("aria-selected", active ? "true" : "false");
          });
          detailsBelow.querySelectorAll(".pd-tab-panel").forEach((p) => {
            p.classList.toggle("active", p.dataset.pdPanel === target);
          });
        });
      });
    }

    function setMainImage(src) {
      const mainImg = document.getElementById("pdMainImg");
      if (mainImg && src) mainImg.src = src;
      root.querySelectorAll(".pd-thumb-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.src === src);
      });
    }

    const lightboxImages = [];
    gallery.forEach((src) => {
      if (src && !lightboxImages.includes(src)) lightboxImages.push(src);
    });
    [product.variant1Images, product.variantImages].forEach((map) => {
      if (!map) return;
      Object.values(map).forEach((rel) => {
        const full = basePrefix + rel;
        if (rel && !lightboxImages.includes(full)) lightboxImages.push(full);
      });
    });

    let lbEl = document.getElementById("pdLightbox");
    if (!lbEl) {
      lbEl = document.createElement("div");
      lbEl.id = "pdLightbox";
      lbEl.className = "pd-lightbox";
      lbEl.setAttribute("role", "dialog");
      lbEl.setAttribute("aria-modal", "true");
      lbEl.setAttribute("aria-label", "Galeri Foto Produk");
      document.body.appendChild(lbEl);
    }

    lbEl.innerHTML = `
      <div class="pd-lb-dialog">
        <button type="button" id="pdLbClose" class="pd-lb-close" aria-label="Tutup Galeri">&times;</button>
        <div class="pd-lb-stage">
          <button type="button" id="pdLbPrev" class="pd-lb-nav pd-lb-prev" aria-label="Foto Sebelumnya">&lsaquo;</button>
          <img id="pdLbImg" src="${lightboxImages[0] || ""}" alt="${product.name}" />
          <button type="button" id="pdLbNext" class="pd-lb-nav pd-lb-next" aria-label="Foto Berikutnya">&rsaquo;</button>
          <div id="pdLbCounter" class="pd-lb-counter">1 / ${lightboxImages.length}</div>
        </div>
        <aside class="pd-lb-sidebar">
          <h3 class="pd-lb-title">${product.name}</h3>
          <p class="pd-lb-sub">Pilih foto produk &amp; varian (${lightboxImages.length} foto)</p>
          <div class="pd-lb-grid">
            ${lightboxImages
              .map(
                (src, idx) => `
              <button type="button" class="pd-lb-thumb ${idx === 0 ? "active" : ""}" data-lb-idx="${idx}" aria-label="Lihat foto ${idx + 1}">
                <img src="${src}" alt="${product.name} ${idx + 1}" loading="lazy" />
              </button>`
              )
              .join("")}
          </div>
        </aside>
      </div>
    `;

    let lbActiveList = lightboxImages.slice();
    let lbIndex = 0;

    function setLightboxIndex(idx) {
      if (!lbActiveList.length) return;
      lbIndex = ((idx % lbActiveList.length) + lbActiveList.length) % lbActiveList.length;
      const lbImg = document.getElementById("pdLbImg");
      const lbCounter = document.getElementById("pdLbCounter");
      if (lbImg) lbImg.src = lbActiveList[lbIndex];
      if (lbCounter) lbCounter.textContent = `${lbIndex + 1} / ${lbActiveList.length}`;
      lbEl.querySelectorAll(".pd-lb-thumb").forEach((b, i) => {
        const isActive = i === lbIndex;
        b.classList.toggle("active", isActive);
        if (isActive) b.scrollIntoView({ block: "nearest", inline: "nearest" });
      });
    }

    function openLightboxWithList(list, targetSrc, titleText, subText) {
      if (!list || !list.length) return;
      lbActiveList = list;
      const titleEl = lbEl.querySelector(".pd-lb-title");
      const subEl = lbEl.querySelector(".pd-lb-sub");
      const gridEl = lbEl.querySelector(".pd-lb-grid");
      if (titleEl) titleEl.textContent = titleText || product.name;
      if (subEl) subEl.textContent = subText || `(${list.length} foto)`;
      if (gridEl) {
        gridEl.innerHTML = list
          .map(
            (src, idx) => `
          <button type="button" class="pd-lb-thumb" data-lb-idx="${idx}" aria-label="Lihat foto ${idx + 1}">
            <img src="${src}" alt="${titleText || product.name} ${idx + 1}" loading="lazy" />
          </button>`
          )
          .join("");
        gridEl.querySelectorAll(".pd-lb-thumb").forEach((btn) => {
          btn.addEventListener("click", () => {
            setLightboxIndex(Number(btn.dataset.lbIdx));
          });
        });
      }
      const idx = lbActiveList.indexOf(targetSrc);
      setLightboxIndex(idx >= 0 ? idx : 0);
      lbEl.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    function openLightbox(targetSrc) {
      openLightboxWithList(
        lightboxImages,
        targetSrc,
        product.name,
        `Pilih foto produk & varian (${lightboxImages.length} foto)`
      );
    }

    function closeLightbox() {
      lbEl.classList.remove("open");
      document.body.style.overflow = "";
    }

    const mainImgWrap = root.querySelector(".pd-main-img-wrap");
    if (mainImgWrap) {
      mainImgWrap.addEventListener("click", () => {
        const mainImg = document.getElementById("pdMainImg");
        openLightbox(mainImg ? mainImg.getAttribute("src") : lightboxImages[0]);
      });
    }

    root.querySelectorAll(".pd-thumb-btn").forEach((btn) => {
      btn.addEventListener("mouseenter", () => {
        setMainImage(btn.dataset.src);
      });
      btn.addEventListener("click", () => {
        setMainImage(btn.dataset.src);
        openLightbox(btn.dataset.src);
      });
    });

    lbEl.querySelectorAll(".pd-lb-thumb").forEach((btn) => {
      btn.addEventListener("click", () => {
        setLightboxIndex(Number(btn.dataset.lbIdx));
      });
    });
    const lbPrev = document.getElementById("pdLbPrev");
    const lbNext = document.getElementById("pdLbNext");
    const lbClose = document.getElementById("pdLbClose");
    if (lbPrev) lbPrev.addEventListener("click", () => setLightboxIndex(lbIndex - 1));
    if (lbNext) lbNext.addEventListener("click", () => setLightboxIndex(lbIndex + 1));
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    lbEl.addEventListener("click", (e) => {
      if (e.target === lbEl) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (!lbEl.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") setLightboxIndex(lbIndex - 1);
      else if (e.key === "ArrowRight") setLightboxIndex(lbIndex + 1);
    });

    function syncVariantUi() {
      const priceEl = document.getElementById("pdPrice");
      if (priceEl) priceEl.textContent = getCurrentPriceText();
      const variantLabel = getCurrentVariantLabel();
      const priceNum = getCurrentPriceNumber();
      const waBtn = document.getElementById("pdWaBtn");
      if (waBtn) {
        waBtn.href = buildWaUrl(product.name, product.sku, variantLabel);
        waBtn.dataset.size = variantLabel;
        waBtn.dataset.price = String(priceNum);
      }
      const shopeeBtn = document.getElementById("pdShopeeBtn");
      if (shopeeBtn) {
        shopeeBtn.dataset.size = variantLabel;
        shopeeBtn.dataset.price = String(priceNum);
      }
    }

    function closeAllDropdowns(exceptEl) {
      root.querySelectorAll(".pd-dropdown.open").forEach((dd) => {
        if (dd !== exceptEl) {
          dd.classList.remove("open");
          const trig = dd.querySelector(".pd-dropdown-trigger");
          if (trig) trig.setAttribute("aria-expanded", "false");
        }
      });
      const revDd = document.getElementById("pdRevStarDropdown");
      if (revDd && revDd !== exceptEl && revDd.classList.contains("open")) {
        revDd.classList.remove("open");
        const revTrig = revDd.querySelector(".pd-rev-dropdown-trigger");
        if (revTrig) revTrig.setAttribute("aria-expanded", "false");
      }
    }

    function syncV2Availability() {
      if (!hasTwoLevels || !product.variantPrices) return;
      const v2Dd = root.querySelector('.pd-dropdown[data-dd="v2"]');
      if (!v2Dd) return;
      const vp = product.variantPrices;
      v2Dd.querySelectorAll(".pd-dropdown-option").forEach((opt) => {
        if (!selectedV1) {
          opt.style.display = "";
          return;
        }
        const key = `${selectedV1}|${opt.dataset.value}`;
        opt.style.display = typeof vp[key] === "number" ? "" : "none";
      });
      if (selectedV1 && selectedV2 && typeof vp[`${selectedV1}|${selectedV2}`] !== "number") {
        selectedV2 = "";
        v2Dd.querySelectorAll(".pd-dropdown-option").forEach((o) => o.classList.remove("active"));
        const v2ValSpan = v2Dd.querySelector(".pd-dropdown-value");
        const v2Trig = v2Dd.querySelector(".pd-dropdown-trigger");
        if (v2ValSpan) v2ValSpan.textContent = product.variant2Label || "Pilih Ukuran";
        if (v2Trig) v2Trig.classList.add("is-placeholder");
      }
    }

    root.querySelectorAll(".pd-dropdown").forEach((dd) => {
      const trigger = dd.querySelector(".pd-dropdown-trigger");
      const valSpan = dd.querySelector(".pd-dropdown-value");
      const kind = dd.dataset.dd;
      if (trigger) {
        trigger.addEventListener("click", (e) => {
          e.stopPropagation();
          const willOpen = !dd.classList.contains("open");
          closeAllDropdowns(dd);
          dd.classList.toggle("open", willOpen);
          trigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
        });
      }
      dd.querySelectorAll(".pd-dropdown-option").forEach((optBtn) => {
        optBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const val = optBtn.dataset.value;
          dd.querySelectorAll(".pd-dropdown-option").forEach((o) => o.classList.toggle("active", o === optBtn));
          if (valSpan) valSpan.textContent = val;
          if (trigger) trigger.classList.remove("is-placeholder");
          closeAllDropdowns(null);

          if (kind === "v1") {
            selectedV1 = val;
            if (product.variant1Images && product.variant1Images[selectedV1]) {
              setMainImage(basePrefix + product.variant1Images[selectedV1]);
            }
            syncV2Availability();
          } else if (kind === "v2") {
            selectedV2 = val;
          } else if (kind === "size") {
            selectedSize = val;
            if (product.variantImages && product.variantImages[selectedSize]) {
              setMainImage(basePrefix + product.variantImages[selectedSize]);
            }
          }
          syncVariantUi();
        });
      });
    });

    document.addEventListener("click", () => closeAllDropdowns(null));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllDropdowns(null);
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
        const REVIEWS_PER_PAGE = 10;
        const allReviews = product.reviews;
        const count5 = allReviews.filter((r) => (typeof r.stars === "number" ? Math.round(r.stars) : 5) === 5).length;
        const count4 = allReviews.filter((r) => (typeof r.stars === "number" ? Math.round(r.stars) : 5) === 4).length;
        const commentCount = allReviews.filter((r) => r.comment && r.comment.trim().length > 0).length;
        const mediaCount = allReviews.filter((r) => r.photos && r.photos.length > 0).length;
        const displayScore =
          product.rating ||
          (
            allReviews.reduce((sum, r) => sum + (typeof r.stars === "number" ? r.stars : 5), 0) /
            allReviews.length
          ).toFixed(1);
        let revFilter = "all";
        let revPage = 1;

        function renderReviewsList() {
          let filtered = allReviews;
          if (revFilter === "5") {
            filtered = allReviews.filter((r) => (typeof r.stars === "number" ? Math.round(r.stars) : 5) === 5);
          } else if (revFilter === "4") {
            filtered = allReviews.filter((r) => (typeof r.stars === "number" ? Math.round(r.stars) : 5) === 4);
          } else if (revFilter === "comment") {
            filtered = allReviews.filter((r) => r.comment && r.comment.trim().length > 0);
          } else if (revFilter === "media") {
            filtered = allReviews.filter((r) => r.photos && r.photos.length > 0);
          }
          const totalPages = Math.max(1, Math.ceil(filtered.length / REVIEWS_PER_PAGE));
          if (revPage > totalPages) revPage = totalPages;
          const start = (revPage - 1) * REVIEWS_PER_PAGE;
          const pageItems = filtered.slice(start, start + REVIEWS_PER_PAGE);

          let paginationHtml = "";
          if (totalPages > 1) {
            paginationHtml = `<div class="pd-review-pagination">`;
            paginationHtml += `<button type="button" class="page-btn" data-rev-page="${revPage - 1}" ${revPage === 1 ? "disabled" : ""}>&lsaquo; Prev</button>`;
            for (let i = 1; i <= totalPages; i++) {
              paginationHtml += `<button type="button" class="page-btn ${i === revPage ? "active" : ""}" data-rev-page="${i}">${i}</button>`;
            }
            paginationHtml += `<button type="button" class="page-btn" data-rev-page="${revPage + 1}" ${revPage === totalPages ? "disabled" : ""}>Next &rsaquo;</button>`;
            paginationHtml += `</div>`;
          }

          const starLabel =
            revFilter === "5"
              ? `5 Bintang (${count5})`
              : revFilter === "4"
                ? `4 Bintang (${count4})`
                : "Bintang";
          const starActive = revFilter === "5" || revFilter === "4";

          revWrap.innerHTML = `
            <div class="pd-review-summary">
              <div class="pd-review-score-box">
                <div class="pd-review-score-line">
                  <span class="pd-review-score-num">${displayScore}</span>
                  <span class="pd-review-score-of">dari 5</span>
                </div>
                <div class="pd-review-score-stars" aria-label="Rating ${displayScore} dari 5">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
              </div>
              <div class="pd-review-filters" role="group" aria-label="Filter Ulasan">
                <button type="button" class="pd-rev-filter-btn ${revFilter === "all" ? "active" : ""}" data-rev-filter="all">Semua (${allReviews.length})</button>
                <button type="button" class="pd-rev-filter-btn ${revFilter === "media" ? "active" : ""}" data-rev-filter="media">Dengan Media (${mediaCount})</button>
                <div class="pd-rev-dropdown" id="pdRevStarDropdown">
                  <button type="button" class="pd-rev-dropdown-trigger ${starActive ? "active" : ""}" aria-haspopup="listbox" aria-expanded="false">
                    <span>${starLabel}</span>
                    <svg class="pd-dropdown-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
                  </button>
                  <div class="pd-dropdown-menu" role="listbox">
                    <button type="button" class="pd-dropdown-option ${revFilter === "all" ? "active" : ""}" role="option" data-rev-star="all">Semua Bintang</button>
                    <button type="button" class="pd-dropdown-option ${revFilter === "5" ? "active" : ""}" role="option" data-rev-star="5">5 Bintang (${count5})</button>
                    <button type="button" class="pd-dropdown-option ${revFilter === "4" ? "active" : ""}" role="option" data-rev-star="4">4 Bintang (${count4})</button>
                  </div>
                </div>
              </div>
            </div>
            ${
              pageItems.length
                ? `<div class="pd-review-grid">` +
                  pageItems
                    .map((r) => {
                      const stars =
                        typeof r.stars === "number" ? Math.max(1, Math.min(5, Math.round(r.stars))) : 5;
                      const starText = "★".repeat(stars) + "☆".repeat(5 - stars);
                      const initial = (r.author || "E").trim().charAt(0) || "E";
                      const metaLine = [r.date, r.variant ? `Variasi: ${r.variant}` : ""]
                        .filter(Boolean)
                        .join(" | ");
                      return `
                        <div class="pd-review-card">
                          <div class="pd-review-avatar" aria-hidden="true">${initial}</div>
                          <div class="pd-review-body">
                            <div class="pd-review-author">${r.author}</div>
                            <div class="pd-review-stars" aria-label="${stars} bintang">${starText}</div>
                            ${metaLine ? `<div class="pd-review-meta">${metaLine}</div>` : ""}
                            ${r.comment ? `<p class="pd-review-comment">${r.comment}</p>` : ""}
                            ${
                              r.photos && r.photos.length
                                ? `<div class="pd-review-photos">
                                    ${r.photos
                                      .map(
                                        (ph, idx) =>
                                          `<a href="${basePrefix + ph}" target="_blank" rel="noopener" aria-label="Foto ulasan ${idx + 1}"><img src="${basePrefix + ph}" alt="Foto ulasan ${product.name}" loading="lazy" /></a>`
                                      )
                                      .join("")}
                                  </div>`
                                : ""
                            }
                          </div>
                        </div>`;
                    })
                    .join("") +
                  `</div>`
                : `<div class="pd-review-no-media">Belum ada ulasan dengan foto/media pada produk ini.</div>`
            }
            ${paginationHtml}
            <div style="margin-top:16px; text-align:right;">
              <a href="${product.shopeeUrl}" target="_blank" rel="noopener" class="btn-shopee" style="padding:10px 16px;">${SHOPEE_ICON_SVG}<span>Lihat Ulasan Lainnya di Shopee</span></a>
            </div>
          `;

          revWrap.querySelectorAll(".pd-rev-filter-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
              revFilter = btn.dataset.revFilter;
              revPage = 1;
              renderReviewsList();
            });
          });

          const revDd = document.getElementById("pdRevStarDropdown");
          if (revDd) {
            const revTrig = revDd.querySelector(".pd-rev-dropdown-trigger");
            if (revTrig) {
              revTrig.addEventListener("click", (e) => {
                e.stopPropagation();
                const open = revDd.classList.toggle("open");
                revTrig.setAttribute("aria-expanded", open ? "true" : "false");
              });
            }
            revDd.querySelectorAll("[data-rev-star]").forEach((opt) => {
              opt.addEventListener("click", (e) => {
                e.stopPropagation();
                revFilter = opt.dataset.revStar;
                revPage = 1;
                renderReviewsList();
              });
            });
          }

          revWrap.querySelectorAll(".pd-review-pagination .page-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
              const target = Number(btn.dataset.revPage);
              if (target >= 1 && target <= totalPages) {
                revPage = target;
                renderReviewsList();
                const sec = document.getElementById("testimoni");
                if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
              }
            });
          });

          const allReviewPhotos = [];
          allReviews.forEach((r) => {
            (r.photos || []).forEach((ph) => {
              const full = basePrefix + ph;
              if (ph && !allReviewPhotos.includes(full)) allReviewPhotos.push(full);
            });
          });
          revWrap.querySelectorAll(".pd-review-photos a").forEach((a) => {
            a.addEventListener("click", (e) => {
              e.preventDefault();
              openLightboxWithList(
                allReviewPhotos,
                a.getAttribute("href"),
                `Foto Ulasan Pembeli — ${product.name}`,
                `Ulasan pembeli (${allReviewPhotos.length} foto)`
              );
            });
          });
        }

        renderReviewsList();
      } else {
        revWrap.innerHTML = `
          <div class="pd-review-empty">
            <span>Ulasan lengkap pembeli terverifikasi untuk <strong>${product.name}</strong> dapat dilihat langsung di halaman produk Shopee Official kami.</span>
            <a href="${product.shopeeUrl}" target="_blank" rel="noopener" class="btn-shopee" style="padding:10px 16px;">${SHOPEE_ICON_SVG}<span>Lihat Ulasan di Shopee</span></a>
          </div>`;
      }
    }

    const relatedGrid = document.getElementById("relatedProductsGrid");
    if (relatedGrid) {
      const sameCat = allProducts
        .filter((p) => p.sku !== product.sku && p.category === product.category)
        .sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
      const otherCat = allProducts
        .filter((p) => p.sku !== product.sku && p.category !== product.category)
        .sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
      const relatedItems = sameCat.concat(otherCat).slice(0, 4);
      relatedGrid.innerHTML = relatedItems
        .map(
          (p) => `
          <a href="?sku=${encodeURIComponent(p.sku)}" class="pd-related-card">
            <div class="pd-related-thumb">
              <img src="${basePrefix + p.image}" alt="${p.name}" loading="lazy" />
            </div>
            <div class="pd-related-body">
              <div class="pd-related-name">${p.name}</div>
              <div class="pd-related-price">${getCardPriceText(p)}</div>
            </div>
          </a>`
        )
        .join("");
    }
  }

  function syncCategoryToUrl(cat) {
    if (!window.history || !window.history.replaceState) return;
    const url = new URL(window.location.href);
    if (!cat || cat === "all") url.searchParams.delete("kategori");
    else url.searchParams.set("kategori", cat);
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);
  }

  // Category dropdown + Search + Sort
  const catSelect = document.getElementById("categorySelect");
  if (catSelect) {
    populateCategoryDropdown();
    catSelect.addEventListener("change", (e) => {
      state.category = e.target.value;
      state.page = 1;
      syncCategoryToUrl(state.category);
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
        syncCategoryToUrl(cat);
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
  if (applySearchBtn) {
    applySearchBtn.addEventListener("click", () => {
      if (state.search.trim()) {
        trackMeta("Search", { search_string: state.search.trim() });
      }
      closeSearchModal();
    });
  }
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
        if (state.search.trim()) {
          trackMeta("Search", { search_string: state.search.trim() });
        }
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

  // Global Meta Pixel Click Tracking
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a) return;
    const trackType = a.dataset.trackType || "";
    const href = a.getAttribute("href") || "";

    if (trackType === "product-wa" || href.includes("api.whatsapp.com") || href.includes("wa.me")) {
      const payload =
        trackType === "product-wa"
          ? {
              content_ids: [a.dataset.sku || ""],
              content_name: a.dataset.size ? `${a.dataset.name} - ${a.dataset.size}` : a.dataset.name,
              content_category: "wa_product",
              currency: "IDR",
              value: Number(a.dataset.price) || 0
            }
          : {
              content_name: "Chat Admin ERGOO",
              content_category: "wa_general"
            };
      trackMeta("Contact", payload);
      trackMeta("Lead", payload);
    } else if (trackType === "product-shopee") {
      trackMeta("InitiateCheckout", {
        content_ids: [a.dataset.sku || ""],
        content_name: a.dataset.size ? `${a.dataset.name} - ${a.dataset.size}` : a.dataset.name,
        content_category: "marketplace_shopee",
        content_type: "product",
        currency: "IDR",
        value: Number(a.dataset.price) || 0
      });
    } else if (/shopee\.co\.id|shopee\.com\.my|shopee\.sg|tokopedia\.com|tiktok\.com/i.test(href)) {
      let channel = "marketplace";
      if (href.includes("shopee.co.id")) channel = "shopee_id";
      else if (href.includes("shopee.com.my")) channel = "shopee_my";
      else if (href.includes("shopee.sg")) channel = "shopee_sg";
      else if (href.includes("tokopedia.com")) channel = "tokopedia";
      else if (href.includes("tiktok.com")) channel = "tiktok_shop";
      trackMetaCustom("OutboundMarketplace", {
        channel,
        location: window.location.pathname
      });
    }
  });

  if (pageMode === "product-detail") {
    renderProductDetail();
  } else {
    renderProducts();
    window.addEventListener("resize", renderProducts);
    window.addEventListener("pageshow", () => {
      if (catSelect && catSelect.value) state.category = catSelect.value;
      if (sortSelect && sortSelect.value) state.sort = sortSelect.value;
      if (searchInput) state.search = searchInput.value || "";
      syncSearchIndicator();
      renderProducts();
    });
  }
})();
