/* Club Nocturno Research — optional Google website translation.
 * Only the public canonical URL is sent to Google after a visitor follows the link.
 * Browser language is read locally; no geolocation, tracking, cookies or API key.
 */
(function () {
  "use strict";
  var origin = "https://goodbyevyou.github.io";
  var base = "/clubnocturno-research/";
  if (window.location.origin !== origin) return;
  var canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical || document.getElementById("cn-research-translation")) return;
  var original;
  try { original = new URL(canonical.href); } catch (error) { return; }
  if (original.origin !== origin || !original.pathname.startsWith(base)) return;
  var main = document.querySelector("main");
  if (!main) return;
  var languages = [
    ["es","Español (original)"],["en","English"],["pt","Português"],
    ["fr","Français"],["de","Deutsch"],["it","Italiano"],["nl","Nederlands"],
    ["ca","Català"],["pl","Polski"],["sv","Svenska"],["da","Dansk"],
    ["fi","Suomi"],["no","Norsk"],["el","Ελληνικά"],["tr","Türkçe"],
    ["ru","Русский"],["uk","Українська"],["ar","العربية"],["he","עברית"],
    ["hi","हिन्दी"],["bn","বাংলা"],["zh-CN","简体中文"],["zh-TW","繁體中文"],
    ["ja","日本語"],["ko","한국어"],["id","Bahasa Indonesia"],
    ["vi","Tiếng Việt"],["th","ไทย"],["ms","Bahasa Melayu"]
  ];
  function suggestedLanguage(preferences) {
    for (var i = 0; i < preferences.length; i++) {
      var tag = String(preferences[i] || "").toLowerCase();
      if (tag === "zh" || /^zh-(hans|cn|sg)/.test(tag)) return "zh-CN";
      if (/^zh-(hant|tw|hk|mo)/.test(tag)) return "zh-TW";
      var root = tag.split("-")[0];
      if (root === "nb" || root === "nn") root = "no";
      if (root === "iw") root = "he";
      for (var j = 0; j < languages.length; j++) {
        if (languages[j][0] === root) return root;
      }
    }
    return "es";
  }
  function el(tag, content, className) {
    var node = document.createElement(tag);
    if (content) node.textContent = content;
    if (className) node.className = className;
    return node;
  }
  var panel = el("aside", "", "cn-translation");
  panel.id = "cn-research-translation";
  panel.setAttribute("aria-label", "Language / Idioma de lectura");
  panel.setAttribute("translate", "no");
  var title = el("strong", "Idioma de lectura / Reading language");
  var row = el("div", "", "cn-translation-row");
  var label = el("label", "Seleccionar idioma / Language");
  label.htmlFor = "cn-research-language";
  var select = el("select");
  select.id = "cn-research-language";
  select.setAttribute("aria-describedby", "cn-translation-note");
  languages.forEach(function (language) {
    var option = el("option", language[1]);
    option.value = language[0];
    select.appendChild(option);
  });
  select.value = suggestedLanguage(navigator.languages && navigator.languages.length
    ? navigator.languages : [navigator.language]);
  var open = el("a", "", "cn-translation-action");
  open.rel = "noopener noreferrer";
  var note = el("p", "Selecciona un idioma y pulsa «Traducir página». Google Translate realiza la traducción automáticamente. Consulta y cita el texto original. / Choose a language, then translate. Cite the original.", "cn-translation-note");
  note.id = "cn-translation-note";
  var fallback = el("a", "Google Translate · Websites", "cn-translation-fallback");
  fallback.href = "https://translate.google.com/?op=websites";
  fallback.target = "_blank";
  fallback.rel = "noopener noreferrer";
  function update() {
    if (select.value === "es") {
      open.href = original.href;
      open.textContent = "Ver original / Original";
      open.removeAttribute("target");
    } else {
      var url = new URL("https://translate.google.com/translate");
      url.searchParams.set("sl", "es");
      url.searchParams.set("tl", select.value);
      url.searchParams.set("u", original.href);
      open.href = url.href;
      open.target = "_blank";
      open.textContent = "Traducir página / Translate";
    }
  }
  select.addEventListener("change", update);
  update();
  row.append(label, select, open);
  panel.append(title, row, note, fallback);
  var style = el("style", [
    "#cn-research-translation{box-sizing:border-box;display:block!important;width:100%;max-width:100%;margin:0 0 1.25rem;padding:1rem 1.15rem;border:1px solid #4b515a;border-radius:12px;background:#13171c;color:#f1f3f5;font:normal 0.92rem/1.5 system-ui,sans-serif;overflow-wrap:anywhere;color-scheme:dark}",
    "#cn-research-translation > strong{display:block;font-size:1rem;color:#e2d4b8;margin-bottom:.65rem}",
    "#cn-research-translation .cn-translation-row{display:flex;align-items:center;flex-wrap:wrap;gap:.55rem .75rem}",
    "#cn-research-translation label{font-size:.87rem;color:#e4e7eb}",
    "#cn-research-translation select,#cn-research-translation a.cn-translation-action{box-sizing:border-box;min-height:44px;border:1px solid #858d99;border-radius:8px;padding:.65rem .9rem;font:inherit;max-width:100%;text-decoration:none}",
    "#cn-research-translation select{background:#222830!important;color:#f5f6f8!important;min-width:11rem;color-scheme:dark;cursor:pointer}",
    "#cn-research-translation select option{background:#222830;color:#f5f6f8}",
    "#cn-research-translation a.cn-translation-action,#cn-research-translation a.cn-translation-action:link,#cn-research-translation a.cn-translation-action:visited{display:inline-flex;align-items:center;justify-content:center;background:#303740!important;color:#fff!important;border-color:#929ba7;font-weight:650;text-align:center;line-height:1.35}",
    "#cn-research-translation a.cn-translation-action:hover{background:#434d5b!important;color:#fff!important;border-color:#bbc3ce}",
    "#cn-research-translation select:focus-visible,#cn-research-translation a:focus-visible{outline:3px solid #a9c6ef;outline-offset:3px}",
    "#cn-research-translation p.cn-translation-note{color:#c5cad2;margin:.65rem 0 .35rem;font-size:.82rem;line-height:1.5}",
    "#cn-research-translation a.cn-translation-fallback{font-size:.82rem;color:#cbd2db;text-decoration:underline;text-underline-offset:3px}",
    "@media(max-width:480px){#cn-research-translation .cn-translation-row{display:grid;grid-template-columns:minmax(0,1fr);align-items:stretch;gap:.5rem}#cn-research-translation select,#cn-research-translation a.cn-translation-action{width:100%;min-width:0}}"
  ].join("\n"));
  document.head.appendChild(style);
  main.prepend(panel);
}());
