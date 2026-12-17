# Table des Redirections (`301` Permanentes) — FIT IN International

Toutes les anciennes URLs publiques (ancien site WordPress `fitininternational.com` inspecté via `sitemap_index.xml` / `page-sitemap.xml` / `post-sitemap.xml` et anciennes routes internes) sont redirigées de façon permanente (`301`) dans `public/_redirects` (serveur Cloudflare Pages) et via `<Navigate replace />` dans `src/App.tsx`.

## 1. Redirections de l'ancien site officiel WordPress (`fitininternational.com`)
| Ancien chemin live | Destination canonique | Statut | Notes |
| :--- | :--- | :--- | :--- |
| `/fr/maison/` | `/` | `301` | Ancien accueil français |
| `/fr/experience-2/` | `/a-propos` | `301` | Ancienne page À propos FR |
| `/experience/` | `/en/about` | `301` | Ancienne page À propos EN |
| `/fr/entrainement/` | `/services#fitness` | `301` | Ancienne page Entraînement FR |
| `/training/` | `/en/services#fitness` | `301` | Ancienne page Training EN |
| `/fr/cours/` | `/#schedule` | `301` | Ancienne page Cours collectifs FR |
| `/fr/adhesion/` | `/#membership` | `301` | Ancienne page Adhésion FR |
| `/membership/` | `/en/#membership` | `301` | Ancienne page Membership EN |
| `/fr/contact-2/` | `/contact` | `301` | Ancienne page Contact FR |
| `/contact/` | `/en/contact` (ou `/contact` via redirection trailing slash) | — | Voir note ci-dessous |
| `/hello-world/` | `/evenements` | `301` | Article par défaut WordPress |

> Note sur `/contact/` vs `/contact` : sur l'ancien site EN, `/contact/` existait en anglais. L'architecture FR canonique utilise `/contact` (sans slash final) et `/en/contact` pour l'anglais.

## 2. Redirections des anciennes routes de refonte
| Ancien chemin | Destination canonique | Statut |
| :--- | :--- | :--- |
| `/services/fitness` | `/services#fitness` | `301` |
| `/services/wellness` | `/services#wellness` | `301` |
| `/services/clinique` | `/services#clinique` | `301` |
| `/services/coffee-shop` | `/services#coffee-shop` | `301` |
| `/services/salle-reunion` | `/services#salle-de-reunion` | `301` |
| `/coachs` | `/a-propos#coaches` | `301` |
| `/planning` | `/#schedule` | `301` |
| `/abonnements` | `/#membership` | `301` |
| `/faq` | `/#faq` | `301` |
| `/reservation` | `/contact` | `301` |
| `/evenements/*` | `/evenements` | `301` |

## 3. Gestion des erreurs `404` (HTTP 404 réel)
La règle globale `/* /index.html 200` a été supprimée de `public/_redirects`. Grâce au pré-rendu statique de toutes les routes FR et EN (`dist/.../index.html`) et à la présence de `dist/404.html`, Cloudflare Pages sert les pages valides en **HTTP 200** et les URL inexistantes via `404.html` en **HTTP 404** réel (avec en-tête `X-Robots-Tag: noindex, nofollow` dans `public/_headers`).
