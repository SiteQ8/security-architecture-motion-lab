# <img src="about/mark.svg" width="36" height="36" alt="" align="center"> Security Architecture Motion Lab

<!-- film -->
![Ten seconds of the lab: an attacker takes a web application in a flat network, then the database and the internal API. In the same network, divided, both segments refuse the same attempts](about/flow.gif)

Watch an attack reach each boundary, and what stops it.

**[Open it](https://siteq8.github.io/security-architecture-motion-lab/)** | [How it works](https://siteq8.github.io/security-architecture-motion-lab/about/) | [بالعربية](#بالعربية)
<!-- /film -->

Eleven short scenes that show what happens at a trust boundary. A request, a token or an attack sets off, reaches a control, and is let through or stopped, one step at a time. It is made for teaching a team, and for explaining a design to people who do not read drawings for a living.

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
{ from: 'web', to: 'api', kind: 'threat', tag: 'Moves on', stop: .84,
  text: 'The internal segment asks the same question. The break-in stays where it happened.',
  state: { api: 'safe Not reached' } }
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
## In my textbook

<a href="https://cyberingulf.3li.info/"><img src="about/books-en.webp" width="280" align="right" alt="The two books standing side by side, the English textbook in front and the Arabic reference behind it"></a>

The network chapter of my textbook, [Cybersecurity in the Gulf](https://cyberingulf.3li.info/), keeps workloads apart so that a web server that has been broken into cannot reach a database behind it. The first two scenes are that idea drawn.

Security Architecture Motion Lab is the work of [Ali AlEnezi](https://3li.info), a senior security architect in Kuwait. [My other tools](https://github.3li.info/)

<br clear="both">

<div dir="rtl">

## بالعربية

<!-- film-ar -->
شاهد الهجوم وهو يبلغ كل حاجز، وما الذي يوقفه.

**[افتحها](https://siteq8.github.io/security-architecture-motion-lab/)** | [شرحها](https://siteq8.github.io/security-architecture-motion-lab/about/ar/)
<!-- /film-ar -->

<a href="https://gulfcyber.3li.info/"><img src="about/books-ar.webp" width="280" align="left" alt="الكتابان واقفان جنبا إلى جنب، المرجع العربي في الأمام والكتاب الإنجليزي خلفه"></a>

في فصل أمن الشبكات من كتابي [«المرجع الخليجي الشامل في الأمن السيبراني»](https://gulfcyber.3li.info/) أن أخطر أوضاع الشبكة أن تكون مسطحة يصل فيها أي جهاز إلى أي جهاز آخر، والمشهدان الأولان هما هذه الفقرة مرسومة.

&rlm;Security Architecture Motion Lab من عمل [علي العنزي](https://3li.info)، وهو مهندس وقيادي في أمن المعلومات في الكويت، و[هذه بقية أدواتي](https://github.3li.info/ar/).

<br clear="both">

</div>
<!-- /about -->

## Licence

MIT. See [LICENSE](LICENSE).
