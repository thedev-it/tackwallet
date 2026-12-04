# Trackwall — Design system « Nuit »

> Statut : brouillon v0.2 · Dernière mise à jour : 04/12/2026
> Source de vérité unique : le code (tokens), les maquettes et la communication
> s'alignent sur ce fichier. En cas de conflit, ce fichier gagne.
> Deux thèmes : **Sombre** et **Clair**, même identité, mêmes rôles de couleur.

## 1. Principes

1. **Clarté avant densité** : un chiffre important par bloc, jamais un mur de nombres.
2. **Progression visible** : l'accent est réservé à ce qui avance (objectifs, gains).
3. **Calme, jamais culpabilisant** : pas de rouge agressif, pas de ton moralisateur.
4. **Une main, 5 secondes** : zones tactiles ≥ 44 px, actions principales en bas d'écran.

## 2. Couleurs (tokens par rôle)

Le code ne référence jamais une valeur hexadécimale, seulement un rôle.

| Token | Sombre | Clair | Usage |
|---|---|---|---|
| `bg` | `#0E1220` | `#F4F6FF` | Fond de l'app |
| `surface` | `#1A2036` | `#FFFFFF` | Cartes, navigation |
| `border` | `#2A3250` | `#DDE2F5` | Contours, séparateurs, piste des barres |
| `text` | `#F2F4FF` | `#151A33` | Texte principal |
| `text-muted` | `#A3ABC8` | `#5A6388` | Libellés, infos secondaires |
| `primary` | `#7C8CFF` | `#4F5FE0` | Actions principales, éléments actifs |
| `on-primary` | `#0E1220` | `#FFFFFF` | Texte sur fond `primary` |
| `accent` | `#3DDBA4` | `#087A58` | Texte de progression, revenus (« + ») |
| `accent-fill` | `#3DDBA4` | `#1FBF8A` | Remplissage des barres d'objectif |
| `warning` | `#FFB84D` | `#9A5B00` | Solde bas, objectif en retard |
| `danger` | `#FF7A8A` | `#C23A4D` | Erreurs de saisie, suppression |

Règles :
- `text-muted` s'utilise uniquement sur `bg` ou `surface`.
- Aucune information ne repose sur la couleur seule : signe (+ / −), icône ou mot.
- Dépense = `text` avec signe « − » (pas de rouge). Revenu = `accent` avec signe « + ».
- Repères de portefeuille (Airtel, MTN) : pastille de couleur identique dans les deux thèmes, jamais de logos.
- Pas d'ombres : la hiérarchie vient du contraste `bg` / `surface` et d'un contour 1 px `border`.

Contrastes (cible WCAG AA, 4,5:1 pour le texte). Valeurs **calculées à la main, à confirmer avec un outil (WebAIM) avant de figer** :
- Sombre : `text-muted` sur `surface` ≈ 7:1, `primary` sur `bg` ≈ 6,3:1.
- Clair : `text-muted` sur `surface` ≈ 5,9:1, `primary` sur `surface` ≈ 5,2:1, `accent` sur `surface` ≈ 5,3:1.
- Les barres d'objectif ne portent pas de texte : le critère applicable est 3:1 contre leur piste (`border`), à vérifier aussi.

## 3. Choix du thème

- Trois réglages : **Auto** (défaut, suit le téléphone), **Clair**, **Sombre**. Accessible dans les paramètres.
- Mécanisme : attribut `data-theme="light|dark"` sur `<html>`. En mode Auto, il suit `prefers-color-scheme`.
- Le choix est mémorisé (cookie, pour que le serveur affiche le bon thème sans clignotement) ; sans choix, Auto.
- PWA : deux balises `theme-color` (une par thème) pour que la barre système suive.
- Les images et illustrations doivent exister dans les deux thèmes (pas de fond blanc figé).

## 4. Typographie

- **Famille** : Space Grotesk (400, 500, 600, 700), auto-hébergée via `next/font` (aucune requête vers Google en production).
- **Fallback** : `system-ui, -apple-system, "Segoe UI", sans-serif`.
- **Chiffres** : `font-variant-numeric: tabular-nums` sur tous les montants (à vérifier que la police le gère).

| Style | Taille / graisse | Usage |
|---|---|---|
| `display` | 34 px / 700 | Solde total |
| `title` | 22 px / 700 | Titre d'écran |
| `heading` | 16 px / 600 | Montant d'un portefeuille, titre de carte |
| `body` | 14 px / 400-500 | Lignes de transaction |
| `caption` | 12-13 px / 400 | Libellés, infos secondaires |

Montants : « 125 000 FCFA », espace insécable comme séparateur de milliers, pas de décimales.

## 5. Espacements, formes, mouvement

- **Espacement** : 4, 8, 12, 16, 20, 24, 32 px. Marge d'écran : 20 px.
- **Rayons** : `sm` 12 px (petites cartes), `md` 16 px (cartes), `full` (boutons ronds).
- **Mouvement** : 150-250 ms, `ease-out`. La barre d'objectif s'anime à l'ouverture. Respecter `prefers-reduced-motion`. Le changement de thème est instantané.

## 6. Composants

| Composant | Règles |
|---|---|
| **Carte solde total** | Fond `surface`, contour `border`, montant en `display`, évolution de la semaine en `caption` |
| **Carte portefeuille** | Pastille + nom (`caption`), montant (`heading`), grille de 3 |
| **Barre d'objectif** | Piste `border` 10 px, remplissage `accent-fill`, pourcentage et reste à épargner écrits |
| **Ligne de transaction** | Catégorie + portefeuille à gauche, montant signé à droite, séparateur `border` |
| **Bouton principal** | Fond `primary`, texte `on-primary`, hauteur ≥ 44 px |
| **Bouton d'ajout (+)** | Rond 52 px, au centre de la navigation, atteignable en 1 appui partout |
| **Navigation basse** | Phase 1 : Accueil, Historique, +. Objectifs et Alertes arrivent en phases 2 et 3 |
| **Champ montant** | Clavier numérique, focus automatique, erreur en `danger` + message écrit |
| **États** | Vide (message + bouton d'action), chargement (squelette `surface`), erreur (texte clair + réessayer) |
| **Sélecteur de thème** | 3 choix (Auto, Clair, Sombre), état actif visible sans dépendre de la couleur |

## 7. Ton et langue

- Français simple, phrases courtes, **tutoiement**.
- Positif et factuel : « Il te reste 380 000 FCFA pour ton terrain », jamais « Tu es en retard ».
- Rappel du soir : « Qu'as-tu dépensé aujourd'hui ? » (une question, pas de reproche).
- Pas d'emoji dans l'interface, pas de jargon financier.

## 8. Accessibilité

- Contraste ≥ 4,5:1 pour le texte, dans **les deux thèmes**.
- Zones tactiles ≥ 44 px ; interface lisible dès 360 px de large.
- Vrais éléments `<button>`, `<a>`, `<label>` ; `aria-label` sur les icônes seules.
- Focus clavier visible (contour `primary`, 2 px).

## 9. Utilisation

- **Code** : les tokens deviennent des variables CSS (`--color-bg`, etc.) définies pour chaque thème et mappées dans Tailwind. Aucune couleur en dur dans un composant, aucun préfixe `dark:` à écrire à la main.
- **Communication** : mêmes couleurs, même police, même ton. Deux déclinaisons de chaque visuel (sombre et clair), un seul accent par visuel.
- **Logo** : à définir (hors de ce document pour l'instant), avec une version pour chaque thème.