// The gym's news on the website. Runs before site.js, so the cards fade in like the rest of the page.
(function () {
  // ===== Add news here =====
  // Newest first or in any order: the page sorts by date, pinned items first.
  // Each item:
  //   date:   "YYYY-MM-DD"  the day it's announced (required)
  //   title:  short headline (required)
  //   text:   one to three sentences (required)
  //   image:  optional photo in img/news/, for example "img/news/kok-december.jpg" (wide, about 1200x675, under 200 KB)
  //   alt:    what the photo shows (needed when there is an image)
  //   link:   optional { href: "https://..." or "#contact", label: "Book a free trial" }
  //   pinned: optional true, for important notices such as closures; shown first with a red "Notice" label
  //   until:  optional "YYYY-MM-DD", the last day it shows (for example the end of a holiday closure)
  //
  // Example (copy it above the closing bracket and change it):
  //   { date: "2026-12-01", title: "Fight night at King of Kings", text: "Three of our fighters step into the ring on 13 December. Come and support the team.",
  //     image: "img/news/kok-december.jpg", alt: "ALEXY Team fighters before a King of Kings event", link: { href: "https://www.facebook.com/ALEXYmuaythai/", label: "Follow on Facebook" } },
  //
  // With no current items, the News section and its menu link stay hidden.
  const NEWS = [
  ];

  const SHOW = 3;     // cards shown at first
  const MAX = 9;      // cards after "Show more"

  const section = document.getElementById("news");
  const list = document.getElementById("news-list");
  if (!section || !list) return;

  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;  // the visitor's own date
  const valid = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "");
  const safeHref = (h) => typeof h === "string" && (/^https:\/\//.test(h) || /^#[a-z-]+$/.test(h) || /^tel:\+?\d+$/.test(h));
  const items = NEWS
    .filter((n) => n && valid(n.date) && n.date <= today && n.title && n.text && (!n.until || !valid(n.until) || n.until >= today))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.date.localeCompare(a.date))
    .slice(0, MAX);
  if (!items.length) return;

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const nice = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  items.forEach((n, i) => {
    const card = el("article", "news-card reveal" + (n.pinned ? " pinned" : "") + (i >= SHOW ? " more" : ""));
    card.style.setProperty("--d", (i % 3) * 0.09 + "s");
    if (n.image && /^img\//.test(n.image)) {
      const img = el("img");
      img.src = n.image;
      img.alt = n.alt || "";
      img.loading = "lazy";
      card.append(img);
    }
    const body = el("div", "news-body");
    const meta = el("p", "news-meta");
    if (n.pinned) meta.append(el("span", "news-tag", "Notice"));
    const time = el("time", "", nice(n.date));
    time.dateTime = n.date;
    meta.append(time);
    body.append(meta, el("h3", "", n.title), el("p", "news-text", n.text));
    if (n.link && safeHref(n.link.href)) {
      const a = el("a", "news-link", (n.link.label || "Read more") + " →");
      a.href = n.link.href;
      if (/^https:/.test(n.link.href)) { a.target = "_blank"; a.rel = "noopener"; }
      body.append(a);
    }
    card.append(body);
    list.append(card);
  });

  if (items.length > SHOW) {
    const more = el("button", "btn btn-ghost news-more", "Show more news");
    more.type = "button";
    more.addEventListener("click", () => {
      list.querySelectorAll(".news-card.more").forEach((c) => c.classList.remove("more"));
      more.remove();
    });
    list.after(more);
  }

  section.hidden = false;
  document.querySelectorAll('a[href="#news"]').forEach((a) => {
    const li = a.closest("li");
    (li || a).hidden = false;
  });
})();
