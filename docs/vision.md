# Trackwall — Vision produit

> Statut : brouillon v0.1 · Dernière mise à jour : 04/12/2026

## Problème

La plupart des gens ont des objectifs financiers (maison, voyage, sécurité), mais
ne tiennent pas dans la durée. À Brazzaville, l'argent est éclaté entre Airtel Money,
MTN Mobile Money et le cash. Personne n'a une vue unifiée, et le suivi se fait de
mémoire, dans un carnet ou sur WhatsApp. Le suivi est fastidieux, les progrès sont
invisibles, et la motivation s'éteint en quelques semaines.

**Concurrent réel :** la mémoire, le carnet, le tableur. Pas d'autres apps.

## Cible

Jeunes actifs et salariés de Brazzaville qui utilisent déjà Airtel Money et/ou
MTN MoMo au quotidien, et qui ont au moins un objectif d'épargne concret.

## Proposition de valeur

**Tout ton argent au même endroit, avec le minimum d'effort.**

- Une vue unique : Airtel Money + MTN MoMo + cash, soldes et total.
- Une saisie en moins de 5 secondes, plus des transactions récurrentes automatiques.
- Des objectifs visuels : où j'en suis, ce qu'il reste, à quel rythme.
- Des rappels et alertes qui créent l'habitude sans culpabiliser.

## Périmètre du MVP

| # | Fonctionnalité | Pourquoi |
|---|---|---|
| 1 | Comptes/portefeuilles : Airtel, MTN, cash (solde saisi puis tenu à jour) | Vue d'ensemble |
| 2 | Saisie rapide d'une transaction (montant, portefeuille, catégorie) | Cœur de l'habitude |
| 3 | Transactions récurrentes | Moins de saisie |
| 4 | Dashboard : solde total, répartition par portefeuille, dépenses du mois | Clarté |
| 5 | Objectifs d'épargne avec progression visuelle | Motivation |
| 6 | Historique filtrable (portefeuille, catégorie, période) | Organisation |
| 7 | Rappel quotidien + alertes (solde bas, objectif en retard) | Constance |
| 8 | PWA mobile-first, saisie hors-ligne basique | Usage réel sur téléphone |

**Stack :** Next.js, Prisma, PostgreSQL, Docker.

## Exclu volontairement (pour l'instant)

- Synchronisation automatique avec Airtel/MTN (pas d'API de lecture pour particuliers).
- Lecture automatique des SMS (app Android native requise).
- Collage de SMS avec extraction automatique : **première évolution post-MVP**.
- Multi-devises, comptes bancaires, cartes.
- Budgets avancés, prévisions, conseils par IA.
- Partage d'objectifs, mode famille ou tontine collective.
- Monétisation (gratuit au départ, freemium envisagé plus tard).

## Critère de réussite du MVP

Un utilisateur saisit au moins une transaction par semaine pendant 4 semaines
consécutives, et revient après un rappel.

## Hypothèses à valider

- Les utilisateurs acceptent la saisie manuelle si elle prend moins de 5 secondes.
- Le rappel du soir suffit à créer l'habitude.
- Un dashboard simple est plus motivant qu'un dashboard détaillé.