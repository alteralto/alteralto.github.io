(() => {
  "use strict";

  /* ---------- Язык ---------- */

  const languageButtons = document.querySelectorAll("[data-set-lang]");
  const localizedContent = document.querySelectorAll("[data-lang-content]");
  const localizedLabels = document.querySelectorAll("[data-aria-en][data-aria-ru]");
  const description = document.querySelector('meta[name="description"]');
  const openGraphTitle = document.querySelector('meta[property="og:title"]');
  const openGraphDescription = document.querySelector('meta[property="og:description"]');
  const page = document.body.dataset.page === "architecture" ? "architecture" : "home";

  const metadata = {
    home: {
      en: {
        title: "Alexey Tkachenko — ML/AI Engineer",
        description: "Portfolio of Alexey Tkachenko, an ML/AI engineer building production LLM, RAG, agentic AI, and applied machine learning systems.",
        ogDescription: "Production-oriented LLM, RAG, agentic AI, and applied machine learning systems."
      },
      ru: {
        title: "Алексей Ткаченко — ML/AI-инженер",
        description: "Портфолио Алексея Ткаченко: production LLM/RAG, агентные AI-системы и прикладное машинное обучение.",
        ogDescription: "Production-ориентированные LLM/RAG, агентные AI-системы и прикладное машинное обучение."
      }
    },
    architecture: {
      en: {
        title: "Alexey Tkachenko — Architecture Portfolio",
        description: "Curated architecture portfolio of Alexey Tkachenko: residential planning, masterplanning, and the domain foundation behind construction AI work.",
        ogDescription: "Selected architecture work and its connection to construction AI, building codes, and urban systems."
      },
      ru: {
        title: "Алексей Ткаченко — архитектурное портфолио",
        description: "Избранные архитектурные работы Алексея Ткаченко: жилые планировки, генплан и предметная основа AI для строительства.",
        ogDescription: "Архитектурные работы и их связь с AI-нормоконтролем, строительными нормами и городскими системами."
      }
    }
  };

  function setLanguage(language, persist = true) {
    const nextLanguage = language === "ru" ? "ru" : "en";
    const nextMetadata = metadata[page][nextLanguage];

    document.documentElement.lang = nextLanguage;
    document.documentElement.dataset.lang = nextLanguage;

    localizedContent.forEach((element) => {
      element.hidden = element.dataset.langContent !== nextLanguage;
    });

    localizedLabels.forEach((element) => {
      element.setAttribute("aria-label", element.dataset[`aria${nextLanguage === "ru" ? "Ru" : "En"}`]);
    });

    languageButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.setLang === nextLanguage));
    });

    document.title = nextMetadata.title;
    description?.setAttribute("content", nextMetadata.description);
    openGraphTitle?.setAttribute("content", nextMetadata.title);
    openGraphDescription?.setAttribute("content", nextMetadata.ogDescription);

    if (persist) {
      try {
        localStorage.setItem("portfolio-language", nextLanguage);
      } catch {
        // Переключение работает и без localStorage.
      }
    }
  }

  languageButtons.forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.setLang));
  });

  let storedLanguage = "en";
  try {
    storedLanguage = localStorage.getItem("portfolio-language") || "en";
  } catch {
    storedLanguage = "en";
  }

  setLanguage(storedLanguage, false);

  /* ---------- Тема ---------- */

  const themeToggle = document.querySelector("[data-theme-toggle]");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  function currentTheme() {
    const forced = document.documentElement.dataset.theme;
    if (forced === "light" || forced === "dark") {
      return forced;
    }
    return systemDark.matches ? "dark" : "light";
  }

  function syncThemeUi() {
    const theme = currentTheme();
    themeToggle?.setAttribute("aria-pressed", String(theme === "dark"));
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute("content", theme === "dark" ? "#0b0d0f" : "#e5e0d0"));
  }

  themeToggle?.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("portfolio-theme", next);
    } catch {
      // Переключение работает и без localStorage.
    }
    syncThemeUi();
  });

  systemDark.addEventListener?.("change", syncThemeUi);
  syncThemeUi();

  /* ---------- Появление при скролле ---------- */

  const revealTargets = document.querySelectorAll("[data-reveal]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!("IntersectionObserver" in window) || reducedMotion.matches) {
    revealTargets.forEach((element) => element.classList.add("rv-in"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("rv-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    // Элементы, уже попавшие в вьюпорт, показываем сразу — не ждём колбэка.
    function revealInView() {
      revealTargets.forEach((element) => {
        if (element.classList.contains("rv-in")) {
          return;
        }
        const box = element.getBoundingClientRect();
        if (box.top < window.innerHeight * 0.97 && box.bottom > 0) {
          element.classList.add("rv-in");
        }
      });
    }

    revealTargets.forEach((element) => observer.observe(element));
    revealInView();

    // Failsafe: если колбэки IO троттлятся (фоновые вкладки, встроенные
    // iframe), тот же расчёт выполняется на скролле — контент не может
    // остаться скрытым.
    window.addEventListener("scroll", revealInView, { passive: true });
    window.addEventListener("resize", revealInView, { passive: true });
  }
})();
