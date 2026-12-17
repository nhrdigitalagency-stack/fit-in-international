# Registre des Médias — FIT IN International

Le registre `MEDIA_REGISTRY` dans `src/config/media.ts` documente les principaux visuels du site. La sélection et les légendes des photos de la galerie se trouvent dans `src/data/gallery.ts`. Les nouveaux WebP proviennent des originaux conservés dans `contenus/`.

| Identifiant | Chemin public | Catégorie | Provenance | Statut | Usage public actuel |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `coffee-shop-signature` | `/images/facilities/coffee-shop-fit-in-yaounde.webp` | `coffee-shop` | Photographie officielle client (`fit_in_photos__1_of_139`) | **Validé** | À propos, Galerie |
| `blue-motion-event` | `/images/events/blue-motion-equipe.webp` | `evenements` | Photographie FIT IN (Novembre Bleu, 96 sur 103) | **Validé** | Événements, Galerie |
| `pink-takeover-event` | `/images/events/pink-takeover-yaounde.webp` | `evenements` | Photographie FIT IN (Octobre Rose, Fit In Rose-2) | **Validé** | Événements, Galerie |
| `pricing-grid-poster` | `/images/facilities/grille-abonnements-fit-in-yaounde.webp` | `pricing` | Support tarifaire officiel FIT IN 2026 | **Validé (support tarifaire)** | Retiré de la galerie institutionnelle |
| `og-share` | `/images/hero/og-fit-in-yaounde.jpg` | `seo` | Visuel OpenGraph 1200×630 | **Validé** | Métadonnées `og:image` / `twitter:image` |
| `hero-athlete` | `/images/hero/hero-athlete-fit-in-yaounde.webp` | `hero` | Illustration éditoriale IA | **Illustratif** | Hero statique animé (slot vidéo `null` tant qu'aucun WebM officiel FIT IN n'est fourni) |
| `gym-floor` | `/images/facilities/plateau-fitness-yaounde.webp` | `fitness` | Photographie FIT IN (Salle de sport, 18 sur 139) | **Validé** | Accueil, À propos, Services, Galerie |
| `wellness-sauna` | `/images/facilities/sauna-bois-yaounde.webp` | `wellness` | Photographie FIT IN (Sauna & Hammam, 121 sur 139) | **Validé** | Accueil, À propos, Services, Galerie |
| `meeting-room` | `/images/facilities/salle-reunion-yaounde.webp` | `salle-de-reunion` | Photographie FIT IN (Salle de réunion, 108 sur 139) | **Validé** | Services, Galerie |
| `coach-force-editorial` | `/images/coaches/coach-force-fit-in-yaounde.webp` | `coaches` | Portrait IA | **Non publié (`draft`)** | Masqué de l'interface publique (`getPublishedCoaches()` ne retourne que les coachs validés) |
| `coach-mobilite-editorial` | `/images/coaches/coach-mobilite-fit-in-yaounde.webp` | `coaches` | Portrait IA | **Non publié (`draft`)** | Retiré de la catégorie Clinique et masqué des profils coachs |
| `coach-boxe-editorial` | `/images/coaches/coach-boxe-fit-in-yaounde.webp` | `coaches` | Portrait IA | **Non publié (`draft`)** | Retiré de la catégorie Salle de réunion et masqué des profils coachs |

## Fichiers exclus du déploiement public (`dist/`)
- `public/assets/aistudio/` (archives brutes, PDFs de marque, vidéo de référence VOLTA `video_407cf625.mp4`, prompts de travail) : supprimé automatiquement de `dist/` par le plugin Vite `prune-raw-aistudio-from-dist`.
- `src/assets/images/` : images sources non copiées dans `dist/`.
- `contenus/` contient les JPG d’origine. Les pages utilisent les WebP exportés dans `public/images/`.
