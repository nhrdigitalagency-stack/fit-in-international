# FIT IN International — Site Web Officiel

Application web bilingue (FR / EN) de **FIT IN International** à Yaoundé, Cameroun (`https://fitininternational.com/`), construite avec **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **GSAP (ScrollTrigger & Flip)** et **Lenis**, avec pré-rendu statique des routes pour Cloudflare Pages.

## Architecture des pages (6 routes principales bilingues)
| Page | Route FR | Route EN |
| :--- | :--- | :--- |
| Accueil | `/` | `/en/` |
| À propos & Accompagnement | `/a-propos` | `/en/about` |
| Services (5 univers) | `/services` | `/en/services` |
| Galerie | `/galerie` | `/en/gallery` |
| Événements | `/evenements` | `/en/events` |
| Contact & Visites | `/contact` | `/en/contact` |
| Confidentialité (`noindex`) | `/confidentialite` | `/en/privacy` |
| Mentions légales (`noindex`) | `/mentions-legales` | `/en/legal-notice` |

## Prérequis & Commandes locales
- **Node.js** `>= 20` (vérifié avec Node `v26.14.0` / npm `12.2.3`)

```bash
npm install
npm run dev        # Serveur local de développement (port 3000)
npm run typecheck  # Vérification TypeScript (tsc --noEmit)
npm run lint       # Audit ESLint (TypeScript, React Hooks, jsx-a11y)
npm test           # Suite de tests unitaires Vitest
npm run build      # Build client + SSR + pré-rendu statique 17 routes + sitemap.xml
npm run test:e2e   # Suite Playwright E2E + axe-core + tests responsives (après build)
```

## Gestion des contenus
Les données métier sont centralisées dans `src/data/` et exposées via `src/services/contentRepository.ts` :
- **Tarifs** : `src/data/memberships.ts`
- **Planning** : `src/data/schedule.ts` (`SCHEDULE_CONFIRMED`, `CONFIRMED_WEEKLY_SESSIONS`)
- **Événements** : `src/data/events.ts` (`startsAt`, `endsAt`, `timezone: 'Africa/Douala'`)
- **Coachs** : `src/data/coaches.ts` (`publicationStatus: 'published' | 'draft'`)
- **Galerie & Médias** : `src/data/gallery.ts` et `src/config/media.ts` (`MEDIA_REGISTRY`)
- **FAQ & Services** : `src/data/faq.ts`, `src/data/services.ts`
- **Coordonnées** : `src/data/contact.ts`
- **Métadonnées SEO & Routes** : `src/config/seo.ts`, `src/config/routes.ts`

## Variables d’environnement & Déploiement
Voir `.env.example`, `CRM_INTEGRATION.md` et `DEPLOYMENT_CHECKLIST.md`.
Déploiement sur **Cloudflare Pages** (offre gratuite) :
- Build command : `npm run build`
- Build output directory : `dist`
- Fonctions serveur : `functions/api/leads.ts` et `functions/_middleware.ts`
