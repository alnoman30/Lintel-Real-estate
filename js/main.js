/*
  Lintel: page behaviour and motion.
  Listings come from js/homes.js. All motion shares the two eases and the timings in TIME.
*/
(function () {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const root = document.documentElement;
  const homes = window.HOMES || [];
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wide = window.matchMedia("(min-width: 1024px)");

  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Flip);
  CustomEase.create("door", "0.22,1,0.36,1"); // quick start, long soft landing
  CustomEase.create("swing", "0.76,0,0.24,1"); // slow, fast, slow: for large moves

  const TIME = { short: 0.6, base: 1.1, long: 1.4, step: 0.09 };
  gsap.defaults({ ease: "door", duration: TIME.base });
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ------------------------------------------------------------------ */
  /* Smooth scroll                                                       */
  /* ------------------------------------------------------------------ */
  let lenis = null;
  if (!calm) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, autoRaf: false });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ------------------------------------------------------------------ */
  /* Listings                                                            */
  /* ------------------------------------------------------------------ */
  const money = (n) => "$" + n.toLocaleString("en-US");
  const priceOf = (home) => money(home.price) + (home.deal === "rent" ? " a month" : "");
  const plural = (n, one, many) => n + " " + (n === 1 ? one : many);

  const ICON = {
    heart:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 20S3.5 15 3.5 8.9A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.5 2.4C20.5 15 12 20 12 20Z"/></svg>',
    area: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2.5 6.5v-4h4M15.5 11.5v4h-4M2.5 2.5l5 5M15.5 15.5l-5-5"/></svg>',
    bed: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1.5 14.5v-5h15v5M1.5 12h15M3 9.5v-5h12v5M6 9.5V7.5h6v2"/></svg>',
    bath: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1.5 9h15v1.5a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4V9ZM4 9V4a1.7 1.7 0 0 1 3.3-.5M5 14.5V16M13 14.5V16"/></svg>',
  };

  function cardHTML(home) {
    return `
      <article class="home-card relative" data-slug="${home.slug}">
        <a class="block" href="property-details.html?home=${home.slug}">
          <span class="relative block aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-mist" data-door>
            <span class="block h-full" data-zoom>
              <img class="home-card-img h-full w-full object-cover" src="images/homes/${home.photo}-sm.webp" alt="${home.type} in ${home.city}, ${home.country}" width="840" height="630" loading="lazy">
            </span>
            <span class="absolute left-4 top-4 rounded-full bg-white px-3.5 py-1.5 text-[0.9375rem] font-medium leading-tight text-ink">${home.deal === "rent" ? "For rent" : "For sale"}</span>
          </span>
          <span class="mt-5 block" data-rise>
            <span class="flex items-baseline justify-between gap-4">
              <span class="subtitle">${home.name}</span>
              <span class="shrink-0 font-medium text-pine">${priceOf(home)}</span>
            </span>
            <span class="mt-1 block text-moss">${home.city}, ${home.country}</span>
            <span class="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem] text-moss">
              <span class="flex items-center gap-2">${ICON.area}${home.area.toLocaleString("en-US")} sq ft</span>
              <span class="flex items-center gap-2">${ICON.bed}${plural(home.beds, "bed", "beds")}</span>
              <span class="flex items-center gap-2">${ICON.bath}${plural(home.baths, "bath", "baths")}</span>
            </span>
          </span>
        </a>
        <button type="button" class="save absolute right-4 top-4" aria-pressed="false" aria-label="Save ${home.name}" data-save="${home.slug}">${ICON.heart}</button>
      </article>`;
  }

  const currentHome = homes.find((h) => h.slug === new URLSearchParams(location.search).get("home")) || homes[0];

  function fillLists() {
    $$("[data-homes]").forEach((grid) => {
      const mode = grid.dataset.homes;
      let list = homes;
      if (mode === "similar") {
        list = homes
          .filter((h) => h !== currentHome)
          .sort((a, b) => (b.deal === currentHome.deal) - (a.deal === currentHome.deal) || Math.abs(a.beds - currentHome.beds) - Math.abs(b.beds - currentHome.beds))
          .slice(0, 3);
      } else if (mode !== "all") {
        list = homes.slice(0, Number(mode));
      }
      grid.innerHTML = list.map(cardHTML).join("");
    });

    const countries = Array.from(new Set(homes.map((h) => h.country))).sort();
    $$("[data-country-select]").forEach((select) => {
      countries.forEach((c) => select.add(new Option(c, c)));
    });
    $$("[data-home-select]").forEach((select) => {
      homes.forEach((h) => select.add(new Option(h.name + ", " + h.city, h.slug)));
      const asked = new URLSearchParams(location.search).get("home");
      if (homes.some((h) => h.slug === asked)) select.value = asked;
    });

    const totals = { homes: homes.length, countries: countries.length, beds: homes.reduce((n, h) => n + h.beds, 0) };
    $$("[data-count]").forEach((el) => (el.textContent = totals[el.dataset.count]));
  }

  /* ------------------------------------------------------------------ */
  /* Property details page                                               */
  /* ------------------------------------------------------------------ */
  function fillProperty() {
    const page = $("[data-property]");
    if (!page || !currentHome) return;
    const h = currentHome;
    const text = { name: h.name, place: h.city + ", " + h.country, price: priceOf(h), intro: h.intro };
    $$("[data-p]", page).forEach((el) => (el.textContent = text[el.dataset.p]));
    document.title = h.name + ", " + h.city + " | Lintel";

    const photo = $("[data-p-photo]", page);
    photo.src = `images/homes/${h.photo}.webp`;
    photo.alt = `${h.type} in ${h.city}, ${h.country}`;
    const save = $("[data-save]", page);
    save.dataset.save = h.slug;
    save.setAttribute("aria-label", "Save " + h.name);

    // Carry this home into the form on this page and into the contact page
    const goal = $("[name=goal]", page);
    goal.selectedIndex = h.deal === "rent" ? 1 : 0;
    $("[name=place]", page).value = h.name + ", " + h.city;
    $$('a[href="contact.html"]').forEach((a) => (a.href = "contact.html?home=" + h.slug));

    const perFoot = h.deal === "rent" ? (h.price / h.area).toFixed(2) + " a month" : Math.round(h.price / h.area).toLocaleString("en-US");
    const facts = [
      ["Price", priceOf(h)],
      ["Type", h.type],
      ["Living area", h.area.toLocaleString("en-US") + " sq ft"],
      ["Bedrooms", h.beds],
      ["Bathrooms", h.baths],
      ["Parking", plural(h.parking, "car", "cars")],
      ["Plot", h.lot],
      ["Built", h.built],
      ["Price per sq ft", "$" + perFoot],
    ];
    $("[data-p-facts]", page).innerHTML = facts
      .map(([k, v]) => `<div class="bg-white p-6 max-md:last:col-span-2 lg:p-8"><dt class="text-moss">${k}</dt><dd class="subtitle mt-2">${v}</dd></div>`)
      .join("");

    const shots = [`homes/${h.photo}`].concat(h.rooms.map((r) => "rooms/" + r));
    const label = (s) => s.split("/")[1].replace(/-/g, " ");
    $("[data-p-slides]", page).innerHTML = shots
      .map((s, i) => `<li class="splide__slide"><img class="aspect-[4/3] w-full object-cover md:aspect-[16/9]" src="images/${s}.webp" alt="${i ? label(s) : h.name + " from outside"}" width="1600" height="1067"></li>`)
      .join("");
    $("[data-p-thumbs]", page).innerHTML = shots
      .map((s) => `<li class="splide__slide"><img class="h-full w-full object-cover" src="images/${s}.webp" alt="" width="1600" height="1067" loading="lazy"></li>`)
      .join("");

    $("[data-p-features]", page).innerHTML = h.features
      .map(([k, v]) => `<div class="grid gap-2 border-b border-line py-6 sm:grid-cols-[13rem_1fr] sm:gap-8" data-rise><dt class="subtitle">${k}</dt><dd class="text-moss">${v}</dd></div>`)
      .join("");
  }

  /* ------------------------------------------------------------------ */
  /* Saved homes (kept in this browser)                                  */
  /* ------------------------------------------------------------------ */
  const SAVE_KEY = "lintel-saved";
  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem(SAVE_KEY)) || [];
  } catch (e) {
    saved = [];
  }
  function paintSaved() {
    $$("[data-save]").forEach((b) => b.setAttribute("aria-pressed", String(saved.includes(b.dataset.save))));
    $$("[data-saved-count]").forEach((c) => (c.textContent = saved.length));
  }
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-save]");
    if (!button) return;
    const slug = button.dataset.save;
    saved = saved.includes(slug) ? saved.filter((s) => s !== slug) : saved.concat(slug);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
    } catch (e) {}
    paintSaved();
    if (!calm) {
      gsap.fromTo($("svg", button), { scale: 0.6 }, { scale: 1, duration: TIME.short, ease: "back.out(3)" });
      gsap.fromTo("[data-saved-count]", { yPercent: -60 }, { yPercent: 0, duration: TIME.short });
    }
    document.dispatchEvent(new CustomEvent("saved-change"));
  });

  /* ------------------------------------------------------------------ */
  /* Listing filters                                                     */
  /* ------------------------------------------------------------------ */
  function initFilters() {
    const form = $("[data-filters]");
    const grid = $('[data-homes="all"]');
    if (!form || !grid) return;
    const cards = $$(".home-card", grid);
    const bySlug = new Map(cards.map((c) => [c.dataset.slug, c]));
    const empty = $("[data-empty]");
    const count = $("[data-result-count]");

    // Values can arrive from the search bar on the home page or from the footer links
    const query = new URLSearchParams(location.search);
    ["country", "beds", "sort"].forEach((name) => {
      const value = query.get(name);
      if (value && Array.from(form.elements[name].options).some((o) => o.value === value)) form.elements[name].value = value;
    });
    if (["buy", "rent"].includes(query.get("deal"))) form.elements.deal.value = query.get("deal");
    if (location.hash === "#saved") form.elements.deal.value = "saved";

    function match(home) {
      const deal = form.elements.deal.value;
      const country = form.elements.country.value;
      const beds = Number(form.elements.beds.value) || 0;
      if (deal === "saved" ? !saved.includes(home.slug) : deal && home.deal !== deal) return false;
      return (!country || home.country === country) && home.beds >= beds;
    }

    function apply(animate) {
      const sort = form.elements.sort.value;
      const order = homes.slice();
      if (sort === "low") order.sort((a, b) => a.price - b.price);
      if (sort === "high") order.sort((a, b) => b.price - a.price);
      if (sort === "area") order.sort((a, b) => b.area - a.area);
      const shown = order.filter(match);

      const change = () => {
        order.forEach((h) => grid.append(bySlug.get(h.slug)));
        cards.forEach((c) => c.classList.toggle("hidden", !shown.some((h) => h.slug === c.dataset.slug)));
        empty.classList.toggle("hidden", shown.length > 0);
      };

      if (animate && !calm) {
        cards.forEach(settle);
        Flip.killFlipsOf(cards);
        gsap.set(cards, { clearProps: "all" });
        const state = Flip.getState(cards);
        change();
        Flip.from(state, {
          duration: 0.9,
          ease: "door",
          absoluteOnLeave: true,
          onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.05 }),
          onLeave: (els) => gsap.to(els, { autoAlpha: 0, duration: 0.35 }),
          onComplete: () => ScrollTrigger.refresh(),
        });
      } else {
        change();
      }

      count.textContent = plural(shown.length, "home", "homes");
      const savedView = form.elements.deal.value === "saved" && !saved.length;
      $("[data-empty-title]").textContent = savedView ? "Nothing saved yet" : "No homes match yet";
      $("[data-empty-text]").textContent = savedView ? "Press the heart on any home and it will wait for you here." : "Try fewer bedrooms or another country.";
      ScrollTrigger.refresh();
    }

    form.addEventListener("change", () => apply(true));
    form.addEventListener("submit", (e) => e.preventDefault());
    document.addEventListener("saved-change", () => form.elements.deal.value === "saved" && apply(true));
    // "Saved homes" in the header and footer: filter the list and bring it into view
    const showSaved = () => {
      if (location.hash !== "#saved") return;
      const listing = $("[data-listing]");
      // Jump first: the list gets shorter, which would cut a slow scroll off halfway
      lenis ? lenis.scrollTo(listing, { immediate: true, force: true }) : listing.scrollIntoView();
      form.elements.deal.value = "saved";
      apply(true);
    };
    window.addEventListener("hashchange", showSaved);
    $$('a[href$="#saved"]').forEach((link) => link.addEventListener("click", showSaved)); // the hash may already be #saved
    $("[data-clear]").addEventListener("click", () => {
      form.reset();
      apply(true);
    });
    apply(false);
  }

  /* ------------------------------------------------------------------ */
  /* Reveals: one vocabulary, used by every section                      */
  /*   data-lines  text rises line by line                               */
  /*   data-rise   small blocks lift and fade in                         */
  /*   data-door   photos open from a narrow doorway to full width       */
  /* ------------------------------------------------------------------ */
  function settle(card) {
    $$("[data-door], [data-rise], [data-zoom]", card).forEach((el) => {
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: "all" });
      el.removeAttribute("data-door");
      el.removeAttribute("data-rise");
    });
  }

  function initReveals() {
    $$("[data-lines]").forEach((el) => {
      gsap.set(el, { autoAlpha: 1 });
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "line",
        autoSplit: true,
        onSplit: (split) =>
          gsap.from(split.lines, {
            yPercent: 112,
            duration: TIME.long,
            stagger: TIME.step,
            scrollTrigger: { trigger: el, start: "top 86%", once: true },
          }),
      });
    });

    const rise = $$("[data-rise]");
    if (rise.length) gsap.set(rise, { y: 34, opacity: 0 }); // opacity only, so keyboard users can still reach fields
    ScrollTrigger.batch(rise, {
      start: "top 90%",
      once: true,
      onEnter: (batch) =>
        gsap.to(
          batch.filter((el) => el.hasAttribute("data-rise")),
          { y: 0, opacity: 1, stagger: TIME.step, overwrite: true, clearProps: "transform" }
        ),
    });

    const doors = $$("[data-door]");
    const radius = new Map(doors.map((el) => [el, getComputedStyle(el).borderTopLeftRadius || "0px"]));
    // Browsers shorten equal inset() values, so every clip-path tween states both ends in full
    const shut = (el) => ({ clipPath: `inset(100% 18% 0% 18% round ${radius.get(el)})` });
    doors.forEach((el) => gsap.set(el, { autoAlpha: 1, ...shut(el) }));
    ScrollTrigger.batch(doors, {
      start: "top 86%",
      once: true,
      onEnter: (batch) =>
        batch
          .filter((el) => el.hasAttribute("data-door"))
          .forEach((el, i) => {
            const delay = i * TIME.step;
            gsap.fromTo(el, shut(el), { clipPath: `inset(0% 0% 0% 0% round ${radius.get(el)})`, duration: TIME.long, delay, clearProps: "clipPath" });
            const zoom = $("[data-zoom]", el);
            if (zoom) gsap.fromTo(zoom, { scale: 1.3 }, { scale: 1, duration: TIME.long + 0.3, delay, clearProps: "transform" });
          }),
    });
  }

  function initParallax() {
    $$("[data-parallax]").forEach((img) => {
      gsap.fromTo(
        img,
        { yPercent: -8 },
        { yPercent: 8, ease: "none", scrollTrigger: { trigger: img.closest("[data-parallax-wrap]"), start: "top bottom", end: "bottom top", scrub: true } }
      );
    });
  }

  function initCounters() {
    $$("[data-count]").forEach((el) => {
      const end = Number(el.textContent);
      const value = { n: 0 };
      el.style.fontVariantNumeric = "tabular-nums";
      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: () => gsap.to(value, { n: end, duration: 1.8, onUpdate: () => (el.textContent = Math.round(value.n)) }),
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Preloader: the logo fades in, waits for the hero photo, fades away.  */
  /* Between pages the same cover fades in and out more quickly.         */
  /* ------------------------------------------------------------------ */
  const PAGE_KEY = "lintel-page";
  const loader = $("[data-loader]");
  const loaderLogo = loader.firstElementChild;
  let fade = null;

  function initLoader(onShow) {
    const fast = root.classList.contains("loading-fast");
    try {
      sessionStorage.removeItem(PAGE_KEY);
    } catch (e) {}
    if (calm) {
      root.classList.remove("loading", "loading-fast");
      return;
    }
    if (lenis) lenis.stop();
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    const photo = $("[data-hero-img]");
    const loaded = Promise.all([document.fonts.ready, photo ? photo.decode().catch(() => {}) : null]);
    // Long enough to read the logo, never longer than three seconds
    Promise.all([wait(fast ? 80 : 1150), Promise.race([loaded, wait(3000)])]).then(() => {
      gsap.set(loader, { autoAlpha: 1 });
      root.classList.remove("loading", "loading-fast");
      // The logo leaves first, so it never hangs over the photo
      fade = gsap
        .timeline()
        .to(loaderLogo, { opacity: 0, duration: fast ? 0.2 : 0.35, ease: "power1.out" }, 0)
        .to(loader, { autoAlpha: 0, duration: fast ? 0.5 : 0.85, ease: "power2.inOut" }, fast ? 0.05 : 0.15);
      if (lenis) lenis.start();
      onShow(fast ? 0.1 : 0.35);
    });
  }

  function leave(url) {
    if (calm) {
      location.href = url;
      return;
    }
    try {
      sessionStorage.setItem(PAGE_KEY, "1");
    } catch (e) {}
    if (lenis) lenis.stop();
    if (fade) fade.kill();
    fade = gsap
      .timeline({ onComplete: () => (location.href = url) })
      .to(loader, { autoAlpha: 1, duration: 0.4, ease: "power2.inOut" }, 0)
      .to(loaderLogo, { opacity: 1, duration: 0.25, ease: "none" }, 0.2);
  }

  /* ------------------------------------------------------------------ */
  /* Hero                                                                */
  /* ------------------------------------------------------------------ */
  function initHero() {
    const hero = $("[data-hero]");
    if (!hero || calm) return () => {};
    const img = $("[data-hero-img]", hero);
    const title = $("[data-hero-title]", hero);
    const band = $("[data-hero-band]");
    const items = $$("[data-hero-item]", hero);

    gsap.set($("[data-hero-media]", hero), { autoAlpha: 1 });
    gsap.set([title, ...items], { autoAlpha: 0 });

    // On scroll the photo falls behind and the copy leaves a little early
    const scroll = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
    gsap.to(img, { yPercent: 14, ease: "none", scrollTrigger: scroll });
    gsap.to($("[data-hero-copy]", hero), { yPercent: 24, opacity: 0, ease: "none", scrollTrigger: { ...scroll, end: "80% top" } });

    // Called when the preloader starts to fade
    return (delay) => {
      const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "line" });
      gsap.set(title, { autoAlpha: 1 });
      gsap.fromTo(img, { scale: 1.12 }, { scale: 1, duration: 2.2 });
      gsap.from(split.lines, { yPercent: 112, duration: TIME.long, stagger: TIME.step, delay, onComplete: () => split.revert() });
      if (items.length) gsap.fromTo(items, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: TIME.step, delay: delay + 0.35, clearProps: "transform" });
      if (band) gsap.from(band, { y: 70, duration: TIME.long, delay, clearProps: "transform" });
    };
  }

  /* ------------------------------------------------------------------ */
  /* Walkthrough film: scroll opens the doorway to full screen           */
  /* ------------------------------------------------------------------ */
  function initFilm() {
    const stage = $("[data-film]");
    if (!stage) return;
    const video = $("[data-film-video]", stage);
    const button = $("[data-film-button]", stage);
    let wanted = !calm;

    const paint = () => {
      $("[data-icon-play]", button).classList.toggle("hidden", !video.paused);
      $("[data-icon-pause]", button).classList.toggle("hidden", video.paused);
      button.setAttribute("aria-label", video.paused ? "Play film" : "Pause film");
    };
    const play = () => video.play().catch(() => {});
    video.addEventListener("play", paint);
    video.addEventListener("pause", paint);
    button.addEventListener("click", () => {
      wanted = video.paused;
      wanted ? play() : video.pause();
    });
    new IntersectionObserver(([entry]) => (entry.isIntersecting && wanted ? play() : video.pause()), { threshold: 0.15 }).observe(stage);
    paint();

    if (calm) return;
    gsap.matchMedia().add("(min-width: 1024px)", () => {
      gsap
        .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: stage, start: "top top", end: "+=115%", pin: true, scrub: true, anticipatePin: 1 } })
        .fromTo(
          "[data-film-door]",
          { clipPath: "inset(40% 39% 0% 39% round 24px 24px 0px 0px)" },
          { clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)", duration: 1, ease: "power1.inOut" },
          0
        )
        .fromTo(video, { scale: 1.25 }, { scale: 1, duration: 1 }, 0)
        .to("[data-film-head]", { y: -90, opacity: 0, duration: 0.42 }, 0)
        .fromTo("[data-film-shade]", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.7)
        .fromTo("[data-film-caption]", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.28 }, 0.74)
        .to({}, { duration: 0.18 });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Buying steps: pinned photo, the card moves through three steps      */
  /* ------------------------------------------------------------------ */
  function initSteps() {
    const section = $("[data-steps]");
    if (!section || calm) return;
    gsap.matchMedia().add("(min-width: 1024px)", () => {
      const steps = $$("[data-step]", section);
      const bars = $$("[data-step-bar]", section);
      const photos = $$("[data-step-img]", section);
      // Each photo keeps its own openness (0 shut, 1 open), so a change of direction is always smooth
      const doors = photos.map((photo, i) => ({ photo, open: i ? 0 : 1 }));
      const paint = (d) => {
        const gap = 1 - d.open;
        d.photo.style.clipPath = `inset(${gap * 100}% ${gap * 34}% 0% ${gap * 34}% round ${gap * 24}px ${gap * 24}px 0px 0px)`;
      };
      let current = 0;

      section.classList.add("steps-live");
      doors.forEach(paint);

      const go = (index) => {
        if (index === current) return;
        current = index;
        steps.forEach((s, i) => s.classList.toggle("is-on", i === index));
        doors.forEach((d, i) => gsap.to(d, { open: i <= index ? 1 : 0, duration: TIME.long, ease: "swing", overwrite: true, onUpdate: () => paint(d) }));
      };

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=210%",
        pin: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress * steps.length;
          bars.forEach((bar, i) => gsap.set(bar, { scaleX: gsap.utils.clamp(0, 1, p - i) }));
          go(Math.min(steps.length - 1, Math.floor(p)));
        },
      });
      // Slow drift so the photo never sits completely still
      gsap.fromTo(photos, { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "+=310%", scrub: true } });

      return () => {
        section.classList.remove("steps-live");
        gsap.killTweensOf(doors);
        gsap.set(photos, { clearProps: "all" });
      };
    });
  }

  /* ------------------------------------------------------------------ */
  /* Places marquee: speeds up with the scroll                           */
  /* ------------------------------------------------------------------ */
  function initMarquee() {
    $$("[data-marquee]").forEach((box) => {
      const track = $("[data-marquee-track]", box);
      const row = homes
        .slice(0, 8)
        .map(
          (h) =>
            `<span class="title shrink-0 px-6 whitespace-nowrap lg:px-9">${h.city}</span><img src="images/homes/${h.photo}-sm.webp" alt="" width="840" height="630" loading="lazy" class="h-20 w-14 shrink-0 rounded-t-xl object-cover lg:h-24 lg:w-16">`
        )
        .join("");
      track.innerHTML = `<div class="flex items-center">${row}</div><div class="flex items-center" aria-hidden="true">${row}</div>`;
      if (calm) return;
      const loop = gsap.to(track, { xPercent: -50, duration: 46, ease: "none", repeat: -1 });
      const pace = gsap.quickTo(loop, "timeScale", { duration: 0.8, ease: "power2.out" });
      ScrollTrigger.create({ trigger: box, start: "top bottom", end: "bottom top", onUpdate: (self) => pace(1 + Math.min(5, Math.abs(self.getVelocity()) / 450)), onToggle: (self) => self.isActive || loop.timeScale(1) });
      ScrollTrigger.addEventListener("scrollEnd", () => pace(1));
    });
  }

  /* ------------------------------------------------------------------ */
  /* Sliders                                                             */
  /* ------------------------------------------------------------------ */
  function initSliders() {
    const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
    const speed = calm ? 0 : 1000;

    $$("[data-reviews]").forEach((el) =>
      new Splide(el, {
        type: "loop",
        perPage: 3,
        perMove: 1,
        focus: "center",
        start: 1,
        gap: "1.25rem",
        speed,
        easing,
        pagination: false,
        updateOnMove: true,
        breakpoints: { 1023: { perPage: 2, focus: 0 }, 767: { perPage: 1, focus: 0, padding: { right: "2.5rem" } } },
      }).mount()
    );

    const gallery = $("[data-gallery]");
    if (gallery) {
      const main = new Splide(gallery, { type: "loop", speed, easing, pagination: false, updateOnMove: true, keyboard: "focused" });
      const thumbs = new Splide("[data-thumbs]", {
        perPage: 5,
        gap: "1rem",
        speed,
        easing,
        pagination: false,
        arrows: false,
        isNavigation: true,
        updateOnMove: true,
        heightRatio: 0.13,
        breakpoints: { 767: { perPage: 4, gap: "0.6rem", heightRatio: 0.2 } },
      });
      main.sync(thumbs);
      main.mount();
      thumbs.mount();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Questions                                                           */
  /* ------------------------------------------------------------------ */
  function initFaq() {
    const buttons = $$("[data-faq-button]");
    const toggle = (button, open) => {
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      button.setAttribute("aria-expanded", String(open));
      gsap.to(panel, { height: open ? "auto" : 0, autoAlpha: open ? 1 : 0, duration: calm ? 0 : 0.7, overwrite: true, onComplete: () => ScrollTrigger.refresh() });
    };
    buttons.forEach((button) =>
      button.addEventListener("click", () => {
        const open = button.getAttribute("aria-expanded") !== "true";
        buttons.forEach((b) => b !== button && b.getAttribute("aria-expanded") === "true" && toggle(b, false));
        toggle(button, open);
      })
    );
  }

  /* ------------------------------------------------------------------ */
  /* Dropdowns: the native select keeps the value, the site draws the    */
  /* list. Keyboard: arrows, Home, End, Enter, Escape and first letter.  */
  /* ------------------------------------------------------------------ */
  function initSelects() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let close = () => {};

    $$(".field select").forEach((select) => {
      const label = $(`label[for="${select.id}"]`);
      const button = document.createElement("button");
      const list = document.createElement("ul");
      let active = 0;
      let isOpen = false;

      label.id = select.id + "-label";
      button.type = "button";
      button.id = select.id + "-button";
      button.className = select.className + " select-button";
      button.setAttribute("role", "combobox");
      button.setAttribute("aria-haspopup", "listbox");
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", select.id + "-list");
      button.setAttribute("aria-labelledby", label.id + " " + button.id);
      list.id = select.id + "-list";
      list.className = "select-list";
      list.setAttribute("role", "listbox");
      list.setAttribute("aria-labelledby", label.id);
      list.setAttribute("data-lenis-prevent", "");
      Array.from(select.options).forEach((option, i) => {
        const item = document.createElement("li");
        item.id = `${select.id}-option-${i}`;
        item.setAttribute("role", "option");
        item.textContent = option.text;
        list.append(item);
      });
      const items = Array.from(list.children);
      select.classList.add("select-native");
      select.after(button);
      document.body.append(list);

      const sync = () => {
        button.textContent = select.options[select.selectedIndex].text;
        items.forEach((item, i) => item.setAttribute("aria-selected", String(i === select.selectedIndex)));
      };
      const mark = (i) => {
        active = gsap.utils.clamp(0, items.length - 1, i);
        items.forEach((item, n) => item.classList.toggle("is-active", n === active));
        button.setAttribute("aria-activedescendant", items[active].id);
        const top = items[active].offsetTop;
        if (top < list.scrollTop) list.scrollTop = top - 6;
        if (top + items[active].offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top + items[active].offsetHeight - list.clientHeight + 6;
      };
      const hide = () => {
        if (!isOpen) return;
        isOpen = false;
        button.setAttribute("aria-expanded", "false");
        button.removeAttribute("aria-activedescendant");
        gsap.to(list, { autoAlpha: 0, duration: calm ? 0 : 0.2, ease: "none", overwrite: true });
      };
      const show = () => {
        close();
        close = hide;
        isOpen = true;
        button.setAttribute("aria-expanded", "true");
        const at = button.getBoundingClientRect();
        const above = label.getBoundingClientRect().top; // opening upwards must not cover the label
        const up = window.innerHeight - at.bottom < list.offsetHeight + 16 && above > list.offsetHeight + 16;
        list.style.width = Math.max(at.width, 176) + "px";
        list.style.left = at.left + window.scrollX + "px";
        list.style.top = (up ? above - list.offsetHeight - 8 : at.bottom + 8) + window.scrollY + "px";
        mark(select.selectedIndex);
        gsap.killTweensOf([list, ...items]);
        gsap.set(list, { autoAlpha: 1 });
        if (calm) return;
        gsap.fromTo(
          list,
          { clipPath: up ? "inset(100% 0% 0% 0% round 18px)" : "inset(0% 0% 100% 0% round 18px)" },
          { clipPath: "inset(0% 0% 0% 0% round 18px)", duration: 0.55, clearProps: "clipPath" }
        );
        gsap.fromTo(items, { opacity: 0, y: up ? 10 : -10 }, { opacity: 1, y: 0, duration: 0.45, stagger: { each: 0.025, from: up ? "end" : "start" }, clearProps: "all" });
      };
      const choose = (i) => {
        const changed = select.selectedIndex !== i;
        select.selectedIndex = i;
        sync();
        hide();
        if (changed) ["input", "change"].forEach((type) => select.dispatchEvent(new Event(type, { bubbles: true })));
      };

      button.addEventListener("click", () => (isOpen ? hide() : show()));
      button.addEventListener("blur", hide);
      button.addEventListener("keydown", (event) => {
        const { key } = event;
        if (!isOpen) {
          if (["ArrowDown", "ArrowUp"].includes(key)) {
            event.preventDefault();
            show();
          }
          return;
        }
        const moves = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: items.length - 1 };
        if (key in moves) mark(moves[key]);
        else if (key === "Enter" || key === " ") choose(active);
        else if (key === "Escape") hide();
        else if (key.length === 1) {
          const from = items.findIndex((item, i) => i > active && item.textContent.toLowerCase().startsWith(key.toLowerCase()));
          mark(from > -1 ? from : Math.max(0, items.findIndex((item) => item.textContent.toLowerCase().startsWith(key.toLowerCase()))));
        } else return;
        event.preventDefault();
      });
      list.addEventListener("pointerdown", (event) => event.preventDefault()); // keep focus on the button
      items.forEach((item, i) => {
        item.addEventListener("pointermove", () => i !== active && mark(i));
        item.addEventListener("click", () => choose(i));
      });
      label.addEventListener("click", (event) => {
        event.preventDefault();
        button.focus();
      });
      select.addEventListener("change", sync);
      if (select.form) select.form.addEventListener("reset", () => setTimeout(sync));
      sync();
    });
    window.addEventListener("resize", () => close());
  }

  /* ------------------------------------------------------------------ */
  /* Forms                                                               */
  /* ------------------------------------------------------------------ */
  function initForms() {
    // DEMO: nothing is sent anywhere. Replace the body of this handler with a
    // fetch() to your form service (Web3Forms, Formspree or your own API).
    $$("[data-form]").forEach((form) =>
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const note = $("[data-form-note]", form);
        const first = form.elements.name.value.trim().split(" ")[0];
        note.textContent = `Thanks, ${first}. This is a demo form, so nothing was sent.`;
        form.reset();
        if (!calm) gsap.fromTo(note, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: TIME.short });
      })
    );
    // Leave empty choices out of the address when searching
    const search = $("[data-search]");
    if (search)
      search.addEventListener("submit", (event) => {
        event.preventDefault();
        const query = new URLSearchParams();
        new FormData(search).forEach((value, key) => value && query.set(key, value));
        leave("property.html?" + query);
      });
  }

  /* ------------------------------------------------------------------ */
  /* Header and small screen menu                                        */
  /* ------------------------------------------------------------------ */
  function initHeader() {
    const header = $("[data-header]");
    const menu = $("[data-menu]");
    const button = $("[data-menu-button]");
    const bars = $$("[data-bar]", button);
    const items = $$("[data-menu-item]", menu);
    let last = window.scrollY;
    let isOpen = false;

    const onScroll = () => {
      const y = window.scrollY;
      if (!isOpen) {
        header.classList.toggle("is-solid", y > 90);
        if (Math.abs(y - last) > 6) header.classList.toggle("is-hidden", y > last && y > 220);
      }
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    header.addEventListener("focusin", () => header.classList.remove("is-hidden"));

    const tl = gsap
      .timeline({ paused: true, defaults: { duration: calm ? 0.01 : 0.9 } })
      .set(menu, { visibility: "visible" })
      .fromTo(menu, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "swing" }, 0)
      .to(bars[0], { y: 5, rotate: 45, duration: 0.5 }, 0.1)
      .to(bars[1], { y: -5, rotate: -45, duration: 0.5 }, 0.1)
      .fromTo(items, { yPercent: 110 }, { yPercent: 0, stagger: 0.06 }, 0.4);

    const setMenu = (open) => {
      isOpen = open;
      button.setAttribute("aria-expanded", String(open));
      header.classList.remove("is-hidden");
      header.classList.toggle("is-solid", !open && window.scrollY > 90);
      if (lenis) open ? lenis.stop() : lenis.start();
      open ? tl.timeScale(1).play() : tl.timeScale(1.7).reverse();
    };
    button.addEventListener("click", () => setMenu(!isOpen));
    document.addEventListener("keydown", (e) => e.key === "Escape" && isOpen && (setMenu(false), button.focus()));
    wide.addEventListener("change", () => isOpen && setMenu(false));
  }

  /* ------------------------------------------------------------------ */
  /* Links inside the site use the page fade                             */
  /* ------------------------------------------------------------------ */
  function initLinks() {
    document.addEventListener("click", (event) => {
      const link = event.target.closest("a[href]");
      if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (link.target === "_blank" || link.origin !== location.origin) return;
      if (["mailto:", "tel:"].includes(link.protocol)) return; // these open another app, so the page must stay visible
      const samePage = link.pathname === location.pathname && link.search === location.search;
      if (samePage && link.hash) return;
      if (link.protocol === "file:" && location.protocol !== "file:") return;
      event.preventDefault();
      if (samePage) {
        lenis ? lenis.scrollTo(0, { duration: 1.4 }) : window.scrollTo(0, 0);
        return;
      }
      leave(link.href);
    });
    // Coming back with the browser's back button restores a page that is still covered
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      if (fade) fade.kill();
      gsap.set(loader, { autoAlpha: 0 });
      try {
        sessionStorage.removeItem(PAGE_KEY);
      } catch (e) {}
      if (lenis) lenis.start();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Start. Pinned sections come first so later triggers measure right.  */
  /* ------------------------------------------------------------------ */
  fillLists();
  fillProperty();
  paintSaved();
  initFilters();
  initSelects();
  initSliders();
  initHeader();
  initFaq();
  initForms();
  initLinks();
  const showHero = initHero();
  initFilm();
  initSteps();
  initMarquee();
  if (!calm) {
    initParallax();
  }
  initLoader((delay) => {
    // Reveals start with the fade, so nothing plays unseen behind the preloader
    showHero(delay);
    initCounters();
    initReveals();
  });
  window.addEventListener("load", () => ScrollTrigger.refresh());
  window.lintelReady = true;
})();
