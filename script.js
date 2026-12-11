// Navigation, scroll reveals, subtle 3D tilt and email-based contact form.
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuButton?.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
navLinks?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
}));

document.querySelector("#year").textContent = new Date().getFullYear();

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

const progress = document.querySelector(".scroll-progress");
function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
}
window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

// Pointer-based 3D card tilt, disabled for touch/coarse pointers and reduced motion.
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.querySelectorAll("[data-tilt]").forEach(card => {
    card.addEventListener("pointermove", event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 3}deg) rotateX(${-y * 3}deg)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}

// Set your real LinkedIn profile URL here before publishing.
const LINKEDIN_URL = "https://www.linkedin.com/in/praveen-k-283946276/";
document.querySelectorAll("[data-linkedin]").forEach(link => link.href = LINKEDIN_URL);

document.querySelector("#contactForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const recipient = "praveen.kumaran0409@gmail.com";
  const subject = encodeURIComponent(`[Portfolio] ${data.get("subject")}`);
  const body = encodeURIComponent(
    `Name: ${data.get("name")}\nEmail: ${data.get("email")}\n\n${data.get("message")}`
  );
  document.querySelector("#formNote").textContent = "Your email app should open with the message ready to send.";
  window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
});


// Show each project's full breakdown in a centered, scrollable modal.
(() => {
  const overlay = document.createElement("div");
  overlay.className = "project-modal-overlay";
  overlay.setAttribute("aria-hidden", "true");
  overlay.innerHTML = `
    <section class="project-modal" role="dialog" aria-modal="true" aria-labelledby="projectModalTitle" tabindex="-1">
      <button class="project-modal-close" type="button" aria-label="Close project details">×</button>
      <p class="project-modal-kicker">PROJECT BREAKDOWN &amp; OUTPUT EVIDENCE</p>
      <h2 id="projectModalTitle" class="project-modal-title"></h2>
      <div class="project-modal-content"></div>
    </section>`;
  document.body.appendChild(overlay);

  const modal = overlay.querySelector(".project-modal");
  const modalTitle = overlay.querySelector(".project-modal-title");
  const modalContent = overlay.querySelector(".project-modal-content");
  const closeButton = overlay.querySelector(".project-modal-close");
  let previousFocus = null;

  function closeModal() {
    if (!overlay.classList.contains("is-open")) return;
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("project-modal-open");
    modalContent.innerHTML = "";
    previousFocus?.focus();
  }

  document.querySelectorAll(".project-details summary").forEach(summary => {
    summary.addEventListener("click", event => {
      event.preventDefault();
      const card = summary.closest(".project-card");
      const title = card?.querySelector(".project-info h3")?.textContent?.trim() || "Project details";
      const body = summary.parentElement.querySelector(".project-details-body");
      if (!body) return;
      previousFocus = summary;
      modalTitle.textContent = title;
      modalContent.innerHTML = body.innerHTML;
      overlay.classList.add("is-open");
      overlay.setAttribute("aria-hidden", "false");
      document.body.classList.add("project-modal-open");
      closeButton.focus();
    });
  });

  closeButton.addEventListener("click", closeModal);
  overlay.addEventListener("click", event => {
    if (event.target === overlay) closeModal();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeModal();
    if (event.key === "Tab" && overlay.classList.contains("is-open")) {
      const focusable = [...modal.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
})();
