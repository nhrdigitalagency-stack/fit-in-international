# Architecture CRM & Flux de Conversion — FIT IN International

## 1. Flux cible sécurisé
```
Site FIT IN (React) ──▶ POST /api/leads (Cloudflare Pages Function) ──▶ Validation + Rate Limit + Idempotency ──▶ Supabase (service_role) ──▶ FIT IN CRM
                                                                                                                               └──▶ Resend (notification sans données médicales)
```

- **Aucun secret côté client** : `SUPABASE_SERVICE_ROLE_KEY` et `RESEND_API_KEY` ne sont jamais préfixés par `VITE_` et restent exclusivement dans les variables serveur de Cloudflare Pages.
- **Aucune conservation de PII côté navigateur** : l'ancienne clé `localStorage` (`fitin_crm_draft_leads_v1`) est purgée automatiquement au chargement (`purgeLegacyPiiStorage()`). Les saisies ne sont conservées que dans l'état mémoire React pendant la session de saisie et effacées après soumission ou fermeture confirmée.
- **Parcours WhatsApp honnête** : lorsque `VITE_CRM_ENABLED !== "true"` (ou si `/api/leads` est indisponible), le site prépare le récapitulatif et affiche un bouton direct vers `https://wa.me/237682986555?text=...` sans jamais prétendre qu'un prospect a été enregistré en base.

## 2. Contrat de données (`public.leads`)
Voir la migration versionnée : `supabase/migrations/20261216000000_create_leads_table.sql`.

| Colonne | Type | Contrainte / Rôle |
| :--- | :--- | :--- |
| `id` | `uuid` | Clé primaire générée côté serveur (`gen_random_uuid()`) |
| `idempotency_key` | `uuid` | Unicité pour prévenir les doubles soumissions |
| `name` | `text` | 2 à 120 caractères |
| `phone` | `text` | Numéro camerounais (`+237 6XX...` / `6XXXXXXXX`) ou international E.164 |
| `email` | `text` | Format email validé, normalisé en minuscules |
| `service_type` | `text` | `visite`, `fitness`, `wellness`, `clinique`, `salle-de-reunion`, `abonnement`, `evenement`, `contact` |
| `selected_service` | `text` | Libellé du service sélectionné |
| `selected_plan` | `text` | Formule et périodicité sélectionnées |
| `selected_event` | `text` | Événement ouvert sélectionné |
| `desired_date` | `text` | Date / créneau souhaité |
| `total_amount_fcfa` | `integer` | Montant indicatif en FCFA |
| `acquisition_source` | `text` | Canal d'acquisition (`Instagram`, `Facebook`, `TikTok`, `Google Organic`, `Google Ads`, `Direct`, `Referral`) |
| `first_source` / `last_source` / `landing_page` / `source_page` | `text` | Attribution premier/dernier point de contact |
| `utm_source` / `utm_medium` / `utm_campaign` / `utm_content` / `utm_term` | `text` | Paramètres UTM validés et tronqués |
| `consent` / `consent_at` | `boolean` / `timestamptz` | Consentement explicite obligatoire |
| `status` | `text` | `new`, `contacted`, `qualified`, `converted`, `archived` |
| `language` | `text` | `fr` ou `en` |

## 3. Sécurité RLS & Endpoint `/api/leads`
- `anon` et `authenticated` n'ont **aucun droit** (`REVOKE ALL`) sur `public.leads`. Aucune politique `SELECT` publique n'est créée.
- `functions/api/leads.ts` valide l'origine, applique un rate limiting par IP (8 requêtes/min), vérifie le champ honeypot anti-spam (`website`), normalise les longueurs et insère via `SUPABASE_SERVICE_ROLE_KEY` avec `on_conflict=idempotency_key`.
- Notifications **Resend** : si configurées côté serveur (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `FITIN_NOTIFY_EMAIL`), le corps de l'email exclut tout message libre lorsque `service_type === 'clinique'` afin de ne jamais transmettre d'information médicale par email.
