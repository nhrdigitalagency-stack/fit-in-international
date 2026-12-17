# Validation des Contenus & Données Métier — FIT IN International

Ce document liste l'état de validation des données réelles vs éléments en attente de confirmation par FIT IN International.

## 1. Données validées et en production
- **Téléphone & WhatsApp officiel** : `+237 682 98 65 55` (`https://wa.me/237682986555`).
- **Quartier / Ville / Pays** : Golf Bastos · Mont Fébé, Yaoundé, Cameroun + lien Google Maps officiel (`src/data/contact.ts`).
- **Réseaux sociaux** : Facebook (`fitininternational`), Instagram (`fitinwellness`), TikTok (`@fit.in11`).
- **Grille tarifaire (`src/data/memberships.ts`)** :
  - Classes : `50 000 FCFA / mois` + `20 000 FCFA` d'inscription (`70 000 FCFA` 1er jour).
  - Wellness : `55 000 FCFA / mois` + `20 000 FCFA` d'inscription (`75 000 FCFA` 1er jour).
  - Premium : `90 000 FCFA / mois`, `500 000 FCFA / 6 mois`, `900 000 FCFA / an` + `50 000 FCFA` d'inscription unique (`140 000` / `550 000` / `950 000 FCFA` 1er jour ; `0 FCFA` de réinscription en renouvellement vérifié).
- **Clinique FIT IN** : infusions de vitamines, suppléments alimentaires & vitamines, blanchiment dentaire ; remise membre `-10 %` soumise aux conditions d'accueil. Aucune donnée médicale sensible collectée en ligne.
- **Événements (`src/data/events.ts`)** : `Blue Motion` (25 nov. 2026) et `The Pink Takeover` (21 oct. 2026) classés automatiquement comme **passés** au 16 décembre 2026 (`Africa/Douala`) avec inscriptions clôturées.

## 2. Éléments en attente de validation client (non inventés)
1. **Adresse postale exacte & coordonnées GPS** (`streetAddress`, `coordinates`, `isLocationVerifiedForMap` dans `src/data/contact.ts`) + fiche **Google Business Profile** officielle.
2. **Email officiel vérifié** (noter que l'ancien site WordPress affichait `info@fitininternational.com` avec un `mailto:info@fitinwellness.com` incohérent — à trancher par FIT IN).
3. **Horaires d'ouverture officiels** et **grille horaire définitive des cours collectifs** (`SCHEDULE_CONFIRMED = false` et `CONFIRMED_WEEKLY_SESSIONS = []` dans `src/data/schedule.ts`).
4. **Conditions de renouvellement des frais d'inscription** pour les formules **Classes** et **Wellness** (`renewalRegistrationPolicy: 'confirm_with_reception'`).
5. **Noms réels, portraits officiels et certifications des coachs** (`publicationStatus: 'draft'` dans `src/data/coaches.ts`).
6. **Photographies officielles** : plateau musculation, sauna/hammam, Clinique FIT IN, salle de réunion 7 places, *The Pink Takeover*, et éventuelle vidéo transparente WebM du Hero (`public/videos/hero-athlete.webm`).
7. **Mentions légales complètes** : raison sociale, forme juridique, capital, RCCM / NIU, directeur de publication, hébergeur.
8. **Identifiants tiers (optionnels)** : Google Search Console (vérification DNS TXT), `VITE_GA_MEASUREMENT_ID`, `VITE_META_PIXEL_ID`, variables serveur Cloudflare Pages (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`).
