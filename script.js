(() => {
  "use strict";
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Chỉ máy có chuột thật mới có con trỏ riêng và hiệu ứng theo chuột
  const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  // 1. Đốm sáng chạy theo con trỏ trên ô
  $$(".tile").forEach((tile) => {
    tile.addEventListener("pointermove", (e) => {
      const r = tile.getBoundingClientRect();
      tile.style.setProperty("--x", `${e.clientX - r.left}px`);
      tile.style.setProperty("--y", `${e.clientY - r.top}px`);
    });
  });

  // 2. Pháo giấy: dùng cho nút sao chép email và logo
  const burst = (x, y) => {
    if (still) return;
    const colors = ["#ff5d73", "#ffb224", "#5ce0c6", "#5b37e6", "#7fd4ff"];
    for (let i = 0; i < 28; i++) {
      const bit = document.createElement("i");
      bit.className = "bit";
      bit.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]}`;
      document.body.appendChild(bit);
      const a = Math.random() * Math.PI * 2;
      const d = 60 + Math.random() * 110;
      bit.animate(
        [{ transform: "none", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 60}px) rotate(${d * 3}deg)`, opacity: 0 }],
        { duration: 900, easing: "cubic-bezier(.2,.7,.4,1)" }
      ).onfinish = () => bit.remove();
    }
  };

  if (!still) {
    // 3. Thẻ dự án nghiêng 3D, nút hút theo chuột (chỉ với chuột, bỏ qua cảm ứng)
    const follow = (el, move) => {
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        el.style.transform = move((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5, r);
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    };
    $$(".proj").forEach((el) =>
      follow(el, (x, y) => `perspective(800px) rotateX(${-y * 7}deg) rotateY(${x * 9}deg)`));
    $$(".magnet").forEach((el) =>
      follow(el, (x, y, r) => `translate(${x * r.width * 0.25}px, ${y * r.height * 0.35}px)`));

    // 4. Orbit lệch theo chuột: ghi --px, --py (-1..1), CSS cho từng lớp lệch khác nhau
    const orbit = $(".orbit");
    if (orbit && mouse) {
      orbit.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const r = orbit.getBoundingClientRect();
        orbit.style.setProperty("--px", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
        orbit.style.setProperty("--py", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
      });
      orbit.addEventListener("pointerleave", () => {
        orbit.style.setProperty("--px", 0);
        orbit.style.setProperty("--py", 0);
      });
    }

    // 5. Dòng lệnh tự gõ
    const typed = document.getElementById("typed");
    if (typed) {
      const text = typed.textContent;
      let i = 0;
      typed.textContent = "";
      const tick = () => {
        typed.textContent = text.slice(0, ++i);
        if (i < text.length) setTimeout(tick, 55);
      };
      setTimeout(tick, 700);
    }

    // 6. Tên «Vũ Thành» tách từng chữ trồi lên so le. Tách theo ký tự chữ (grapheme) để không rời dấu tiếng Việt;
    //    «Trung» giữ nguyên vì chữ gradient (background-clip) vỡ nếu tách.
    const h1 = $("h1");
    const split = $("h1 .split");
    if (h1 && split) {
      const words = split.textContent.normalize("NFC").trim().split(/\s+/);
      const seg = "Segmenter" in Intl ? new Intl.Segmenter("vi", { granularity: "grapheme" }) : null;
      const chars = (w) => (seg ? [...seg.segment(w)].map((s) => s.segment) : [...w]);
      h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim());
      split.textContent = "";
      let i = 0;
      words.forEach((word, k) => {
        if (k) split.append(" ");
        const w = document.createElement("span");
        w.className = "w";
        w.setAttribute("aria-hidden", "true");
        chars(word).forEach((g) => {
          const c = document.createElement("span");
          c.className = "ch";
          c.style.setProperty("--i", i++);
          c.textContent = g;
          w.append(c);
        });
        split.append(w);
      });
      h1.classList.add("split-on");
    }

    // 7. Hiện dần khi cuộn tới (phần đã nằm trong màn hình thì luôn thấy ngay).
    //    Thẻ .reveal hiện so le 70ms trong cùng một lượt; tiêu đề h2 trượt từ mặt nạ; sơ đồ .flow sáng lần lượt.
    if ("IntersectionObserver" in window) {
      $$("h2:not(.sr-only)").forEach((h) => {
        const mask = document.createElement("span");
        const inner = document.createElement("span");
        mask.className = "mask";
        inner.className = "mi";
        inner.append(...h.childNodes);
        mask.append(inner);
        h.append(mask);
      });
      const io = new IntersectionObserver((entries) => {
        let n = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target;
          if (el.classList.contains("reveal")) {
            // Độ trễ chỉ dùng lúc hiện, xóa sau đó để hover không bị trễ
            const d = n++ * 70;
            el.style.transitionDelay = `${d}ms`;
            setTimeout(() => { el.style.transitionDelay = ""; }, d + 700);
          }
          el.classList.remove("pre");
          io.unobserve(el);
        }
      }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
      $$(".reveal, .mask, .flow").forEach((el) => {
        if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add("pre"); io.observe(el); }
      });
    }

    // 8. Một vòng cập nhật chung khi cuộn: thanh tiến độ, aurora lệch nhẹ, dải chữ chạy nhanh theo tốc độ cuộn
    const bar = $(".progress");
    const aurora = $(".aurora");
    const marqueeBox = $(".marquee div");
    let marquee = null;
    let lastY = window.scrollY;
    let rate = 1;
    let raf = 0;
    const frame = () => {
      raf = 0;
      const y = window.scrollY;
      const dy = Math.abs(y - lastY);
      lastY = y;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      if (aurora) aurora.style.setProperty("--sy", y);
      if (!marquee && marqueeBox && marqueeBox.getAnimations) marquee = marqueeBox.getAnimations()[0] || null;
      rate += (1 + (Math.min(dy, 120) / 120) * 5 - rate) * 0.1;
      if (dy === 0 && rate < 1.02) rate = 1;
      if (marquee) marquee.playbackRate = rate;
      if (dy > 0 || rate > 1) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    frame();

    // 9. Vòng tròn đuổi theo con trỏ (chỉ chuột thật; con trỏ hệ thống vẫn hiện)
    if (mouse) {
      const ring = document.createElement("div");
      ring.className = "cursor";
      ring.setAttribute("aria-hidden", "true");
      document.body.appendChild(ring);
      let tx = 0, ty = 0, cx = 0, cy = 0, seen = false, loopId = 0;
      const loop = () => {
        cx += (tx - cx) * 0.2;
        cy += (ty - cy) * 0.2;
        ring.style.translate = `${cx}px ${cy}px`;
        loopId = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.1 ? requestAnimationFrame(loop) : 0;
      };
      document.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        tx = e.clientX;
        ty = e.clientY;
        if (!seen) { cx = tx; cy = ty; seen = true; }
        ring.classList.add("show");
        if (!loopId) loopId = requestAnimationFrame(loop);
      }, { passive: true });
      document.addEventListener("pointerover", (e) => {
        const t = e.target instanceof Element ? e.target : null;
        ring.classList.toggle("big", !!(t && t.closest("a, button")));
        ring.classList.toggle("dark", !!(t && t.closest(".orbit, .contact, .marquee, .btn.primary, .top nav a.on")));
      });
      document.documentElement.addEventListener("pointerleave", () => ring.classList.remove("show"));
      document.addEventListener("pointerdown", () => ring.classList.add("down"));
      document.addEventListener("pointerup", () => ring.classList.remove("down"));
    }
  }

  // 10. Sao chép email, kèm pháo giấy
  const copy = document.getElementById("copy");
  if (copy) {
    const label = copy.textContent;
    let timer = 0;
    copy.hidden = false;
    copy.addEventListener("click", async () => {
      const r = copy.getBoundingClientRect();
      try {
        await navigator.clipboard.writeText("trungvu027@gmail.com");
        copy.textContent = "Đã sao chép";
        burst(r.left + r.width / 2, r.top + r.height / 2);
      } catch {
        copy.textContent = "Chưa chép được, hãy bôi đen email";
      }
      clearTimeout(timer);
      timer = setTimeout(() => { copy.textContent = label; }, 2200);
    });
  }

  // 11. Bấm logo: bắn pháo giấy rồi cuộn về đầu trang như bình thường
  const brand = $(".brand");
  if (brand) {
    brand.addEventListener("click", () => {
      const r = brand.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2);
    });
  }

  // 12. Làm nổi mục đang xem trên thanh điều hướng, viên mực trượt theo mục
  const nav = $(".top nav");
  const links = $$("a", nav);
  const slider = document.createElement("span");
  slider.className = "slider";
  slider.setAttribute("aria-hidden", "true");
  nav.prepend(slider);
  nav.classList.add("has-slider");
  let active = null;
  let shown = false;
  const place = () => {
    if (!active) { slider.style.opacity = "0"; shown = false; return; }
    if (!shown) slider.style.transition = "none"; // lần đầu hiện thì nhảy thẳng tới chỗ, không trượt từ góc
    slider.style.width = `${active.offsetWidth}px`;
    slider.style.height = `${active.offsetHeight}px`;
    slider.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
    slider.style.opacity = "1";
    if (!shown) { void slider.offsetWidth; slider.style.transition = ""; shown = true; }
  };
  const onScroll = () => {
    let current = null;
    if (window.scrollY > 60) {
      for (const a of links) {
        if (document.querySelector(a.hash).getBoundingClientRect().top < window.innerHeight * 0.45) current = a;
      }
      // Mục cuối ngắn nên không lên tới giữa màn hình: chạm đáy trang thì chọn nó
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = links[links.length - 1];
    }
    links.forEach((a) => {
      a.classList.toggle("on", a === current);
      if (a === current) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    if (current !== active) { active = current; place(); }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place); // font tải xong thì độ rộng link đổi
  onScroll();

  // 13. Hành trình: rê chuột hoặc focus một chặng thì thẻ tính năng tương ứng sáng lên
  const jobs = $$(".job[data-k]");
  $$(".legs li").forEach((li) => {
    const on = () => jobs.forEach((j) => j.classList.toggle("lit", j.dataset.k === li.dataset.k));
    const off = () => jobs.forEach((j) => j.classList.remove("lit"));
    li.addEventListener("mouseenter", on);
    li.addEventListener("mouseleave", off);
    li.addEventListener("focus", on);
    li.addEventListener("blur", off);
  });
})();
