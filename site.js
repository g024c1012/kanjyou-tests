(function () {
  const pages = [
    { href: "index.html", label: "ホーム", match: /(?:^|\/)(index\.html)?$/i, brand: true },
    { href: "bigfive.html", label: "ビッグファイブ", match: /bigfive\.html$/i },
    { href: "hexaco.html", label: "HEXACO", match: /hexaco\.html$/i },
    { href: "ecr-r.html", label: "愛着", match: /ecr-r\.html$/i },
    { href: "values.html", label: "価値観", match: /values\.html$/i },
    { href: "deep.html", label: "深掘り", match: /deep\.html$/i },
    { href: "state.html", label: "状態・資源", match: /state\.html$/i },
    { href: "tarot.html", label: "タロット", match: /tarot\.html$/i },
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
    const isHome = p.brand && !/\.html$/i.test(file);
    const isPage = !p.brand && p.match.test(file);
    if (isHome || isPage) a.classList.add("active");
    inner.appendChild(a);
  });

  nav.appendChild(inner);
  const scene = document.createElement("div");
  scene.className = "cat-scene";
  scene.setAttribute("aria-hidden", "true");
  scene.innerHTML = [
    '<img src="theme/bg-01.png" alt="" style="left:-12px;top:88px;width:168px">',
    '<img src="theme/bg-04.png" alt="" style="left:36px;top:42%;width:132px;transform:scaleX(-1)">',
    '<img src="theme/bg-05.png" alt="" style="left:-28px;bottom:72px;width:230px">',
    '<img src="theme/bg-02.png" alt="" style="right:-24px;top:64px;width:210px">',
    '<img src="theme/bg-03.png" alt="" style="right:-36px;top:36%;width:210px">',
    '<img src="theme/bg-06.png" alt="" style="right:8px;bottom:78px;width:176px">'
  ].join("");
  const chase = document.createElement("div");
  chase.className = "cat-chase";
  chase.setAttribute("aria-hidden", "true");
  document.body.prepend(nav);
  document.body.prepend(chase);
  document.body.prepend(scene);
  document.body.classList.add("has-site-nav");

  const fix = document.createElement("style");
  fix.textContent = ".progress{top:var(--site-nav-h,52px)!important;z-index:20;}";
  document.head.appendChild(fix);
  const syncNavHeight = () => document.documentElement.style.setProperty("--site-nav-h", nav.offsetHeight + "px");
  syncNavHeight();
  window.addEventListener("resize", syncNavHeight);

  const CREDITS = {
    "bigfive.html": {
      level: "高い", cls: "high",
      body: "<p>性格を5つの特性で測る枠組みとして、いま最も再現されているモデルです。項目は公開尺度 IPIP-NEO-120（Johnson, 2014）の120問に対応しています。IPIPの項目はパブリックドメインです。</p><p>言えることには限界があります。自己報告なので、よく見せたい気持ちが混ざります。下位側面は各4問しかなく、5特性そのものより誤差が大きいです。「高い／低い」は尺度の中央である3との比較で、日本人の平均との比較ではありません。この日本語は、検証済みの公式翻訳ではありません。論文に出ている信頼性の数値を、この文面の数値として扱わないでください。</p>"
    },
    "hexaco.html": {
      level: "高い", cls: "high",
      body: "<p>HEXACO-60（Ashton &amp; Lee, 2009）は、ビッグファイブに「正直さ－謙虚さ」を加えた6因子の短縮版です。正直さ－謙虚さは、ずるさや地位への執着を、ビッグファイブだけでは拾いにくい部分として繰り返し確認されています。</p><p>60問版は各因子10問で、100問版より精度は落ちます。因子によっては内的一貫性がやや低くなることが、原版でも報告されています。この日本語は公式サイトの翻訳ではなく、未検証の意訳です。高低は中央の3との比較で、日本人平均との比較ではありません。</p>"
    },
    "ecr-r.html": {
      level: "高い", cls: "high",
      body: "<p>ECR-R（Fraley, Waller, &amp; Brennan, 2000）は、親密な関係での愛着を「見捨てられ不安」と「親密さの回避」の2軸で測る尺度として、最もよく使われています。この2軸は研究間で再現されています。著者らは、4タイプより2つの点数そのものを見るよう勧めています。</p><p>これは面接で評定する愛着とは別の、質問紙の結果です。4タイプの境界は、このサイトが7段階の中央である4点に置いた線です。日本人の平均が4点という意味ではありません。この日本語は非公式の意訳です。</p>"
    },
    "values.html": {
      level: "やや高い", cls: "mid",
      body: "<p>シュワルツの10の価値観は、多くの国で「円環」の形がおおむね確認されています。PVQ-40はその測定によく使われ、全員の回答平均を引いて優先度を出す採点は、この理論の標準的なやり方です。</p><p>円環は、答える集団によっては崩れます。「宗教・信仰」の1問は、寺社への参拝習慣と信仰を混同しないよう注釈を付けています。質問が聞いているのは、原版どおり信仰です。この日本語全体は公式翻訳ではありません。価値観が近いと関係がうまくいく、という効果は研究では小さめです。性格の類似より常に大きい、とまでは言えません。</p>"
    }
  };

  const fileKey = (file === "" ? "index.html" : file);
  const credit = CREDITS[fileKey];
  if (credit) {
    const card = () => {
      const d = document.createElement("div");
      d.className = "card cred";
      d.innerHTML = `<div class="cred-head"><span class="cred-lv ${credit.cls}">裏付け: ${credit.level}</span><span class="muted">この検査の科学的な位置づけ</span></div>${credit.body}`;
      return d;
    };
    const intro = document.getElementById("intro");
    if (intro) intro.appendChild(card());
    const result = document.getElementById("result");
    if (result) {
      const heading = result.querySelector("h1");
      const node = card();
      if (heading && heading.nextSibling) result.insertBefore(node, heading.nextSibling);
      else result.prepend(node);
    }
  }
})();
