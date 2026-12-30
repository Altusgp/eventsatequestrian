{
  // Phone menu: the menu button opens and closes the links and the Reserve button (styles in site.css).
  const nav = document.querySelector(".top nav"), menuBtn = nav && nav.querySelector(".menu-btn");
  if (menuBtn) {
    const isOpen = () => nav.classList.contains("open");
    const setMenu = open => { nav.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); };
    menuBtn.addEventListener("click", () => setMenu(!isOpen()));
    nav.addEventListener("click", e => { if (e.target.closest(".links a, .book")) setMenu(false); });
    document.addEventListener("click", e => { if (isOpen() && !nav.contains(e.target)) setMenu(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && isOpen()) { setMenu(false); menuBtn.focus(); } });
    matchMedia("(min-width: 801px)").addEventListener("change", e => { if (e.matches) setMenu(false); });
  }

  // Inquiries are emailed through EmailJS, using the same service and email template as the
  // previous version of this site (see emailjs-template.html for the template's layout).
  const EMAILJS = { service: "service_00va7ij", template: "template_hzm7mqf", publicKey: "Mi-GrkozRLtT-8Jg5" };
  let emailjsReady;
  const loadEmailJS = () => emailjsReady ||= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
    s.onload = () => { window.emailjs.init({ publicKey: EMAILJS.publicKey }); resolve(window.emailjs); };
    s.onerror = () => { emailjsReady = null; reject(new Error("EmailJS did not load")); };
    document.head.append(s);
  });
  // Start loading as soon as someone begins filling in a form, so sending is quick.
  document.addEventListener("focusin", e => { if (e.target.form) loadEmailJS().catch(() => {}); });

  // "2027-06-12" -> "Saturday, June 12, 2027" (built from parts, so it never shifts a day).
  const niceDate = s => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    return m ? new Date(m[1], m[2] - 1, m[3]).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : s;
  };

  // Fit any of the site's inquiry forms to the email template's fields; everything else goes in the message.
  const emailParams = form => {
    const data = new FormData(form);
    const take = key => { const v = String(data.get(key) || "").trim(); data.delete(key); return v; };
    const kind = take("Inquiry type");
    const params = {
      name: take("Full name"),
      email: take("Email"),
      phone: take("Phone") || "Not given",
      type: take("Event type") || kind,
      date: niceDate(take("Preferred date")) || "Not given",
      time: new Date().toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "full", timeStyle: "short" }) + " (Kentucky time)",
    };
    params.reply_to = params.email;
    const note = take("Anything else we should know?");
    const lines = [`Sent from the ${kind.toLowerCase()} inquiry form.`];
    // Field names carry hints for guests, such as "Guest count (up to 150)"; the email drops them.
    for (const [key, value] of data) if (String(value).trim()) lines.push(`${key.replace(/\s*\(.*\)$/, "")}: ${String(value).trim()}`);
    if (note) lines.push("", note);
    params.message = lines.join("\n");
    return params;
  };

  // "Choose" buttons fill the matching field in that page's inquiry form.
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-pick]");
    if (!b) return;
    const field = document.getElementById(b.dataset.pick), on = b.getAttribute("aria-pressed") !== "true";
    field.value = on ? b.value : "";
    field.dispatchEvent(new Event("input", { bubbles: true }));
    sync(field);
  });
  const sync = field => document.querySelectorAll(`[data-pick="${field.id}"]`).forEach(b => {
    const on = b.value === field.value;
    b.setAttribute("aria-pressed", on);
    b.textContent = on ? "Added to inquiry" : "Choose";
    b.setAttribute("aria-label", `${b.value}: ${b.textContent}`);
  });
  const syncAll = () => document.querySelectorAll("select").forEach(sync);
  syncAll();
  addEventListener("site:refresh", syncAll);
  document.addEventListener("change", e => e.target.id && sync(e.target));

  document.addEventListener("submit", async e => {
    e.preventDefault();
    const form = e.target, msg = form.querySelector(".msg"), btn = form.querySelector("button");
    if (window.SITE_PREVIEW) { msg.textContent = "This is a preview, so nothing was sent."; return; }
    btn.disabled = true; msg.textContent = "Sending your inquiry.";
    try {
      const emailjs = await loadEmailJS();
      await emailjs.send(EMAILJS.service, EMAILJS.template, emailParams(form));
      form.reset(); form.querySelectorAll("select").forEach(sync);
      msg.textContent = "Thank you. Your inquiry is on its way, and we will be in touch about your date.";
    } catch (err) {
      console.error("Inquiry not sent:", err);
      msg.textContent = "Your inquiry did not go through. Please try again.";
    }
    btn.disabled = false;
  });

  // Gallery viewer: click a photo, then use the buttons or arrow keys.
  const viewer = document.getElementById("viewer");
  if (viewer) {
    let shots = [], at = 0;
    const show = i => {
      at = (i + shots.length) % shots.length;
      const big = viewer.querySelector("img");
      big.src = shots[at].src; big.alt = shots[at].alt;
      viewer.querySelector("p").textContent = `${shots[at].alt} (${at + 1} of ${shots.length})`;
    };
    document.addEventListener("click", e => {
      const ph = e.target.closest(".ph");
      if (!ph) return;
      shots = [...document.querySelectorAll(".ph img")];
      show(shots.indexOf(ph.querySelector("img")));
      viewer.showModal();
    });
    document.getElementById("v-prev").addEventListener("click", () => show(at - 1));
    document.getElementById("v-next").addEventListener("click", () => show(at + 1));
    document.getElementById("v-close").addEventListener("click", () => viewer.close());
    viewer.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft") show(at - 1);
      if (e.key === "ArrowRight") show(at + 1);
    });
  }
}
