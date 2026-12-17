# WinterVital 360™ — демонстрационна продажбена фуния

Статичен HTML/CSS/JS проект без build стъпка и без външни зависимости. **Тестов режим:** няма реални плащания, няма изпращане на данни, няма съхранение на лични данни.

## Страници

| Файл | Роля |
|---|---|
| `index.html` | Продажбена страница (Landing) |
| `checkout.html` | Тестов checkout + Order Bump „Семеен зимен планер“ (9,90 €, по подразбиране немаркиран) |
| `upsell.html` | WinterVital 360 Plus™ — 29,90 € |
| `downsell.html` | WinterVital 360 Essential™ — 14,90 € (показва се само при отказ от Upsell) |
| `thank-you.html` | Потвърждение, обобщение и демо лог на автоматизациите |
| `lead-magnet.html` | „7 грешки в зимната грижа за здравето“ + потвърждение |
| `project.html` | Вътрешен проектен изглед: схема, ценови комбинации, имейли, реклами, KPI (симулация), Club |
| `legal.html` | Заместители: общи условия, поверителност, отказ, контакт |
| `styles.css`, `app.js` | Общ стил и логика на фунията |
| `assets/hero-mockup.webp` | Основен продуктов mockup |
| `assets/winter-moment.webp` | Емоционална снимка в секция „Познат сценарий“ |
| `assets/wintervital-{nutrition,movement,recovery,protection}.webp` | Снимки на четирите направления на Метода 4×360™ (4:3, 1200×900, WebP) |
| `assets/bonus-{winter-menu,evening-reset,tracker,office-rhythm}.webp` | Mockup-и на четирите бонуса (1:1, 900×900, WebP; демонстрационни визуализации) |

## Логика

Landing → Checkout (+bump) → Upsell → (при отказ) Downsell → Thank-you. При приемане на Upsell Downsell се прескача; двете никога не се събират. Максимум 89,70 €; с Downsell — 74,70 €. Състоянието се пази в `sessionStorage` (`wv360_order`, `wv360_log`) без име и имейл. Директно отваряне на upsell/downsell без поръчка пренасочва към checkout.

## Локално стартиране

```bash
cd wintervital && python3 -m http.server 8080
```

След това отвори `http://localhost:8080`. Работи и с директно отваряне на `index.html`.

## Публикуване

Качи цялата папка на статичен хостинг (Netlify, Vercel, GitHub Pages, cPanel). За ConvertBuilder първо потвърди поддържания формат за импорт — не се приема, че произволен код се импортира автоматично.

## ConvertBuilder

`python3 tools/build_cb.py` генерира в `cb/` по един самостоятелен блок за всяка стъпка (`landing.html`, `checkout.html` …) и `cb/index.html`, страница с бутони „Копирай“ и инструкции. Всеки блок се поставя в елемент Custom HTML/JS. Адресите на стъпките в CB трябва да са `/`, `/checkout`, `/upsell`, `/downsell`, `/thank-you`, `/lead-magnet`, `/legal` (може да се сменят в `PAGES` в скрипта). Замени `https://ЗАМЕНИ-С-URL-ОТ-CB-MEDIA/` с адреса на папката с изображенията в медийната библиотека на CB.

## Смяна на изображенията

Замени `assets/hero-mockup.webp` с файл със същото име (квадрат 1:1). Бонус изображенията са `assets/bonus-*.webp` (квадрат 1:1); корицата на lead magnet-а е CSS (`.cover`).

## Липсващи интеграции (преди реално пускане)

- Платежен доставчик (Stripe и др.) и реален one-click upsell
- Имейл доставчик/CRM за lead magnet серията и следпродажбените имейли
- Реален PDF за lead magnet и платформа за достъп до програмата
- Абонамент за WinterVital 360 Club™ с изрично съгласие за подновяване
- Реални фирмени данни, правни текстове, cookie банер и аналитика/Meta Pixel
- Експертна проверка на съдържанието
