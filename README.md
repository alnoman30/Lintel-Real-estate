# Lintel: Real Estate Website

HTML, Tailwind CSS v4, GSAP, Splide.js আর Lenis দিয়ে বানানো ৬ পেজের real estate frontend।

## চালানো

`index.html` ব্রাউজারে খুললেই চলবে। কোনো install লাগে না, সব library `js/vendor/` ফোল্ডারে আছে।

Tailwind class বদলালে বা নতুন class যোগ করলে CSS আবার build করতে হবে:

```bash
npm install
npm run dev     # কাজ করার সময়, নিজে নিজে build হবে
npm run build   # শেষ version, minified
```

## ফাইল

| ফাইল | কাজ |
| --- | --- |
| `index.html` | Home |
| `company.html` | Company |
| `property.html` | সব বাড়ির list, filter, sort আর saved homes |
| `property-details.html` | একটাই template, `?home=SLUG` দেখে ঠিক বাড়িটা দেখায় |
| `service.html` | Services |
| `contact.html` | Contact |
| `js/homes.js` | সব বাড়ির তথ্য। নতুন বাড়ি যোগ করতে একটা block কপি করে মান বদলান |
| `js/main.js` | সব animation আর interaction |
| `src/input.css` | রঙ, font আর component style |
| `images/` | সব ছবি, video আর favicon |
| `images/CREDITS.md` | প্রতিটা ছবির photographer ও উৎস |

## Animation বদলানো

`js/main.js`-এর উপরে `TIME` থেকে সব animation-এর সময় একসঙ্গে বদলানো যায়। HTML-এ শুধু attribute বসালেই animation চলবে:

| Attribute | কী হয় |
| --- | --- |
| `data-lines` | লেখা লাইন ধরে ধরে উঠে আসে |
| `data-rise` | ছোট block নিচ থেকে উঠে fade in হয় |
| `data-door` | ছবি সরু দরজা থেকে পুরো চওড়া হয়ে খোলে |
| `data-parallax` | scroll-এর সঙ্গে ছবি ধীরে সরে (parent-এ `data-parallax-wrap` লাগবে) |

## Live করার আগে

- **Form:** এখন demo, কিছু পাঠায় না। `js/main.js`-এর `initForms()`-এ Web3Forms বা নিজের API যোগ করুন।
- **নমুনা তথ্য:** "Lintel" নাম, বাড়ি, দাম, review, টিমের নাম, ফোন আর email সবই নমুনা। আসল client-এর জন্য এগুলো বদলে footer-এর "Concept site" লাইনটা মুছে দিন।
