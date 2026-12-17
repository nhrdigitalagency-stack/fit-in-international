# Rapport de Sécurité — FIT IN International

Date : **16 décembre 2026**
Périmètre : Code frontend (`src/`), Cloudflare Pages Functions (`functions/`), migration SQL (`supabase/migrations/`), en-têtes HTTP (`public/_headers`) et dépendances (`package.json`).

## 1. Secrets & Exposition Client
- **Audit des variables `VITE_`** : aucune clé privée (`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, clé Gemini ou token Cloudflare) n'est présente dans `src/` ni exposée dans le bundle `dist/`.
- **Suppression des dépendances backend inutiles** : `@google/genai`, `express`, `dotenv` et `motion` ont été retirés de `package.json`.
- **Audit des dépendances (`npm audit --omit=dev`)** : **0 vulnérabilité** dans les dépendances de production (exécuté via `registry.npmjs.org`). En développement, `@vitest/mocker` (transitif dans `vitest@3.2.7`) signale deux avis modérés uniquement liés au serveur de test local et non inclus dans le bundle de production.

## 2. Protection des Données Personnelles (PII) & Clinique
- **Suppression du stockage persistant en navigateur** : l'ancienne clé `fitin_crm_draft_leads_v1` dans `localStorage` a été supprimée et purgée au démarrage (`purgeLegacyPiiStorage()`). Aucune donnée personnelle (nom, téléphone, email, message, date) n'est conservée dans `localStorage` ou `sessionStorage`.
- **Cloisonnement Clinique & Analytics** : aucune donnée médicale sensible n'est collectée dans les formulaires publics ; toute interaction liée à la catégorie `clinique` est automatiquement supprimée des envois vers Meta Pixel (`trackEvent`) et exclue du corps des notifications email Resend (`functions/api/leads.ts`).
- **Consentement cookies granulaire** : séparation stricte Nécessaires / Mesure d'audience / Publicité (`CookieConsent.tsx`), chargement asynchrone conditionnel, retrait effectif avec `ga-disable-*` et purge des cookies non essentiels.

## 3. Architecture CRM & RLS
- **Boundary serveur** : `POST /api/leads` (`functions/api/leads.ts`) valide l'origine (`Origin`), applique un rate limit par IP (8 req/min), vérifie le honeypot anti-spam (`website`), normalise les longueurs, impose une clé d'idempotence UUID et insère via `SUPABASE_SERVICE_ROLE_KEY`.
- **Politique RLS** : `REVOKE ALL ON TABLE public.leads FROM anon, authenticated;` — aucune politique `SELECT` publique pour les visiteurs anonymes.

## 4. En-têtes HTTP & CSP (`public/_headers`)
- Suppression de `'unsafe-inline'` dans `script-src` grâce à l'externalisation du script d'initialisation du thème (`public/theme-init.js`).
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `object-src 'none'`, `frame-ancestors 'self'`, `base-uri 'self'`, `form-action 'self' https://wa.me`.
- `Strict-Transport-Security: max-age=31536000` (sans `includeSubDomains`/`preload` tant que tous les sous-domaines ne sont pas vérifiés).
- `X-Robots-Tag: noindex, nofollow` appliqué sur `/404.html` et automatiquement sur les aperçus `*.pages.dev` (`functions/_middleware.ts`).

> Remarque : un audit statique et des tests automatisés ne remplacent pas un test de pénétration en environnement de préproduction ni la vérification des en-têtes réels après déploiement sur Cloudflare Pages.
