(function () {
  "use strict";

  var API_BASE = ((window.PORTFOLIO_CONFIG || {}).apiBase || "").replace(/\/+$/, "");

  function fetchJSON(url) {
    return fetch(url, { signal: AbortSignal.timeout(6000) }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    });
  }

  // Try the live API first; if it is unset, down or slow, use the bundled copy.
  function loadPortfolio() {
    var bundled = function () { return fetchJSON("data/portfolio.json"); };
    if (!API_BASE) return bundled();
    return fetchJSON(API_BASE + "/api/portfolio").catch(function (err) {
      console.warn("Backend unreachable, using bundled data:", err);
      return bundled();
    });
  }

  // Only ever link to http(s) URLs, whatever the data says.
  function safeUrl(url) {
    try {
      var parsed = new URL(url);
      return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : null;
    } catch (e) {
      return null;
    }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function link(href, label, className) {
    var url = safeUrl(href);
    if (!url) return null;
    var a = el("a", className, label);
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    return a;
  }

  function tags(list) {
    var ul = el("ul", "tags small");
    (list || []).forEach(function (t) { if (t) ul.append(el("li", null, t)); });
    return ul.children.length ? ul : null;
  }

  function append(parent, children) {
    children.forEach(function (c) { if (c) parent.append(c); });
    return parent;
  }

  // ---- curated projects ----
  function projectCard(p) {
    var card = el("article", "card project");
    var head = el("div", "card-head");
    append(head, [el("h3", null, p.name || "Untitled"), p.status ? el("span", "badge", p.status) : null]);
    var links = el("p", "links");
    append(links, [link(p.live_url, "Live ↗", "btn small")]);
    (p.repos || []).forEach(function (r) { append(links, [link(r.url, r.name, "btn small ghost")]); });
    return append(card, [
      head,
      p.summary ? el("p", null, p.summary) : null,
      p.description ? el("p", "muted", p.description) : null,
      tags(p.tech),
      links.children.length ? links : null
    ]);
  }

  // ---- repos (selected and recent) ----
  function repoCard(r) {
    var card = el("article", "card");
    var links = el("p", "links");
    append(links, [link(r.live_url, "Live ↗", "btn small"), link(r.url, "Code", "btn small ghost")]);
    return append(card, [
      el("h4", null, r.name || "Untitled"),
      el("p", null, r.summary || "No description yet."),
      tags([r.language]),
      links.children.length ? links : null
    ]);
  }

  function reviewCard(r) {
    var card = el("figure", "card review");
    var who = el("figcaption");
    var name = link(r.link, r.author) || el("strong", null, r.author);
    append(who, [name, r.role ? el("span", "muted", " · " + r.role) : null]);
    return append(card, [el("blockquote", null, "“" + r.text + "”"), who]);
  }

  function fill(id, items, make) {
    var box = document.getElementById(id);
    if (!box) return 0;
    box.textContent = "";
    items.forEach(function (item) { box.append(make(item)); });
    return items.length;
  }

  function show(id, visible) {
    var node = document.getElementById(id);
    if (node) node.hidden = !visible;
  }

  function render(data) {
    var projects = fill("projects-list", data.projects || [], projectCard);
    var selected = fill("selected-list", data.selected || [], repoCard);
    var recent = fill("recent-list", data.recent || [], repoCard);
    var reviews = fill("reviews-list", data.reviews || [], reviewCard);

    show("projects-block", projects > 0);
    show("selected-block", selected > 0);
    show("recent-block", recent > 0);
    show("reviews-section", reviews > 0);
    show("reviews-link", reviews > 0);
    document.getElementById("repos-status").textContent =
      projects + selected + recent > 0 ? "" : "No projects published yet.";
  }

  loadPortfolio()
    .then(function (data) {
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Unexpected data format");
      render(data);
    })
    .catch(function (err) {
      console.error(err);
      document.getElementById("repos-status").textContent =
        "Projects are temporarily unavailable. You can find everything on my GitHub.";
    });
})();
