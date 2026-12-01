(() => {
  "use strict";

  const yearElement = document.getElementById("year");
  if (yearElement) yearElement.textContent = String(new Date().getFullYear());

  const themeToggle = document.getElementById("themeToggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const THEME_KEY = "portfolio-theme";

  function readStoredTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  }

  function storeTheme(value) {
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch {
      // The page still works when browser storage is unavailable.
    }
  }

  function syncThemeUI() {
    const isDark = document.body.classList.contains("dark");
    if (themeToggle) {
      themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light theme" : "Switch to dark theme"
      );
    }
    if (themeMeta) {
      themeMeta.setAttribute("content", isDark ? "#111b14" : "#d9f2dc");
    }
  }

  // Restore the user's saved preference before enabling the toggle.
  if (readStoredTheme() === "dark") document.body.classList.add("dark");
  syncThemeUI();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = document.body.classList.toggle("dark");
      storeTheme(isDark ? "dark" : "light");
      syncThemeUI();
    });
  }

  const copyPhoneButton = document.getElementById("copyPhoneBtn");
  const statusMessage = document.getElementById("statusMessage");
  let statusTimer = null;

  function showStatus(message) {
    if (!statusMessage) return;
    statusMessage.textContent = message;
    if (statusTimer !== null) window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => {
      statusMessage.textContent = "";
      statusTimer = null;
    }, 3000);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = text;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.appendChild(temporaryInput);
    temporaryInput.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } finally {
      temporaryInput.remove();
    }
    return copied;
  }

  if (copyPhoneButton) {
    copyPhoneButton.addEventListener("click", async () => {
      const phone = copyPhoneButton.dataset.phone || "";
      if (!phone) {
        showStatus("Phone number is not available.");
        return;
      }
      try {
        const copied = await copyText(phone);
        showStatus(copied ? "Phone number copied." : `Phone number: ${phone}`);
      } catch {
        showStatus(`Phone number: ${phone}`);
      }
    });
  }

  // Highlight the last navigation link whose section has reached the top offset.
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navLinks = Array.from(document.querySelectorAll(".nav a[href^='#']"));
  let scrollPending = false;

  function updateActiveNavigation() {
    let currentId = "";
    for (const section of sections) {
      if (window.scrollY >= section.offsetTop - 130) currentId = section.id;
    }

    const match = navLinks.find(link => link.getAttribute("href") === `#${currentId}`);
    if (!match) return;

    for (const link of navLinks) {
      const active = link === match;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  window.addEventListener("scroll", () => {
    if (scrollPending) return;
    scrollPending = true;
    window.requestAnimationFrame(() => {
      updateActiveNavigation();
      scrollPending = false;
    });
  }, { passive: true });

  window.addEventListener("resize", updateActiveNavigation, { passive: true });
  updateActiveNavigation();
})();
