# Rapport d’Audit 360° — FIT IN International

Date de référence : **16 décembre 2026**
URL cible : `https://fitininternational.com/`
Statut global : **GO CONDITIONNEL** (prêt techniquement pour préproduction / mise en ligne après validation des contenus client listés ci-dessous)

---

## 1. Anomalies identifiées et corrigées dans le code

### 1.1 Contenus & exactitude métier (Zéro donnée inventée)
- Suppression dans `index.html` des mentions non vérifiées (`info@fitininternational.com`, `Golf Bastos`, `Clinique Ithrive`, horaires fixes non confirmés dans Schema.org `openingHoursSpecification`).
- Harmonisation de l’intitulé **Clinique FIT IN** et rappel explicite de la remise de **10 % pour les membres** soumise aux conditions d’accueil, sans collecte de données médicales ni promesse médicale.
- Maintien de `SCHEDULE_CONFIRMED = false` dans `src/data/schedule.ts` avec bandeau explicite tant que la grille horaire définitive des cours n’est pas remise par la réception.

### 1.2 Tunnel Abonnements & Renouvellement (`MembershipPricingSection` & `BookingModal`)
- Ajout de la case **« Déjà membre (frais d’inscription uniques déjà réglés) »** dans le calculateur d’abonnements et dans le modal de réservation : évite de refacturer les frais d’inscription uniques (`20 000` ou `50 000 FCFA`) lors d’un renouvellement.
- Validation explicite de l’étape 2 du modal de réservation (nom complet, téléphone, format d’email valide) avant passage au récapitulatif.
- Synchronisation du sélecteur de service de `ContactPage.tsx` par clé stable (`serviceKey`) afin d’éviter toute désynchronisation lors du basculement FR/EN.

### 1.3 Performance & Poids des médias
- Conversion des visuels sources haute taille (~25,5 Mo au total, dont `16 Mo` et `5,3 Mo` dans `public/assets/aistudio/`) en fichiers **WebP optimisés** sous `public/images/` (~703 Ko cumulés pour 10 images WebP) + image OpenGraph `1200×630` (`81 Ko`).
- Ajout d’un hook Vite (`prune-raw-aistudio-from-dist`) supprimant `dist/assets/aistudio/` lors de `npm run build` tout en conservant les sources d’origine dans l’espace de travail.
- Découpage des bundles JS (`manualChunks` : `react-vendor`, `gsap-vendor`, `lenis-vendor`, `icons-vendor`) et chargement prioritaire (`fetchPriority="high"`) sur l’image Hero.

### 1.4 Confidentialité, Analytics & Accessibilité
- Ajout d’un adaptateur analytics (`src/lib/analytics.ts`) et d’une bannière de consentement (`CookieConsent.tsx`) : GA4 et Meta Pixel ne sont chargés qu’après acceptation explicite et filtrent strictement toute PII via liste blanche (`PII_SAFE_KEYS`).
- Ajout d’un lien d’évitement clavier (`Aller au contenu principal`), piégeage du focus (`trapDialogFocus` dans `src/lib/a11y.ts`) et restauration du focus à la fermeture sur tous les dialogues (`BookingModal`, `MobileMenu`, `EventsPage`, `CoachesCarousel`, `GalleryLightbox`, `FitInAiSlot`).
- Remplacement des redirections manquantes par des règles 301 dans `public/_redirects` et `<Navigate replace />` dans `src/App.tsx`.

---

## 2. Points nécessitant une action / validation du client avant lancement public
1. **Adresse exacte & lien Google Maps officiel** de l’établissement à Yaoundé (pour activer `PostalAddress.streetAddress` et l’itinéraire exact).
2. **Horaires d’ouverture officiels** (semaine & week-end) et **grille horaire définitive des cours collectifs** (`SCHEDULE_CONFIRMED = true`).
3. **Mentions légales complètes** : raison sociale, forme juridique, capital, RCCM / NIU, directeur de publication et email officiel / contact DPO.
4. **Noms réels et certifications des coachs** dans `src/data/coaches.ts`.
5. **Visuels officiels complémentaires** : photo vérifiée pour *The Pink Takeover*, photos dédiées pour la salle de réunion 7 places, le lobby et les soins cliniques.
6. **Activation CRM & Mesure d’audience** : création éventuelle du projet Supabase (table `leads` + politique RLS `INSERT` anonyme restreinte) et renseignement des identifiants `VITE_GA_MEASUREMENT_ID` / `VITE_META_PIXEL_ID` si souhaités.
