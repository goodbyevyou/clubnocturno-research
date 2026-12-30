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
  var label = el("label", "Idioma / Language");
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
  var note = el("p", "Traducción automática por Google Translate. El idioma inicial se sugiere según las preferencias del navegador; puedes cambiarlo. Consulta y cita el documento original. / Machine translation; consult and cite the original.", "cn-translation-note");
  note.id = "cn-translation-note";
  var fallback = el("a", "Google Translate · Websites", "cn-translation-fallback");
  fallback.href = "https://translate.google.com/?op=websites";
  fallback.target = "_blank";
  fallback.rel = "noopener noreferrer";
  function update() {
    if (select.value === "es") {
      open.href = original.href;
      open.textContent = "Versión original / Original";
      open.removeAttribute("target");
    } else {
      var url = new URL("https://translate.google.com/translate");
      url.searchParams.set("sl", "es");
      url.searchParams.set("tl", select.value);
      url.searchParams.set("u", original.href);
      open.href = url.href;
      open.target = "_blank";
      open.textContent = "Traducir / Translate ↗";
    }
  }
  select.addEventListener("change", update);
  update();
  row.append(label, select, open);
  panel.append(title, row, note, fallback);
  var style = el("style", [
    ".cn-translation{box-sizing:border-box;display:block!important;width:100%;max-width:100%;margin:0 0 1.25rem;padding:1rem 1.15rem;border:1px solid #655638;border-radius:12px;background:#171610;color:#f5f2ea;font:normal 0.92rem/1.5 system-ui,sans-serif;overflow-wrap:anywhere}",
    ".cn-translation strong{display:block;font-size:1rem;color:#e6cb8d;margin-bottom:.5rem}",
    ".cn-translation-row{display:flex;align-items:center;flex-wrap:wrap;gap:.55rem .75rem}",
    ".cn-translation label{font-size:.86rem;color:#e7e2d6}",
    ".cn-translation select,.cn-translation .cn-translation-action{box-sizing:border-box;min-height:42px;border:1px solid #9a8251;border-radius:7px;padding:.5rem .75rem;font:inherit;max-width:100%;text-decoration:none}",
    ".cn-translation select{background:#242219;color:#f6f2e7;min-width:10rem}",
    ".cn-translation .cn-translation-action{display:inline-flex;align-items:center;background:#e5c987;color:#17140d;font-weight:650}",
    ".cn-translation select:focus-visible,.cn-translation a:focus-visible{outline:3px solid #fff;outline-offset:3px}",
    ".cn-translation p.cn-translation-note{color:#c8c2b1;margin:.55rem 0 .3rem;font-size:.82rem;line-height:1.5}",
    ".cn-translation a.cn-translation-fallback{font-size:.82rem;color:#e6cb8d;text-decoration:underline}",
    "@media(max-width:480px){.cn-translation-row{align-items:stretch}.cn-translation label{flex-basis:100%}.cn-translation select{flex:1;min-width:0}.cn-translation .cn-translation-action{flex:0 1 auto}}"
  ].join("\n"));
  document.head.appendChild(style);
  main.prepend(panel);
}());
