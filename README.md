<div align="center">

# الدالة · Dala

**طابور ينظّمه المنتظرون بأنفسهم، ويكشف من يُدخَل قبلك**<br>
A tamper-evident waiting list run by the people who wait

[![Tests](https://github.com/benchachourb/dala/actions/workflows/tests.yml/badge.svg)](https://github.com/benchachourb/dala/actions/workflows/tests.yml)

### [▶ جرّبه الآن · Try it](https://benchachourb.github.io/dala/)

<img src="docs/home.png" width="250" alt="قائمة جديدة"> <img src="docs/list.png" width="250" alt="الطابور والدور الحالي"> <img src="docs/code.png" width="250" alt="رمز الدور">

</div>

## ماذا يفعل

| | |
|---|---|
| **بدل ورقة الأسماء** | أمام القنصلية أو المستشفى أو الإدارة: هاتف واحد يحمل القائمة |
| **ختم لكل شخص** | إذا تغيّر أي شيء قبل دورك، يكشفه هاتفك |
| **مناداة** | من يغيب يخرج حسب القاعدة المتفق عليها |
| **دون خادم** | القائمة تنتقل برابط أو رمز QR، وتعمل دون إنترنت بعد أول فتح |

**ما لا يضمنه:** لا يلزم الإدارة بشيء، ولا يمنع تسجيل أسماء وهمية قبل وصولك (المناداة تكشفها). رابط القائمة يحتوي على الأسماء.

## In English

- One phone keeps the list; everyone gets a number and a seal.
- The seal is a SHA-256 hash chain: changing anything written before you breaks it.
- Roll calls remove people who are not there.
- No server: the list travels as a link or QR code.

## كيف بُني · How it is built

Plain HTML, CSS and JavaScript with no build step. It installs as a PWA.

```text
index.html, sw.js    الصفحة والعمل دون إنترنت
src/app.js           الواجهة
src/queue.js         السجل والأختام والتحقق
src/qrcode.js        رمز QR
assets/              التصميم والخطوط
tests/               الاختبارات
```

## التشغيل · Run

```bash
python3 -m http.server    # http://localhost:8000
npm test                  # Node 22
```

## Credits

[qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase (MIT, notice in `src/qrcode.js`) · IBM Plex (OFL, licence in `assets/fonts/`).
