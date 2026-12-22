<!-- logo -->
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="about/logo-dark.svg">
    <img src="about/logo.svg" height="84" alt="Security Architecture Motion Lab">
  </picture>
</p>
<!-- /logo -->

# Security Architecture Motion Lab

Eleven short scenes that show what happens at a trust boundary. A request, a token or an attack sets off, reaches a control, and is let through or stopped, one step at a time. It is made for teaching a team, and for explaining a design to people who do not read drawings for a living.

Open it at **https://siteq8.github.io/security-architecture-motion-lab/**

![The second scene: an attacker holds the web application, and the requests to the database and the internal API are stopped at the edge of their segments](screenshot.png)

## The scenes

| Subject | Scenes |
|---|---|
| Zero trust | A flat network, then the same network rebuilt in segments |
| Identity | Signing in with a passkey, and an administrator with access for one hour |
| Network | An injection stopped at the edge, and two services that speak over mTLS |
| Applications | A form that writes the query (SQL injection), and a changed number (broken object level authorization) |
| Data | A record encrypted with a key inside an envelope |
| Cloud | A container that is taken over, and what it can reach |
| Supply chain | A change on its way from a commit to production |

Under the scenes are:

- **Five blueprints:** an enterprise core, a DMZ and perimeter, the levels of an industrial site, a hybrid cloud, and zero trust segments.
- **A list for reviewing a design:** eight questions to open with, seven claims with the evidence to ask for and the way each usually fails, six STRIDE questions to tick, four assumptions to refuse, and nine references.
- **Short notes** on endpoints, detection, backups, risk and principles, and eight terms.

## How to use it

1. Choose a scene. It plays by itself, and waits after each step long enough to read it.
2. Pause it, or go one step at a time with Back and Next.
3. The colour says what is moving: a request, data, a control or an attack. A bar across a line is a refusal.
4. To send someone one scene, add its name to the address, for example `#zero-trust`, `#sign-in` or `#pipeline`.

With reduced motion switched on in your system, each step appears at once and nothing moves.

## Run it yourself

It is plain HTML, CSS and JavaScript, with nothing to install or build. The page loads its parts as modules, so serve the folder instead of opening the file:

```
git clone https://github.com/SiteQ8/security-architecture-motion-lab.git
cd security-architecture-motion-lab
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Change a scene or add one

Every word and every position is in [`lab/scenes.mjs`](lab/scenes.mjs). A step looks like this:

```js
{ from: 'web', to: 'db', kind: 'threat', tag: 'Moves on', stop: .6,
  text: 'The database asks who is calling and what it may read. This was never allowed, so the request stops at the door.',
  state: { db: 'safe Not reached' } }
```

`kind` gives the colour, `stop` ends the trip part of the way, and `state` is what the node shows afterwards. The sheet is 960 wide and 440 high, and a node is placed by its middle. `node --test` checks that every step joins nodes that exist, that nothing leaves the sheet, and that the numbers in the headings are still right.

## The ideas behind it

1. Trust nothing because of where it is. Look at who asks, from which device and for what.
2. Draw the boundaries, and enforce them close to what they protect.
3. Prefer credentials that expire soon and allow little.
4. Divide a network to limit the damage, not to match the organisation chart.
5. Protect data for its whole life, and keep the keys away from it.
6. Treat the delivery pipeline as production, because it can change production.
7. Design the records together with the system, so a decision can be seen later.
8. Expect controls to fail, and plan how to contain it, recover and learn.

## Limits

The scenes are simplified and everything in them is made up. The review list helps you ask questions. It is not a certificate, an audit or legal advice. The references were last reviewed on 7 September 2026, so check the current edition before you decide.

## Which tool for what

| You want | Use |
|---|---|
| To see why a control matters | This lab |
| Reference architectures for a bank, a cloud platform or an industrial site, with their controls | [Secure Architecture Blueprints](https://github.com/SiteQ8/secure-architecture-blueprints) |
| To draw your own design and list its threats | [SecureArch](https://github.com/SiteQ8/SecureArch) |
| To write a design as text and learn where it is weak | [Mimar](https://github.com/SiteQ8/Mimar) |

<!-- about -->
## The author and the book

<a href="https://cyberingulf.3li.info/"><img src="about/books-en.webp" width="360" align="right" alt="The two books standing side by side, the English textbook in front and the Arabic reference behind it"></a>

Security Architecture Motion Lab is by [Ali AlEnezi](https://3li.info), a senior security architect in Kuwait who leads security architecture at one of the largest financial institutions in the country and chairs cybersecurity risk committees in the financial sector in Kuwait and the Arabian Gulf.

Its information is used to update his textbook, [Cybersecurity in the Gulf](https://cyberingulf.3li.info/). Each step of a scene is told in a sentence or two. When a step needs more than that to be understood, the paragraph in the chapter needs work too, so both are written again together. It adds:

- A passkey sign-in and an administrator’s one hour of access, step by step, with what each side learns and what it never sees (chapter 6, Identity, Access and National Digital Identity)
- The path of an encryption key from the key service to storage, and why stealing the storage is not enough (chapter 7, Cryptography and Trust Infrastructure)
- An SQL injection and a changed record number, and the point where the server should have asked (chapter 9, Application Security and Open Banking)
- One network drawn flat and then in segments: the attacker takes the same application in both, and moves on only in the first (chapter 12, Zero Trust Architecture)

The [About page](https://siteq8.github.io/security-architecture-motion-lab/about/) shows where each of these lands in the book.

<br clear="both">

<div dir="rtl">

## عن الأداة والكتاب

<a href="https://gulfcyber.3li.info/"><img src="about/books-ar.webp" width="360" align="left" alt="الكتابان واقفان جنبا إلى جنب، المرجع العربي في الأمام والكتاب الإنجليزي خلفه"></a>

أحد عشر مشهدا متحركا لمن يشرح المعمارية الأمنية أو يتعلمها، يرى فيها ما يحدث لطلب أو لهجوم حين يصل إلى حد من حدود الثقة، وتليها خمسة مخططات مرجعية وقائمة لمراجعة التصميم.

الأداة من إعداد [علي العنزي](https://3li.info)، وهو مهندس وقيادي في أمن المعلومات يقود هندسة الأمن في إحدى كبرى المؤسسات المالية في الكويت، ويرأس لجانا لمخاطر الأمن السيبراني في القطاع المالي في الكويت والخليج العربي.

تستخدم معلومات الأداة في تحديث كتابه [«المرجع الخليجي الشامل في الأمن السيبراني»](https://gulfcyber.3li.info/).

كل خطوة في المشهد جملة أو جملتان، فإذا احتاجت إلى شرح أطول دل ذلك على أن الفقرة المقابلة لها في الفصل غير واضحة، فتكتبان من جديد.

- طريق مفتاح التشفير من خدمة المفاتيح إلى التخزين، ولماذا لا يكفي أن يسرق التخزين وحده (الفصل 5، التشفير)
- الدخول بمفتاح المرور وصلاحية المدير المؤقتة خطوة بخطوة، وما يعرفه كل طرف وما لا يعرفه (الفصل 6، الهوية والمصادقة وإدارة الصلاحيات)
- الحقن وتغيير رقم السجل في الطلب، والموضع الذي كان على الخادم أن يتحقق فيه (الفصل 9، أمن التطبيقات والتطوير الآمن)
- شبكة بلا تقسيم ثم الشبكة نفسها بعد تقسيمها، يخترق المهاجم التطبيق في الحالين ولا تنجح الحركة الجانبية إلا في الأولى (الفصل 13، المعمارية الأمنية)

في [صفحة عن الأداة](https://siteq8.github.io/security-architecture-motion-lab/about/ar/) موضع كل إضافة من فصول الكتاب.

<br clear="both">

</div>
<!-- /about -->

## Licence

MIT. See [LICENSE](LICENSE).
