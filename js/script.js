/* =====================================================
   MARK Soluciones Integrales: script.js
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  /* 1. BEFORE & AFTER SWEEP: ONE-WAY (0% -> 100%) */
  const baStage = document.querySelector(".ba-stage");
  const baAfter = document.querySelector(".ba-after");
  const baDivider = document.querySelector(".ba-divider");
  const baRange = document.querySelector(".ba-range");
  const baPercent = document.querySelector(".ba-percent");
  const baPresets = document.querySelectorAll(".ba-preset-btn");

  let sweepPercent = 0;
  let pointerActive = false;

  function applySweep(pct) {
    const clamped = Math.max(0, Math.min(100, pct));
    sweepPercent = clamped;

    if (baStage) {
      baStage.style.setProperty("--sweep", `${clamped}%`);
    }
    if (baAfter) {
      baAfter.style.clipPath = `inset(0 calc(100% - ${clamped}%) 0 0)`;
    }
    if (baDivider) {
      baDivider.style.left = `${clamped}%`;
    }
    if (baRange && document.activeElement !== baRange) {
      baRange.value = Math.round(clamped);
    }
    if (baPercent) {
      baPercent.textContent = `${Math.round(clamped)}%`;
    }
  }

  function stepSweep() {
    if (!pointerActive && baStage) {
      sweepPercent += 0.28;
      if (sweepPercent > 100) {
        sweepPercent = 0;
      }
      applySweep(sweepPercent);
    }
    requestAnimationFrame(stepSweep);
  }

  if (baStage) {
    baStage.addEventListener("mouseenter", () => {
      pointerActive = true;
    });

    baStage.addEventListener("mousemove", (e) => {
      pointerActive = true;
      const rect = baStage.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      applySweep(pct);
    });

    baStage.addEventListener("mouseleave", () => {
      pointerActive = false;
    });

    baStage.addEventListener(
      "touchmove",
      (e) => {
        if (!e.touches.length) return;
        pointerActive = true;
        const rect = baStage.getBoundingClientRect();
        const pct = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
        applySweep(pct);
      },
      { passive: true }
    );

    baStage.addEventListener("touchend", () => {
      pointerActive = false;
    });

    applySweep(sweepPercent);
    requestAnimationFrame(stepSweep);
  }

  if (baRange) {
    baRange.addEventListener("input", (e) => {
      pointerActive = true;
      applySweep(Number(e.target.value));
    });
    baRange.addEventListener("change", () => {
      pointerActive = false;
    });
  }

  baPresets.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetVal = Number(btn.dataset.value);
      if (!Number.isNaN(targetVal)) {
        pointerActive = true;
        applySweep(targetVal);
        setTimeout(() => {
          pointerActive = false;
        }, 1200);
      }
    });
  });

  /* 2. SIDE QUOTE SEMIMODAL DRAWER */
  const backdrop = document.getElementById("semimodalBackdrop");
  const drawer = document.getElementById("semimodalDrawer");
  const closeBtn = document.getElementById("semimodalClose");
  const serviceSelect = document.getElementById("semimodalService");
  const quoteForm = document.getElementById("semimodalForm");
  const statusBox = document.getElementById("semimodalStatus");

  function openSemimodal(serviceLabel) {
    if (!drawer || !backdrop) return;
    if (serviceLabel && serviceSelect) {
      const matched = Array.from(serviceSelect.options).find(
        (opt) =>
          opt.value.toLowerCase() === serviceLabel.toLowerCase() ||
          opt.textContent.toLowerCase().includes(serviceLabel.toLowerCase())
      );
      if (matched) {
        serviceSelect.value = matched.value;
      }
    }
    if (statusBox) {
      statusBox.textContent = "";
      statusBox.classList.remove("is-visible");
    }
    drawer.classList.add("is-open");
    backdrop.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    backdrop.setAttribute("aria-hidden", "false");
  }

  function closeSemimodal() {
    if (!drawer || !backdrop) return;
    drawer.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    backdrop.setAttribute("aria-hidden", "true");
  }

  document.querySelectorAll("[data-open-semimodal]").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (el.hasAttribute("data-semimodal-trigger")) {
        e.preventDefault();
      }
      const service = el.getAttribute("data-service") || "";
      openSemimodal(service);
    });

    if (el.getAttribute("role") === "button") {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const service = el.getAttribute("data-service") || "";
          openSemimodal(service);
        }
      });
    }
  });

  if (closeBtn) closeBtn.addEventListener("click", closeSemimodal);
  if (backdrop) backdrop.addEventListener("click", closeSemimodal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer && drawer.classList.contains("is-open")) {
      closeSemimodal();
    }
  });

  if (quoteForm) {
    quoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(quoteForm);
      const name = fd.get("name") || "Client";
      const service = fd.get("service") || "your project";
      if (statusBox) {
        statusBox.textContent = `Request submitted for ${name} (${service}). We will contact you shortly.`;
        statusBox.classList.add("is-visible");
      }
      quoteForm.reset();
    });
  }

  /* 3. CONTACT PAGE FORM */
  const contactForm = document.getElementById("contactForm");
  const contactMessage = document.getElementById("contactMessage");

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(contactForm);
      const name = fd.get("name") || "Client";
      const service = fd.get("service") || "General Remodeling";
      if (contactMessage) {
        contactMessage.textContent = `Thank you, ${name}. Your inquiry for ${service} has been received and we will follow up soon.`;
        contactMessage.classList.add("is-visible");
      }
      contactForm.reset();
    });
  }

  /* 4. FAQ ACCORDION */
  document.querySelectorAll(".faq-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : trigger.nextElementSibling;
      trigger.setAttribute("aria-expanded", String(!expanded));
      if (panel) {
        panel.hidden = expanded;
      }
    });
  });
});