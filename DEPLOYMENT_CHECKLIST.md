# Checklist de Déploiement — Cloudflare Pages (0 FCFA)

## 1. Pré-requis Dépôt & Build
- [x] `npm run typecheck`, `npm run lint`, `npm test` et `npm run build` validés localement.
- [x] `dist/` ne contient ni `dist/assets/aistudio/` ni `dist/src/assets/` ni fichiers `.gitkeep`.
- [x] `dist/404.html`, `dist/_redirects`, `dist/_headers`, `dist/sitemap.xml` et les 16 routes pré-rendues FR/EN sont générés.

## 2. Configuration Cloudflare Pages (Offre Gratuite)
1. Connecter le dépôt Git à **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Paramètres de build :
   - **Framework preset** : `Vite`
   - **Build command** : `npm run build`
   - **Build output directory** : `dist`
   - **Variable Node** : `NODE_VERSION = 22`
3. Variables d’environnement Cloudflare Pages :
   - **Publiques (optionnelles)** : `VITE_GA_MEASUREMENT_ID`, `VITE_META_PIXEL_ID`, `VITE_CRM_ENABLED="true"`, `VITE_CRM_ENDPOINT="/api/leads"`.
   - **Secrètes (serveur uniquement, pour `functions/api/leads.ts`)** : `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `FITIN_NOTIFY_EMAIL`, `ALLOWED_ORIGINS`.

## 3. Domaine, DNS & TLS (`fitininternational.com`)
- [ ] Attacher `fitininternational.com` et `www.fitininternational.com` dans **Pages → Custom domains**.
- [ ] Activer la redirection `www.fitininternational.com` → `https://fitininternational.com`.
- [ ] Vérifier **SSL/TLS → Full (Strict)** et **Always Use HTTPS = ON**.
- [ ] Ne activer HSTS `includeSubDomains` / `preload` qu'après vérification de tous les sous-domaines (mail, etc.).
- [ ] Vérifier que les aperçus `*.pages.dev` renvoient bien `X-Robots-Tag: noindex, nofollow` (géré par `functions/_middleware.ts`).

## 4. Google Search Console & Contrôles Post-Déploiement
- [ ] Vérifier la propriété DNS TXT de `fitininternational.com` dans **Google Search Console**.
- [ ] Soumettre `https://fitininternational.com/sitemap.xml`.
- [ ] Inspecter les URL FR & EN dans l'outil d'inspection d'URL GSC.
- [ ] Vérifier les statuts HTTP réels (`200` sur `/`, `/services`, `/en/services` ; `301` sur `/fr/maison`, `/membership/`, `/coachs` ; `404` sur `/url-inexistante`).
- [ ] Valider les aperçus OpenGraph (FR & EN) et données structurées Schema.org sur Rich Results Test.
- [ ] Lancer un audit **Lighthouse** mobile & desktop en navigation privée sur l'URL de préproduction.

## 5. Procédure de Rollback
1. Dans **Cloudflare Dashboard → Pages → Deployments**, repérer le déploiement sain précédent.
2. Cliquer sur **Manage deployment → Rollback to this deployment** (rétablissement instantané sans recompilation).
3. En cas d'urgence DNS vers l'ancien hébergement WordPress, ne modifier les enregistrements DNS qu'après validation explicite du client.
