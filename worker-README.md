# خدمة الصورة الواقعية (اختيارية)

الموقع يعمل بدونها (وضع تجريبي). وهذه الخطوات للنسخة **المجانية بالكامل** عبر Cloudflare، بلا مفتاح ولا بطاقة بنكية.

1. أنشئ حسابًا مجانيًا في cloudflare.com.
2. Workers & Pages ← Create ← Create Worker. سمّه `kadi-images` واضغط Deploy، ثم Edit code.
3. احذف الكود والصق محتوى `worker-cloudflare.js`، ثم Deploy.
4. من صفحة الـ Worker: Settings ← Bindings ← Add ← **Workers AI**، واكتب اسم المتغيّر `AI` ثم Save.
5. Settings ← Variables and Secrets ← Add: الاسم `ALLOWED_ORIGIN` والقيمة عنوان موقعك مثل `https://username.github.io` (بدون اسم المستودع وبدون شرطة في آخره).
6. انسخ عنوان الـ Worker (ينتهي بـ workers.dev) وضعه في `config.js` عند `aiEndpoint`، واترك `aiSketch: false`.
7. ارفع `config.js` إلى GitHub وجرّب الزر في الاستوديو.

ملاحظات:
- الخطة المجانية تتوقف عند انتهاء الحصة اليومية ولا تخصم شيئًا.
- هذا النموذج يرسم من الوصف فقط، فالصورة تقريبية. للنموذج الأقوى (Gemini) استخدم `worker.js` وضع `aiSketch: true`.
- إن لم تعجبك النتيجة، اترك `aiEndpoint` فارغًا وسيعود الزر للوضع التجريبي.
