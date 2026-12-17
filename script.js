const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
document.documentElement.classList.add("js");

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
const navLinks = document.querySelectorAll(".navlist a");
const sections = document.querySelectorAll("main section[id]");
const progress = document.querySelector(".progress");
const year = document.getElementById("year");

if (year) {
    year.textContent = String(new Date().getFullYear());
}

/* ---------- Mobile menu ---------- */
const setNav = (open) => {
    document.body.classList.toggle("nav-open", open);
    menuToggle?.setAttribute("aria-expanded", String(open));
    menuToggle?.setAttribute("aria-label", open ? "Close menu" : "Open menu");
};

menuToggle?.addEventListener("click", () => setNav(!document.body.classList.contains("nav-open")));
nav?.addEventListener("click", (event) => {
    if (event.target.closest("a")) setNav(false);
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setNav(false);
});

/* ---------- Scroll state, progress, active link ---------- */
let lastActive = "";
const onScroll = () => {
    document.body.classList.toggle("is-scrolled", window.scrollY > 20);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress?.style.setProperty("--p", max > 0 ? String(window.scrollY / max) : "0");

    const mark = window.innerHeight * 0.4;
    let current = sections[0]?.id;
    sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= mark) current = section.id;
    });
    if (current === lastActive) return;
    lastActive = current;
    navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${current}`));
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Count-up numbers ---------- */
const runCount = (el) => {
    const to = Number(el.dataset.to);
    const suffix = el.dataset.suffix || "";
    if (reduceMotion) {
        el.textContent = `${to}${suffix}`;
        return;
    }
    const start = performance.now();
    const tick = (now) => {
        const t = Math.min((now - start) / 1300, 1);
        el.textContent = `${Math.round(to * (1 - Math.pow(1 - t, 3)))}${suffix}`;
        if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
};

/* ---------- Reveal on scroll (staggered) ---------- */
const reveals = document.querySelectorAll(".rv");
const counts = document.querySelectorAll(".count");
if ("IntersectionObserver" in window) {
    reveals.forEach((el) => {
        const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("rv"));
        el.style.setProperty("--d", `${Math.min(siblings.indexOf(el), 6) * 70}ms`);
    });
    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("in");
            io.unobserve(entry.target);
        });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach((el) => io.observe(el));

    const co = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            runCount(entry.target);
            co.unobserve(entry.target);
        });
    }, { threshold: 0.4 });
    counts.forEach((el) => co.observe(el));
} else {
    reveals.forEach((el) => el.classList.add("in"));
}

/* ---------- Role rotator ---------- */
const rotator = document.querySelector(".rotator");
if (rotator && !reduceMotion) {
    const words = rotator.dataset.words.split("|");
    let w = 0;
    let c = words[0].length;
    let deleting = false;
    const step = () => {
        const word = words[w];
        c += deleting ? -1 : 1;
        rotator.textContent = word.slice(0, c);
        let delay = deleting ? 35 : 70;
        if (!deleting && c === word.length) {
            deleting = true;
            delay = 1800;
        } else if (deleting && c === 0) {
            deleting = false;
            w = (w + 1) % words.length;
            delay = 300;
        }
        setTimeout(step, delay);
    };
    setTimeout(step, 2000);
}

/* ---------- Experience tabs ---------- */
const tabs = document.querySelectorAll(".tabs [role='tab']");
const selectTab = (tab) => {
    tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
    });
};
tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
        selectTab(next);
        next.focus();
    });
});

/* ---------- Project filter ---------- */
const filterButtons = document.querySelectorAll(".filter-btn");
const projects = document.querySelectorAll(".project");
filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const filter = button.dataset.filter;
        filterButtons.forEach((item) => {
            item.classList.toggle("is-active", item === button);
            item.setAttribute("aria-pressed", String(item === button));
        });
        projects.forEach((card) => {
            const show = filter === "all" || (card.dataset.tags || "").split(" ").includes(filter);
            card.classList.toggle("is-hidden", !show);
        });
    });
});

/* ---------- Pointer effects: spotlight, tilt, magnetic ---------- */
if (finePointer && !reduceMotion) {
    document.querySelectorAll(".spot").forEach((el) => {
        el.addEventListener("pointermove", (e) => {
            const r = el.getBoundingClientRect();
            el.style.setProperty("--mx", `${e.clientX - r.left}px`);
            el.style.setProperty("--my", `${e.clientY - r.top}px`);
        });
    });

    document.querySelectorAll(".tilt").forEach((el) => {
        const max = el.classList.contains("dash") ? 7 : 4;
        el.addEventListener("pointermove", (e) => {
            const r = el.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            el.style.transition = "transform 0.12s ease-out";
            el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateZ(0)`;
        });
        el.addEventListener("pointerleave", () => {
            el.style.transition = "transform 0.5s ease";
            el.style.transform = "";
        });
    });

    document.querySelectorAll(".magnetic").forEach((el) => {
        el.addEventListener("pointermove", (e) => {
            const r = el.getBoundingClientRect();
            const x = (e.clientX - (r.left + r.width / 2)) * 0.18;
            const y = (e.clientY - (r.top + r.height / 2)) * 0.28;
            el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        });
        el.addEventListener("pointerleave", () => {
            el.style.transform = "";
        });
    });
}

/* =========================================================
   UX upgrade layer
   ========================================================= */

/* ---------- Toast ---------- */
const toastEl = document.querySelector(".toast");
let toastTimer;
const toast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
};

const copyText = async (text, label) => {
    try {
        await navigator.clipboard.writeText(text);
        toast(`${label} copied`);
    } catch (err) {
        toast(`Copy failed. ${label}: ${text}`);
    }
};

document.querySelectorAll(".copy").forEach((btn) => {
    btn.addEventListener("click", () => copyText(btn.dataset.copy, btn.dataset.label || "Text"));
});

/* ---------- Hero headline word reveal ---------- */
const h1 = document.querySelector(".hero h1");
if (h1 && !reduceMotion) {
    let i = 0;
    const makeWord = (text, grad) => {
        const span = document.createElement("span");
        span.className = grad ? "w grad" : "w";
        span.style.setProperty("--i", String(i++));
        span.textContent = text;
        return span;
    };
    const wrap = (node, grad) => {
        [...node.childNodes].forEach((child) => {
            if (child.nodeType === Node.TEXT_NODE) {
                const frag = document.createDocumentFragment();
                child.textContent.split(/(\s+)/).forEach((part) => {
                    if (!part) return;
                    frag.append(/^\s+$/.test(part) ? document.createTextNode(" ") : makeWord(part, grad));
                });
                child.replaceWith(frag);
            } else if (child.classList?.contains("grad")) {
                wrap(child, true);
                child.replaceWith(...child.childNodes);
            }
        });
    };
    h1.setAttribute("aria-label", h1.textContent.trim());
    wrap(h1, false);
}

/* ---------- Hiring lens ---------- */
const lensTabs = document.querySelectorAll(".lens-tabs [role='tab']");
const selectLens = (tab) => {
    lensTabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
    });
};
lensTabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectLens(tab));
    tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const next = lensTabs[(i + (e.key === "ArrowRight" ? 1 : -1) + lensTabs.length) % lensTabs.length];
        selectLens(next);
        next.focus();
    });
});

document.querySelectorAll("[data-lens-filter]").forEach((link) => {
    link.addEventListener("click", () => {
        document.querySelector(`.filter-btn[data-filter="${link.dataset.lensFilter}"]`)?.click();
    });
});

/* ---------- Theme toggle ---------- */
const root = document.documentElement;
const themeBtn = document.querySelector(".theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');
const currentTheme = () => (root.getAttribute("data-theme") === "light" ? "light" : "dark");
const applyTheme = (theme, save = true) => {
    root.setAttribute("data-theme", theme);
    themeBtn?.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
    themeMeta?.setAttribute("content", theme === "light" ? "#f4f6fb" : "#05070d");
    if (save) {
        try { localStorage.setItem("theme", theme); } catch (e) { /* storage unavailable */ }
    }
};
const toggleTheme = () => applyTheme(currentTheme() === "light" ? "dark" : "light");
applyTheme(currentTheme(), false);
themeBtn?.addEventListener("click", toggleTheme);

/* ---------- Section dot nav ---------- */
const dotnav = document.querySelector(".dotnav");
if (dotnav) {
    const labels = { home: "Home", impact: "Impact", experience: "Experience", projects: "Projects", skills: "Skills", credentials: "Awards", contact: "Contact" };
    sections.forEach((s) => {
        const a = document.createElement("a");
        a.href = `#${s.id}`;
        a.dataset.label = labels[s.id] || s.id;
        a.setAttribute("aria-label", labels[s.id] || s.id);
        dotnav.append(a);
    });
}

const syncDots = () => {
    const mark = window.innerHeight * 0.4;
    let current = sections[0]?.id;
    sections.forEach((s) => {
        if (s.getBoundingClientRect().top <= mark) current = s.id;
    });
    dotnav?.querySelectorAll("a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
};

/* ---------- Floating actions, past-hero state ---------- */
const fab = document.querySelector(".fab");
fab?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
const onScrollUx = () => {
    const y = window.scrollY;
    fab?.classList.toggle("show", y > 900);
    document.body.classList.toggle("past-hero", y > 600);
    syncDots();
};
window.addEventListener("scroll", onScrollUx, { passive: true });
onScrollUx();

/* ---------- Background parallax ---------- */
if (finePointer && !reduceMotion) {
    const blobs = document.querySelectorAll(".blob");
    let raf = 0;
    window.addEventListener("pointermove", (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
            raf = 0;
            const x = e.clientX / window.innerWidth - 0.5;
            const y = e.clientY / window.innerHeight - 0.5;
            blobs.forEach((b, i) => {
                const d = (i + 1) * 14;
                b.style.translate = `${(-x * d).toFixed(1)}px ${(-y * d).toFixed(1)}px`;
            });
        });
    }, { passive: true });
}

/* ---------- Command palette ---------- */
const palette = document.getElementById("palette");
const palInput = palette?.querySelector(".pal-input");
const palList = palette?.querySelector(".pal-list");
const EMAIL = "basavanagowdadk@gmail.com";

const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
const commands = [
    { label: "Go to Home", group: "Navigate", run: () => goTo("home") },
    { label: "Go to Impact", group: "Navigate", run: () => goTo("impact") },
    { label: "Go to Experience", group: "Navigate", run: () => goTo("experience") },
    { label: "Go to Projects", group: "Navigate", run: () => goTo("projects") },
    { label: "Go to Skills", group: "Navigate", run: () => goTo("skills") },
    { label: "Go to Awards", group: "Navigate", run: () => goTo("credentials") },
    { label: "Go to Contact", group: "Navigate", run: () => goTo("contact") },
    { label: "Download resume (PDF)", group: "Action", run: () => {
        const a = document.createElement("a");
        a.href = "Basavanagowda_DK_Resume.pdf";
        a.download = "Basavanagowda_DK_Resume.pdf";
        document.body.append(a);
        a.click();
        a.remove();
        toast("Downloading resume");
    } },
    { label: "Send an email", group: "Action", run: () => { window.location.href = `mailto:${EMAIL}?subject=Opportunity%20for%20Basavanagowda%20DK`; } },
    { label: "Copy email address", group: "Action", run: () => copyText(EMAIL, "Email") },
    { label: "Call +91 97418 18898", group: "Action", run: () => { window.location.href = "tel:+919741818898"; } },
    { label: "Open LinkedIn", group: "Link", run: () => window.open("https://www.linkedin.com/in/basavanagowda-d-k-b6b56a1a2", "_blank", "noopener") },
    { label: "Open GitHub", group: "Link", run: () => window.open("https://github.com/BASAVANAGOWDADK", "_blank", "noopener") },
    { label: "Toggle light / dark theme", group: "Action", run: toggleTheme }
];

let palItems = [];
let palIndex = 0;
let palReturnFocus = null;

const renderPalette = () => {
    const q = palInput.value.trim().toLowerCase();
    palItems = commands.filter((c) => `${c.label} ${c.group}`.toLowerCase().includes(q));
    palIndex = Math.min(palIndex, Math.max(palItems.length - 1, 0));
    palList.replaceChildren();
    if (!palItems.length) {
        const empty = document.createElement("li");
        empty.className = "pal-empty";
        empty.textContent = "No matching command";
        palList.append(empty);
        return;
    }
    palItems.forEach((c, i) => {
        const li = document.createElement("li");
        li.setAttribute("role", "option");
        li.setAttribute("aria-selected", String(i === palIndex));
        const label = document.createElement("span");
        label.textContent = c.label;
        const group = document.createElement("small");
        group.textContent = c.group;
        li.append(label, group);
        li.addEventListener("click", () => runPalette(i));
        li.addEventListener("pointermove", () => {
            if (palIndex === i) return;
            palIndex = i;
            palList.querySelectorAll("li").forEach((el, j) => el.setAttribute("aria-selected", String(j === i)));
        });
        palList.append(li);
    });
};

const openPalette = () => {
    if (!palette) return;
    palReturnFocus = document.activeElement;
    palette.hidden = false;
    palInput.value = "";
    palIndex = 0;
    renderPalette();
    palInput.focus();
};

const closePalette = () => {
    if (!palette || palette.hidden) return;
    palette.hidden = true;
    palReturnFocus?.focus?.();
};

const runPalette = (i) => {
    const cmd = palItems[i];
    closePalette();
    cmd?.run();
};

document.querySelector(".cmdk-open")?.addEventListener("click", openPalette);
palInput?.addEventListener("input", () => { palIndex = 0; renderPalette(); });
palette?.addEventListener("pointerdown", (e) => {
    if (e.target === palette) closePalette();
});

document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        palette?.hidden ? openPalette() : closePalette();
        return;
    }
    if (!palette || palette.hidden) return;
    if (e.key === "Escape") {
        closePalette();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!palItems.length) return;
        palIndex = (palIndex + (e.key === "ArrowDown" ? 1 : -1) + palItems.length) % palItems.length;
        palList.querySelectorAll("li").forEach((el, j) => el.setAttribute("aria-selected", String(j === palIndex)));
        palList.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
        e.preventDefault();
        if (palItems.length) runPalette(palIndex);
    } else if (e.key === "Tab") {
        e.preventDefault();
    }
});
