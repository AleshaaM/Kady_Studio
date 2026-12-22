# خدمة الصورة الواقعية (اختيارية)

الموقع يعمل بدونها (وضع تجريبي). هذه الخطوات للخدمة المجانية عبر Cloudflare، بلا مفتاح ولا بطاقة بنكية.
النموذج: FLUX.2 klein 4B. يستلم رسم الفستان مرجعًا مع الوصف ويرسم صورة واقعية.

1. حساب مجاني في cloudflare.com ← Workers & Pages ← Create Worker ← Edit code.
2. الصق محتوى `image-worker.js` ثم Deploy.
3. Settings ← Bindings ← Add ← Workers AI، اسم المتغيّر `AI`.
4. Settings ← Variables and Secrets: `ALLOWED_ORIGIN` = عنوان موقعك مثل `https://username.github.io` (بدون اسم المستودع وبدون / في الآخر).
5. ضع عنوان الـ Worker (workers.dev) في `config.js` عند `aiEndpoint` بما فيه `https://`.
6. عند نجاح التجربة اجعل `aiDebug: false`.

ملاحظات:
- الخطة المجانية تتوقف عند انتهاء الحصة اليومية ولا تخصم شيئًا ما دمت لم ترقّ الحساب.
- الصورة تقريبية دائمًا. الرسم والمواصفات المكتوبة هما المرجع للخياطة.
- لإلغاء الميزة: اترك `aiEndpoint` فارغًا فيعود الزر للوضع التجريبي.
