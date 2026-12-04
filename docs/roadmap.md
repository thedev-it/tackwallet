# Trackwall — Roadmap MVP

> Statut : brouillon v0.1 · Dernière mise à jour : 04/12/2026
> Référence : docs/vision.md. Les durées sont des hypothèses de travail (1 développeur).

| Phase | Fonctionnalités (n° du MVP) | Objectif mesurable | Reporté volontairement |
|---|---|---|---|
| **1. Fondations et saisie** <br> ~3 semaines | • Init projet : Next.js, Prisma, PostgreSQL, Docker <br> • Authentification <br> • (1) Portefeuilles Airtel, MTN, cash avec solde initial <br> • (2) Saisie rapide : montant, portefeuille, catégorie <br> • Catégories par défaut <br> • Liste simple des transactions | • Une transaction saisie en **≤ 5 secondes** (chronométré sur 10 essais) <br> • Solde de chaque portefeuille **exact à 100 %** après chaque saisie | • (3) Transactions récurrentes <br> • (4) Dashboard <br> • (5) Objectifs <br> • (6) Filtres d'historique <br> • (7) Rappels et alertes <br> • (8) PWA et hors-ligne |
| **2. Clarté et motivation** <br> ~3 semaines | • (4) Dashboard : solde total, répartition par portefeuille, dépenses du mois <br> • (5) Objectifs d'épargne avec progression visuelle <br> • (6) Historique filtrable : portefeuille, catégorie, période <br> • (3) Transactions récurrentes | • Dashboard affiché en **< 2 s** sur connexion mobile lente <br> • **3 testeurs sur 3** retrouvent leur solde total et la progression d'un objectif sans aide <br> • **0 doublon** sur les récurrences générées pendant 1 mois de test | • (7) Rappels et alertes <br> • (8) PWA et hors-ligne <br> • Budgets avancés, prévisions (exclus de la vision) |
| **3. Habitude et mise en ligne** <br> ~3 semaines | • (7) Rappel quotidien <br> • (7) Alertes : solde bas, objectif en retard <br> • (8) PWA installable, mobile-first <br> • (8) Saisie hors-ligne basique avec synchronisation <br> • Bêta fermée avec 10 à 20 utilisateurs | • **≥ 50 %** des bêta-testeurs saisissent au moins 1 transaction par semaine pendant **4 semaines consécutives** (critère de la vision) <br> • **≥ 30 %** des rappels suivis d'une saisie dans les 2 heures | • Collage de SMS avec extraction (**première évolution post-MVP**) <br> • Lecture auto des SMS, synchro Airtel/MTN <br> • Multi-devises, comptes bancaires, cartes <br> • Mode famille, tontine, conseils par IA <br> • Monétisation |

## Règle de passage d'une phase à la suivante

Une phase est terminée quand son objectif mesurable est atteint, pas quand les
fonctionnalités sont codées.

## Risques à surveiller

- **Notifications push en PWA** : leur fiabilité varie selon le téléphone et le navigateur. À tester dès le début de la phase 3.
- **Seuils des objectifs (50 %, 30 %)** : arbitraires, à recalibrer après la bêta.