# WinterVital 360™ — продажбена фуния (демо за изпит)

Статичен HTML/CSS/JS проект без build стъпка и без външни зависимости. **Демо режим:** няма реални плащания, абонаменти или имейли; име и имейл не се записват никъде.

## Файлове

| Файл | Роля |
|---|---|
| `landing.html` | 1. Продажбена страница (10 секции) |
| `checkout.html` | 2. Checkout + Order Bump „Семеен зимен планер“ 9,90 € (немаркиран) |
| `upsell.html` | 3. WinterVital 360 Plus™ — 29,90 € |
| `downsell.html` | 4. WinterVital 360 Essential™ — 14,90 € (само при отказ от Upsell) |
| `thank-you.html` | 5. Потвърждение, динамично обобщение, демо достъп, гаранция |
| `lead-magnet.html` | 6. Безплатен PDF „7 грешки в зимната грижа за здравето“ |
| `lead-magnet-thank-you.html` | 7. Потвърждение на регистрацията |
| `club.html` | 8. Recurring — WinterVital 360 Club™ 9,90 €/месец |
| `legal.html` | Позиции за правните текстове (демо) |
| `project-presentation.html` | Вътрешен проектен изглед за комисията (не се качва в CB) |
| `index.html` | Пренасочва към `landing.html` |
| `styles.css`, `app.js` | Общ стил и логика |
| `assets/` | 16 изображения (WebP) |
| `cb/` | Готови блокове за ConvertBuilder + `cb/index.html` с бутони „Копирай“ |
| `tools/build_cb.py` | Генерира `cb/` от страниците |

## Логика

Landing → Checkout (+Bump) → Upsell → при приемане Thank You · при отказ Downsell → Thank You. Upsell и Downsell никога не се събират. Комбинации: 49,90 / 59,80 / 79,80 / 64,80 / 89,70 / 74,70 €. 89,70 € е максимумът на първоначалната поръчка, не AOV. Състоянието е в `sessionStorage` (`wv360_order`, `wv360_log`, `wv360_lead`) без лични данни.

Локално: `cd wintervital && python3 -m http.server 8080` → http://localhost:8080/landing.html

## Интеграция в ConvertBuilder

### 1. Кои страници да създам
Една фуния с 9 стъпки на един домейн: `/` (Landing), `/checkout`, `/upsell`, `/downsell`, `/thank-you`, `/lead-magnet`, `/lead-magnet-thank-you`, `/club`, `/legal`. `project-presentation.html` не се качва.

### 2. Кой код във всяка страница
Отвори `cb/index.html` в браузър → „Копирай кода“ за стъпката → постави го в елемент **Custom HTML/JS** в секция на цяла ширина без отстъпи. Файлът `cb/<име>.html` отговаря на страницата `<име>.html`. CSS е изолиран под `.wv-root` и не засяга останалия дизайн на CB.

### 3. Къде да кача изображенията
Всички 16 файла от `assets/` в медийната библиотека на CB (по възможност в една папка).

### 4. Кои URL адреси да заменя
- **Изображения:** в кода замени `https://ЗАМЕНИ-С-URL-ОТ-CB-MEDIA/` с адреса на папката в CB (Намери и замени).
- **Страници:** в първия ред на всеки блок `window.WV_ROUTES = {...}` — смени адресите, ако стъпките в CB са различни. Всички вътрешни линкове и пренасочвания се вземат оттам. По-удобно: промени `PAGES` в `tools/build_cb.py` и стартирай `python3 tools/build_cb.py`.

### 5. Как да свържа CTA бутоните
Всички продажбени CTA (`data-cta="checkout"`) водят към маршрута `checkout`. Ако използваш собствени бутони на CB вместо кода, задай им линк към стъпката Checkout.

### 6. Продукти и Order Bump
В CB създай продуктите: WinterVital 360™ 49,90 € (основен), Семеен зимен планер 9,90 € (Order Bump, **немаркиран по подразбиране**), WinterVital 360 Plus™ 29,90 € (one-click upsell), WinterVital 360 Essential™ 14,90 € (downsell), WinterVital 360 Club™ 9,90 €/месец (recurring). При реално публикуване замени демо формата в Checkout (`#checkout-form`, позицията `#cb-checkout-slot`) с вградения Checkout/Order Form елемент на CB и Order Bump-а на CB. **Не публикувай демо симулацията като реален checkout.**

### 7. Upsell, Downsell и Thank You
Upsell: „Да“ → one-click покупка на Plus → Thank You; „Не“ → Downsell. Downsell: „Да“/„Не“ → Thank You. В реалната версия използвай бутоните/действията за upsell на CB (те таксуват запазения платежен метод); демо бутоните `#accept`/`#decline` и проверката за платена поръчка работят само в демото.

### 8. Какво изисква допълнителна интеграция
- Платежен доставчик в CB (Stripe/PayPal) и реален Checkout, Bump, Upsell/Downsell, recurring абонамент за Club.
- Имейл доставчик / CB автоматизации: приветстващ (веднага), образователен (+24 ч.), оферта (+72 ч.), възражения (+48 ч.), изоставена количка (2 ч. и 24 ч.), реактивация (30 дни), Club покана и напомняне (+3 дни), правила за спиране. Текстовете от JustSnap предстоят.
- Членска зона/доставка на дигиталните файлове (PDF, аудио, Tracker) — съдържанието предстои.
- Meta Pixel / Conversions API и банер за бисквитки.
- Фирмени данни и правни текстове; експертна проверка на здравното съдържание.

## Изображения

| Файл | Къде |
|---|---|
| hero-mockup | Hero, Checkout, Club, Път (ден 29–30) |
| winter-moment | Проблем |
| dream-family | Мечтан резултат |
| wintervital-nutrition / movement / recovery / protection | Метод 4×360™, Път |
| bonus-winter-menu / evening-reset / tracker / office-rhythm | Бонуси (tracker и в Път) |
| offer-bundle | Неустоима оферта |
| bump-family-planner | Checkout Order Bump |
| upsell-plus | Upsell |
| downsell-essential | Downsell |
| lead-magnet-7-mistakes | Lead Magnet |

Надписите „имунитет/Укрепи имунитета си“ върху mockup-ите на Tracker, Plus и Essential са заменени в самите изображения. За смяна на изображение замени файла със същото име и съотношение.
