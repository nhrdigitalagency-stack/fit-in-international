# Rapport SEO Technique — FIT IN International

Domaine canonique officiel : `https://fitininternational.com/`
Date de mise à jour : **16 décembre 2026**

## 1. Pré-rendu statique & Indexation sans JavaScript
Le problème SPA initial a été résolu par un véritable pipeline de pré-rendu statique (`src/entry-server.tsx` + `scripts/prerender.mjs`) exécuté lors de `npm run build` :
- Chaque URL publique génère son propre fichier HTML statique dans `dist/` contenant dès le premier octet :
  - `<html lang="fr">` ou `<html lang="en">`
  - `<title>` et `<meta name="description">` uniques
  - `<link rel="canonical">` propre à l'URL
  - Liens `<link rel="alternate" hreflang="fr">`, `hreflang="en"` et `hreflang="x-default"` réciproques
  - Balises Open Graph (`og:locale`, `og:title`, `og:description`, `og:url`, `og:image`) et Twitter Card
  - Données structurées JSON-LD (`HealthClub` / `Organization`, `WebSite`, `WebPage` / `AboutPage` / `ContactPage` / `CollectionPage`, `BreadcrumbList`, `OfferCatalog` sur l'accueil, `Service` sur Services)
  - Contenu éditorial complet avec `<h1>` principal sans dépendance à `useEffect`
- Les pages légales (`/confidentialite`, `/mentions-legales`, `/en/privacy`, `/en/legal-notice`) et `404.html` embarquent `<meta name="robots" content="noindex, nofollow" />`.
- Le middleware Cloudflare (`functions/_middleware.ts`) injecte `X-Robots-Tag: noindex, nofollow` sur tous les domaines de prévisualisation (`*.pages.dev`).

## 2. Architecture Bilingue FR / EN (6 pages principales)
| Page | URL FR (défaut) | URL EN |
| :--- | :--- | :--- |
| Accueil | `/` | `/en/` |
| À propos | `/a-propos` | `/en/about` |
| Services | `/services` | `/en/services` |
| Galerie | `/galerie` | `/en/gallery` |
| Événements | `/evenements` | `/en/events` |
| Contact | `/contact` | `/en/contact` |

Le sélecteur de langue du header redirige vers l'URL équivalente en préservant les paramètres UTM et l'ancre (`switchLanguageUrl()`). Aucune redirection automatique par IP ou `Accept-Language` n'est appliquée aux robots.

## 3. Sitemap, Robots.txt & Migration
- `public/sitemap.xml` et `dist/sitemap.xml` sont générés automatiquement à partir des **12 URLs indexables** (6 FR + 6 EN), sans `lastmod` factice, sans `changefreq`/`priority` artificiels, et sans routes 404/légales/redirigées.
- `public/_redirects` contient les redirections permanentes `301` depuis les URLs de l'ancien site WordPress (`page-sitemap.xml` / `post-sitemap.xml` de `fitininternational.com`) et les anciennes routes internes.
- La règle globale `/* /index.html 200` a été supprimée afin de laisser Cloudflare Pages retourner un **HTTP 404 réel** via `dist/404.html`.

## 4. Stratégie SEO Locale (Yaoundé, Cameroun)
Mots-clés intégrés naturellement dans `src/config/seo.ts` et les pages concernées (sans suroptimisation ni estimation de volume inventée) :
- **Accueil** : salle de sport à Yaoundé, fitness Yaoundé, salle de sport haut de gamme Yaoundé, wellness Yaoundé, sauna & hammam Yaoundé.
- **À propos** : club fitness haut de gamme Cameroun, centre de bien-être Yaoundé, accompagnement sportif Yaoundé.
- **Services** : musculation Yaoundé, cours collectifs Yaoundé, sauna Yaoundé, hammam Yaoundé, infusions de vitamines Yaoundé, blanchiment dentaire Yaoundé, coffee shop Yaoundé, salle de réunion Yaoundé.
- **Galerie / Événements / Contact** : infrastructures fitness Yaoundé, communauté bien-être Yaoundé, abonnement fitness Yaoundé.
