# AGENTS.md — Trackwall

> Statut : brouillon v0.1 · Dernière mise à jour : 04/12/2026
> Ce fichier s'adresse aux agents de code et aux contributeurs. Il prime sur
> toute habitude ou convention par défaut. En cas de doute : demander.

## 1. Contexte produit

Trackwall est une app de gestion financière personnelle pour Brazzaville :
Airtel Money, MTN MoMo et espèces au même endroit, saisie en moins de 5 secondes,
objectifs d'épargne visuels, rappels. PWA mobile-first, devise FCFA.

Documents de référence (à lire avant toute tâche) :
- `docs/vision.md` : périmètre MVP et exclusions
- `docs/roadmap.md` : phases et objectifs mesurables
- `docs/user-stories-phase1.md` : critères d'acceptation testables
- `docs/design-system.md` : couleurs, typographie, composants, ton

**La phase en cours est la phase 1.** Ne rien construire des phases 2 et 3.

## 2. Stack

| Couche | Choix |
|---|---|
| Framework | Next.js (App Router), TypeScript en mode `strict` |
| UI | React, Tailwind **[À TRANCHER : v3 ou v4]**, tokens du design system |
| Base de données | PostgreSQL |
| ORM | Prisma (migrations versionnées) |
| Validation | Zod (même schéma côté client et serveur) |
| Authentification | **[À TRANCHER : Auth.js ou solution maison]** |
| Tests | **[À TRANCHER : Vitest + Playwright proposés]** |
| Conteneurs | Docker + docker-compose (app + PostgreSQL) |
| Versionnement | Git, GitHub, Conventional Commits |

Aucune autre dépendance sans validation (voir § 6).

## 3. Architecture

```
trackwall/
├── docs/                  # vision, roadmap, stories, design system
├── prisma/                # schema.prisma + migrations
├── src/
│   ├── app/               # routes, layouts, pages (fines)
│   ├── features/          # wallets/, transactions/, auth/, ...
│   │   └── <feature>/     # components/, actions.ts, queries.ts, schema.ts, tests/
│   ├── lib/               # db.ts (client Prisma), session, utilitaires
│   └── styles/            # tokens CSS (clair/sombre)
├── docker-compose.yml
└── AGENTS.md
```

Principes :
- **Une feature = un dossier** qui contient son UI, sa logique serveur, ses schémas et ses tests.
- Les pages ne contiennent pas de logique métier : elles appellent `actions.ts` (écritures) et `queries.ts` (lectures).
- Toute logique qui touche au solde vit **uniquement** dans `features/transactions/`.
- Server Components par défaut ; `"use client"` seulement si l'interactivité l'exige.
- Un seul client Prisma, instancié dans `lib/db.ts`.

## 4. Règles métier (critiques)

1. **Montants en entiers FCFA** (type `Int` ou `BigInt`). Jamais de `Float`, jamais de `Decimal`, jamais de calcul d'argent en flottant JavaScript.
2. **Solde exact à 100 %** : solde = solde initial + revenus − dépenses. **[À TRANCHER : solde stocké et mis à jour dans la même transaction SQL, ou solde toujours recalculé]**. Dans les deux cas, la création, la modification et la suppression d'une transaction sont atomiques (`prisma.$transaction`).
3. Le solde initial n'est **pas** une transaction.
4. Un solde négatif est autorisé (avertissement non bloquant).
5. Un utilisateur a au plus un portefeuille par type (Airtel, MTN, Espèces).
6. Un double appui sur « Valider » ne crée qu'une transaction (idempotence ou verrouillage du bouton + contrainte serveur).
7. Dates et heures stockées en UTC ; affichage en Africa/Brazzaville.

## 5. Sécurité

**Autorisation (priorité absolue)**
- Toute requête de lecture ou d'écriture filtre par l'`userId` de la session, côté serveur. Jamais d'identifiant d'utilisateur reçu du client.
- Toute route et toute Server Action vérifie la session avant d'agir.
- Un accès à une ressource d'autrui répond 404 (ou 403), jamais le contenu.

**Authentification**
- Mots de passe hachés avec argon2id (ou bcrypt si argon2 est impossible), jamais en clair, jamais journalisés.
- Message d'erreur de connexion identique pour un email inconnu et un mauvais mot de passe.
- Limitation de débit : 5 échecs en 15 minutes par email, puis blocage 15 minutes.
- Cookies de session : `HttpOnly`, `Secure`, `SameSite=Lax`, durée 30 jours.
- Session invalidée côté serveur à la déconnexion.

**Données et entrées**
- Toute entrée est validée avec Zod côté serveur, même si elle l'est côté client.
- Requêtes via Prisma uniquement. SQL brut interdit, sauf validation explicite.
- Protection CSRF native des Server Actions conservée ; pas de route `POST` sans vérification d'origine.
- En-têtes de sécurité activés (CSP, `X-Content-Type-Options`, `Referrer-Policy`).

**Secrets et journaux**
- Aucun secret dans le dépôt. Variables dans `.env` (ignoré par Git) ; un fichier `.env.example` sans valeurs réelles est versionné.
- Les journaux ne contiennent ni mot de passe, ni jeton, ni montants, ni email complet.
- Aucune donnée réelle d'utilisateur dans les tests, les captures ou les fixtures.

**Exploitation**
- HTTPS obligatoire en production.
- `npm audit` avant chaque mise en production ; mises à jour de sécurité traitées en priorité.
- Sauvegarde automatique de PostgreSQL et test de restauration avant la bêta.

## 6. Interdits

Un agent ne doit **jamais** :

1. Utiliser `Float` ou `Decimal` pour de l'argent.
2. Écrire une requête SQL par concaténation de chaînes.
3. Faire confiance à un `userId` venu du client.
4. Committer un secret, un `.env` ou des données réelles.
5. Ajouter une dépendance sans l'avoir demandée et justifiée (raison, taille, alternative).
6. Construire une fonctionnalité hors périmètre de la phase en cours (récurrences, dashboard, objectifs, rappels, PWA, SMS, synchro Airtel/MTN, transferts, multi-devises, IA).
7. Coder une couleur, une taille de police ou un espacement en dur : utiliser les tokens.
8. Utiliser les logos d'Airtel ou de MTN, ou des emojis dans l'interface.
9. Modifier une migration Prisma déjà appliquée : en créer une nouvelle.
10. Lancer une commande destructive (`rm -rf`, `prisma migrate reset`, `DROP`, `git push --force`, `git reset --hard`) sans accord écrit de l'utilisateur.
11. Contourner un test qui échoue (le supprimer, le désactiver, l'affaiblir) au lieu de corriger la cause.
12. Utiliser `any`, `@ts-ignore` ou désactiver ESLint sans commentaire justifiant la dérogation.
13. Modifier `docs/vision.md`, `docs/roadmap.md` ou les critères d'acceptation sans validation.
14. Écrire une règle d'accès aux données dans un composant React.

## 7. Façon de travailler

**Avant toute action**, l'agent :
1. Annonce la procédure : fichiers touchés, commandes prévues, risques.
2. Donne son avis sur l'approche et ses alternatives.
3. Attend l'accord de l'utilisateur avant d'écrire ou d'exécuter.

**Conventions**
- Code, noms de variables, commits et commentaires en anglais ; interface et documentation en français (tutoiement dans l'UI).
- Commits : Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`), un commit = un changement cohérent.
- Branches : `feat/us-07-saisie-depense`, `fix/...`, `docs/...`. Jamais de commit direct sur `main`.
- Nommage des tâches par numéro de user story (US-01, US-02...).

**Définition de « terminé »** (pour toute tâche)
- Les critères d'acceptation de la story sont cochés et testés.
- Types, lint et tests passent.
- Contrôle d'autorisation vérifié par un test (utilisateur A ne voit pas les données de B).
- Fonctionne sur 360 px de large, dans les thèmes clair et sombre.
- Aucune régression du solde : le test « 100 transactions aléatoires » reste vert.