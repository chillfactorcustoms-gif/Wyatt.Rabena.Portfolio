(() => {
    "use strict";

    const reader = document.getElementById("portfolioReader");
    const spreads = [...document.querySelectorAll(".spread")];
    const openButtons = document.querySelectorAll("[data-open-book]");
    const closeButtons = document.querySelectorAll("[data-close-book]");
    const previous = document.getElementById("prevSpread");
    const next = document.getElementById("nextSpread");
    const status = document.getElementById("pageStatus");
    const dots = document.getElementById("pageDots");
    const jumpButtons = document.querySelectorAll("[data-jump]");

    if (!reader || !spreads.length || !previous || !next || !status || !dots) {
        console.error("Portfolio book elements are missing.");
        return;
    }

    let current = 0;
    let focusBeforeOpen = null;
    let touchX = null;

    function showSpread(index) {
        current = Math.max(0, Math.min(spreads.length - 1, index));

        spreads.forEach((spread, i) => {
            const active = i === current;
            spread.classList.toggle("active", active);
            spread.setAttribute("aria-hidden", String(!active));
        });

        status.textContent = `SPREAD ${current + 1} OF ${spreads.length}`;
        previous.disabled = current === 0;
        next.disabled = current === spreads.length - 1;

        [...dots.children].forEach((dot, i) => {
            if (i === current) {
                dot.setAttribute("aria-current", "page");
            } else {
                dot.removeAttribute("aria-current");
            }
        });

        const title = spreads[current].dataset.title || "PORTFOLIO";

        jumpButtons.forEach(button => {
            button.classList.toggle(
                "selected",
                button.dataset.jump === String(current)
            );
        });

        reader.setAttribute(
            "aria-label",
            `Wyatt Rabena portfolio, ${title}, spread ${current + 1} of ${spreads.length}`
        );
    }

    function openBook(index = 0) {
        focusBeforeOpen = document.activeElement;
        reader.classList.add("is-open");
        reader.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";

        showSpread(Number.isFinite(index) ? index : 0);

        closeButtons[0]?.focus();
    }

    function closeBook() {
        reader.classList.remove("is-open");
        reader.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";

        if (focusBeforeOpen) {
            focusBeforeOpen.focus();
        }
    }

    spreads.forEach((spread, index) => {
        const dot = document.createElement("button");

        dot.type = "button";
        dot.setAttribute(
            "aria-label",
            `Open spread ${index + 1}: ${spread.dataset.title || "Portfolio"}`
        );

        dot.addEventListener("click", () => showSpread(index));
        dots.appendChild(dot);
    });

    openButtons.forEach(button => {
        button.addEventListener("click", () => {
            openBook(Number(button.dataset.go || 0));
        });
    });

    closeButtons.forEach(button => {
        button.addEventListener("click", closeBook);
    });

    previous.addEventListener("click", () => {
        showSpread(current - 1);
    });

    next.addEventListener("click", () => {
        showSpread(current + 1);
    });

    jumpButtons.forEach(button => {
        button.addEventListener("click", () => {
            showSpread(Number(button.dataset.jump));
        });
    });

    document.addEventListener("keydown", event => {
        if (!reader.classList.contains("is-open")) return;

        if (event.key === "Escape") closeBook();
        if (event.key === "ArrowLeft") showSpread(current - 1);
        if (event.key === "ArrowRight") showSpread(current + 1);
    });

    reader.addEventListener("touchstart", event => {
        touchX = event.changedTouches[0].clientX;
    }, { passive: true });

    reader.addEventListener("touchend", event => {
        if (touchX === null) return;

        const delta = event.changedTouches[0].clientX - touchX;

        if (Math.abs(delta) > 55) {
            showSpread(current + (delta < 0 ? 1 : -1));
        }

        touchX = null;
    }, { passive: true });

    showSpread(0);
})();