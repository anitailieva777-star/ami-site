// Сглобява po-blizo/index.html и po-blizo/dizain.html от шаблоните и генерираните SVG.
// Пускане: cd po-blizo-src && node build.mjs
import fs from 'fs';
import { execFileSync } from 'child_process';
const here = new URL('.', import.meta.url).pathname, out = here + '../po-blizo/';
const sky = execFileSync('node', [here + 'sky.mjs'], { encoding: 'utf8' });
const cards = execFileSync('node', [here + 'cards.mjs'], { encoding: 'utf8' });
// Снимките на бонусите: ако ги има в po-blizo/img (направени от images.py) — снимка, иначе елегантен плейсхолдър.
const BONUS = [
  ['bonus-1-pokana', 'Картичката „Покана за нашата вечер“ в бежов плик със сатенена лента, пред кутията ПО-БЛИЗО', 'Покана за нашата вечер'],
  ['bonus-2-ujutna-vecher', 'Таблет с PDF наръчника „Уютна вечер, не терапия“ до кутията с карти ПО-БЛИЗО', 'Уютна вечер, не терапия · PDF', 'assets/img', [1122, 841]],
  ['bonus-3-kalendar', 'Листът „Нашите 15 вечери“, закачен на хладилника', 'Нашите 15 вечери · PDF'],
];
// По избор: папка (по подразбиране img) и [ширина, височина] на най-големия размер — за width/height срещу CLS.
const bonusMedia = ([stem, alt, cap, dir = 'img', dims]) => {
  const w = [480, 800, 1122].filter(x => fs.existsSync(out + `${dir}/${stem}-${x}.webp`));
  if (w.length) {
    const set = w.map(x => `${dir}/${stem}-${x}.webp ${x}w`).join(', ');
    const wh = dims ? ` width="${dims[0]}" height="${dims[1]}"` : '';
    return `<figure class="bn-media"><img src="${dir}/${stem}-${w[Math.min(1, w.length - 1)]}.webp" srcset="${set}" sizes="(min-width: 900px) 360px, 92vw"${wh} loading="lazy" decoding="async" alt="${alt}"></figure>`;
  }
  return `<figure class="bn-media bn-media--ph" aria-hidden="true"><svg class="bn-ph-ico"><use href="#i-gift"/></svg><span>${cap}</span><small>[СНИМКА: images/${stem}.png]</small></figure>`;
};
for (const [t, o] of [['index.tpl.html', 'index.html'], ['dizain.tpl.html', 'dizain.html']]) {
  let html = fs.readFileSync(here + t, 'utf8').split('{{SKY}}').join(sky).split('{{CARDS}}').join(cards);
  BONUS.forEach((b, i) => { html = html.split(`{{BONUS${i + 1}}}`).join(bonusMedia(b)); });
  fs.writeFileSync(out + o, html);
}
console.log('ok');
