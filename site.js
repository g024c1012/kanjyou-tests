(function () {
  const pages = [
    { href: "index.html", label: "ホーム", match: /(?:^|\/)(index\.html)?$/i, brand: true },
    { href: "bigfive.html", label: "ビッグファイブ", match: /bigfive\.html$/i },
    { href: "hexaco.html", label: "HEXACO", match: /hexaco\.html$/i },
    { href: "ecr-r.html", label: "愛着", match: /ecr-r\.html$/i },
    { href: "values.html", label: "価値観", match: /values\.html$/i },
    { href: "deep.html", label: "深掘り", match: /deep\.html$/i },
  ];
  const path = location.pathname || "";
  const file = path.split("/").pop() || "index.html";

  const nav = document.createElement("nav");
  nav.className = "site-nav";
  nav.setAttribute("aria-label", "サイトメニュー");
  const inner = document.createElement("div");
  inner.className = "site-nav-inner";

  pages.forEach((p) => {
    const a = document.createElement("a");
    a.href = p.href;
    a.textContent = p.brand ? "心理検査セット" : p.label;
    if (p.brand) a.className = "brand";
    const isHome = p.brand && (file === "" || file === "index.html");
    const isPage = !p.brand && p.match.test(file);
    if (isHome || isPage) a.classList.add("active");
    inner.appendChild(a);
  });

  nav.appendChild(inner);
  document.body.prepend(nav);
  document.body.classList.add("has-site-nav");
})();
