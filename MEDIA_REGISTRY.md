# Registre des Médias — FIT IN International

Tous les médias déployés dans `public/images/` sont répertoriés dans `src/config/media.ts` (`MEDIA_REGISTRY`) avec leur provenance et statut de validation.

| Identifiant | Chemin public | Catégorie | Provenance | Statut | Usage public actuel |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `coffee-shop-signature` | `/images/facilities/coffee-shop-fit-in-yaounde.webp` | `coffee-shop` | Photographie officielle client (`fit_in_photos__1_of_139`) | **Validé** | Accueil, À propos, Services, Galerie, Carte Hero |
| `blue-motion-event` | `/images/facilities/blue-motion-fit-in-yaounde.webp` | `evenements` | Photographie officielle client (`fit_in_photos_2__6_of_103`) | **Validé** | Événements (`Blue Motion`), Galerie |
| `pricing-grid-poster` | `/images/facilities/grille-abonnements-fit-in-yaounde.webp` | `pricing` | Support tarifaire officiel FIT IN 2026 | **Validé (support tarifaire)** | Retiré de la galerie institutionnelle |
| `og-share` | `/images/hero/og-fit-in-yaounde.jpg` | `seo` | Visuel OpenGraph 1200×630 | **Validé** | Métadonnées `og:image` / `twitter:image` |
| `hero-athlete` | `/images/hero/hero-athlete-fit-in-yaounde.webp` | `hero` | Illustration éditoriale IA | **Illustratif** | Hero statique animé (slot vidéo `null` tant qu'aucun WebM officiel FIT IN n'est fourni) |
| `gym-floor-editorial` | `/images/facilities/fit-in-international-gym-yaounde.webp` | `fitness` | Illustration éditoriale IA | **Illustratif (en attente photos officielles)** | Étiqueté explicitement comme visuel d'illustration |
| `wellness-sauna-editorial` | `/images/facilities/sauna-hammam-fit-in-yaounde.webp` | `wellness` | Illustration éditoriale IA | **Illustratif (en attente photos officielles)** | Étiqueté explicitement comme visuel d'illustration |
| `coach-force-editorial` | `/images/coaches/coach-force-fit-in-yaounde.webp` | `coaches` | Portrait IA | **Non publié (`draft`)** | Masqué de l'interface publique (`getPublishedCoaches()` ne retourne que les coachs validés) |
| `coach-mobilite-editorial` | `/images/coaches/coach-mobilite-fit-in-yaounde.webp` | `coaches` | Portrait IA | **Non publié (`draft`)** | Retiré de la catégorie Clinique et masqué des profils coachs |
| `coach-boxe-editorial` | `/images/coaches/coach-boxe-fit-in-yaounde.webp` | `coaches` | Portrait IA | **Non publié (`draft`)** | Retiré de la catégorie Salle de réunion et masqué des profils coachs |

## Fichiers exclus du déploiement public (`dist/`)
- `public/assets/aistudio/` (archives brutes, PDFs de marque, vidéo de référence VOLTA `video_407cf625.mp4`, prompts de travail) : supprimé automatiquement de `dist/` par le plugin Vite `prune-raw-aistudio-from-dist`.
- `src/assets/images/` : images sources non copiées dans `dist/`.
