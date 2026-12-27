// Сглобява версията за ConvertBuilder (CB) от готовия po-blizo/index.html.
// Пускане: cd po-blizo-src && npm i && node build-cb.mjs
//
// Резултат в po-blizo-cb/:
//   cb-1-head.html  — за „Header code“ на страницата в CB (шрифтове + структурирани данни за Google)
//   cb-2-body.html  — за един елемент „Custom HTML“ в CB (стилове + цялата страница + скриптове)
//   test-cb.html    — локален тест: страницата вътре в чужди „CB-подобни“ стилове
//
// Стиловете са затворени в #pb, за да не се бият със стиловете на CB.
// Снимките, шрифтовете и GSAP идват от jsDelivr от публичния GitHub репозиторий,
// закован към конкретен commit (ASSET_COMMIT), за да не се променят изневиделица.
import fs from 'fs';
import postcss from 'postcss';

const ASSET_COMMIT = '34b0a7dca628b785dbba3733fc346b051f455b06';
const CDN = `https://cdn.jsdelivr.net/gh/anitailieva777-star/ami-site@${ASSET_COMMIT}/po-blizo/`;
const here = new URL('.', import.meta.url).pathname;
const site = here + '../po-blizo/', outDir = here + '../po-blizo-cb/';
fs.mkdirSync(outDir, { recursive: true });

const html = fs.readFileSync(site + 'index.html', 'utf8');
const css = fs.readFileSync(site + 'css/styles.css', 'utf8');
const config = fs.readFileSync(site + 'js/config.js', 'utf8');
const main = fs.readFileSync(site + 'js/main.js', 'utf8');

// --- CSS: всеки селектор се затваря в #pb ---
const ROOT_CLASSES = ['.no-js', '.js', '.intro', '.motion']; // класовете, които стоят на #pb вместо на <html>
// Класовете в <symbol> на картите: правилата за тях НЕ се затварят в #pb, защото браузърът не ги
// прилага към копията в <use> през #pb. Затова са преименувани от cb-* на pbs-* (уникално, без сблъсък с CB).
function scope(sel) {
  sel = sel.trim();
  if (sel.includes('.pbs-')) return sel;
  if (sel === ':root' || sel === 'html' || sel.startsWith('html ') || sel.startsWith('html.') || sel.startsWith('html:')) return sel;
  if (sel === 'body') return '#pb';
  if (sel.startsWith('body ')) return '#pb ' + sel.slice(5);
  for (const c of ROOT_CLASSES) {
    if (sel === c || sel.startsWith(c + ' ') || sel.startsWith(c + '.') || sel.startsWith(c + ':')) return '#pb' + sel;
  }
  if (sel.startsWith('*')) return '#pb, #pb ' + sel; // box-sizing и за самия #pb
  return '#pb ' + sel;
}
function scopedCss(assetBase) {
  const root = postcss.parse(css.replace(/\.cb-/g, '.pbs-'));
  root.walkRules(rule => {
    let p = rule.parent;
    while (p && p.type !== 'root') { if (p.type === 'atrule' && /keyframes$/i.test(p.name)) return; p = p.parent; }
    rule.selectors = rule.selectors.map(scope);
  });
  return root.toString()
    .replace(/url\(\.\.\/fonts\//g, `url(${assetBase}fonts/`)
    .replace(/url\(\.\.\/img\//g, `url(${assetBase}img/`);
}

// --- HTML: тялото на страницата ---
function bodyMarkup(assetBase) {
  let b = html.slice(html.indexOf('<body>') + 6, html.lastIndexOf('</body>'));
  b = b.replace(/\bcb-/g, 'pbs-')
       .replace(/(["\s,])((?:assets\/)?img\/)/g, `$1${assetBase}$2`)
       .split('href="politika-biskvitki.html"').join('href="[ЛИНК — ПОЛИТИКА ЗА БИСКВИТКИ]"');
  return b.trim();
}
const EARLY = `<script>
(function(){var c=document.getElementById("pb");c.className=c.className.replace("no-js","js");
function vw(){c.style.setProperty("--pb-vw",document.documentElement.clientWidth+"px")}vw();addEventListener("resize",vw);
if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){c.classList.add("intro");
setTimeout(function(){c.classList.remove("intro")},4000);}})();
</script>`;
const mainCb = main.replace('var root = document.documentElement;', 'var root = document.getElementById("pb") || document.documentElement;');
if (mainCb === main) throw new Error('main.js: не намерих реда с root — провери build-cb.mjs');

function body(assetBase) {
  return `<!-- ПО-БЛИЗО · лендинг за ConvertBuilder. Сглобено от po-blizo-src/build-cb.mjs — не редактирайте на ръка, освен настройките по-долу. -->
<style>
/* CB: връщаме елементите към стандартните стилове на браузъра, за да не ги пипат стиловете на CB.
   Стои преди нашите стилове и е с по-ниска сила от тях, така че те винаги печелят. */
#pb{position:relative;text-align:left}
#pb :is(p,h1,h2,h3,h4,h5,h6,ul,ol,li,dl,dt,dd,figure,figcaption,blockquote,a,img,picture,button,input,label,section,article,header,footer,nav,main,aside,details,summary,small,b,strong,em,i,table,tr,td,th){all:revert;box-sizing:border-box}
${scopedCss(assetBase)}
/* на цялата ширина на екрана, дори ако секцията в CB е с отстъпи (стои най-накрая, за да не я отмени body{margin:0}) */
body{overflow-x:clip}
#pb{width:var(--pb-vw,100vw);max-width:none;margin:0 calc(50% - var(--pb-vw,100vw) / 2);padding:0}
</style>
<div id="pb" class="no-js">
${EARLY}
${bodyMarkup(assetBase)}
</div>
<script>
${config.trim()}
</script>
<script src="${assetBase}js/vendor/gsap.min.js"></script>
<script src="${assetBase}js/vendor/ScrollTrigger.min.js"></script>
<script>
${mainCb.trim()}
</script>
`;
}

// --- Head: шрифтове + JSON-LD (без <title>/<meta> — те се пишат в SEO настройките на CB) ---
const ld = html.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g).join('\n');
const head = (assetBase) => `<!-- ПО-БЛИЗО · Header code за ConvertBuilder -->
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preload" href="${assetBase}fonts/cormorant-garamond-cyrillic-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${assetBase}fonts/manrope-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<meta name="theme-color" content="#141C2A">
${ld}
`;

fs.writeFileSync(outDir + 'cb-1-head.html', head(CDN));
fs.writeFileSync(outDir + 'cb-2-body.html', body(CDN));

// --- Локален тест: същият код в „враждебни“ стилове като на конструктор ---
const LOCAL = '../po-blizo/';
fs.writeFileSync(outDir + 'test-cb.html', `<!doctype html>
<html lang="bg"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Тест: ПО-БЛИЗО в CB-подобна страница</title>
<style>/* имитация на глобалните стилове на конструктор */
body{margin:0;font-family:Arial,sans-serif;font-size:18px;line-height:1.8;color:#333;background:#fff}
p{margin:0 0 20px}h1,h2,h3{font-family:Georgia,serif;margin:0 0 24px;color:#000;font-weight:700}
a{color:#0066cc;text-decoration:underline}img{max-width:100%;height:auto;border:0}
button{font:inherit;background:#eee;border:1px solid #999;padding:8px 16px}
ul{padding-left:40px}.container{max-width:1170px;margin:0 auto;padding:0 15px}
section{padding:40px 0}
</style>
${head(LOCAL)}</head><body>
<div class="cb-page"><div class="cb-section"><div class="cb-row"><div class="cb-col">
${body(LOCAL)}
</div></div></div></div>
</body></html>
`);
console.log('ok', (fs.statSync(outDir + 'cb-2-body.html').size / 1024).toFixed(0) + ' KB');
