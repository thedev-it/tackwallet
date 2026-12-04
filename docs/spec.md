# Trackwall — User stories, Phase 1 « Fondations et saisie »

> Statut : brouillon v0.1 · Dernière mise à jour : 04/12/2026
> Références : docs/vision.md, docs/roadmap.md (phase 1)
> Devise : FCFA (XAF), montants entiers, sans décimales.

## Objectifs mesurables de la phase (rappel)

- Une transaction saisie en **≤ 5 secondes** (chronométré sur 10 essais).
- Solde de chaque portefeuille **exact à 100 %** après chaque saisie.

## Critères transverses (valables pour toutes les stories)

- Interface en français, utilisable à une main sur un écran de 360 px de large.
- Montants affichés avec séparateur de milliers : « 125 000 FCFA ».
- Montants stockés en entiers (jamais en flottants).
- Un utilisateur ne voit et ne modifie que ses propres données.

---

## US-01 — Inscription

**En tant que** nouvel utilisateur, **je veux** créer un compte avec mon email et un mot de passe, **afin de** retrouver mes données financières sur n'importe quel appareil.

**Critères d'acceptation**
- [ ] Étant donné un email valide non utilisé et un mot de passe d'au moins 8 caractères, quand je valide, alors mon compte est créé, je suis connecté et redirigé vers la configuration des portefeuilles (US-04).
- [ ] Étant donné un email déjà utilisé, quand je valide, alors le message « Cette adresse est déjà utilisée » s'affiche et aucun compte n'est créé.
- [ ] Étant donné un email au format invalide, quand je valide, alors une erreur s'affiche sur le champ et rien n'est envoyé.
- [ ] Étant donné un mot de passe de moins de 8 caractères, quand je valide, alors l'erreur indique la règle (« 8 caractères minimum »).
- [ ] L'email est insensible à la casse : `A@x.com` et `a@x.com` désignent le même compte.
- [ ] Le mot de passe est stocké haché en base (vérifiable : aucune valeur en clair).

## US-02 — Connexion

**En tant qu'** utilisateur inscrit, **je veux** me connecter avec mon email et mon mot de passe, **afin d'** accéder à mes portefeuilles et à mes transactions.

**Critères d'acceptation**
- [ ] Étant donné des identifiants corrects, quand je valide, alors je suis redirigé vers l'écran d'accueil (portefeuilles et transactions).
- [ ] Étant donné un email inconnu ou un mauvais mot de passe, quand je valide, alors le même message « Email ou mot de passe incorrect » s'affiche dans les deux cas.
- [ ] Après 5 échecs en 15 minutes pour un même email, la connexion est bloquée 15 minutes avec un message explicite.
- [ ] Ma session reste active 30 jours sur le même appareil sans nouvelle saisie.
- [ ] Étant donné que je ne suis pas connecté, quand j'ouvre une page protégée, alors je suis redirigé vers la connexion.

## US-03 — Déconnexion

**En tant qu'** utilisateur connecté, **je veux** me déconnecter, **afin de** protéger mes données sur un téléphone partagé ou perdu.

**Critères d'acceptation**
- [ ] Quand j'appuie sur « Se déconnecter », ma session est invalidée et je suis redirigé vers la connexion.
- [ ] Après déconnexion, le bouton « retour » du navigateur n'affiche aucune donnée financière (redirection vers la connexion).
- [ ] Un ancien jeton de session ne permet plus d'appeler l'API.

## US-04 — Configurer mes portefeuilles et mes soldes initiaux

**En tant que** nouvel utilisateur, **je veux** déclarer mes portefeuilles (Airtel Money, MTN MoMo, espèces) avec leur solde actuel, **afin de** démarrer avec une situation qui correspond à la réalité.

**Critères d'acceptation**
- [ ] Après la première inscription, l'écran propose 3 portefeuilles : Airtel Money, MTN MoMo, Espèces.
- [ ] Je peux cocher ceux que j'utilise et saisir un solde initial pour chacun ; au moins un portefeuille est obligatoire pour continuer.
- [ ] Le solde initial doit être un entier ≥ 0 ; une valeur vide, négative, décimale ou non numérique affiche une erreur et n'enregistre rien.
- [ ] Après validation, chaque portefeuille coché existe avec un solde égal à la valeur saisie.
- [ ] Un utilisateur ne peut pas avoir deux portefeuilles du même type.
- [ ] Le solde initial est un point de départ : il n'apparaît pas comme une transaction dans l'historique.

## US-05 — Consulter les soldes de mes portefeuilles

**En tant qu'** utilisateur, **je veux** voir le solde de chacun de mes portefeuilles sur l'écran d'accueil, **afin de** savoir immédiatement combien j'ai sur Airtel, MTN et en espèces.

**Critères d'acceptation**
- [ ] L'accueil affiche, pour chaque portefeuille, son nom et son solde (ex. « Airtel Money : 125 000 FCFA »).
- [ ] Solde = solde initial + somme des revenus − somme des dépenses. Exemple de test : initial 50 000, dépense 5 000, revenu 20 000 → 65 000 FCFA.
- [ ] Après chaque transaction créée, modifiée ou supprimée, le solde affiché est mis à jour sans rechargement manuel de la page.
- [ ] Un solde négatif s'affiche avec le signe moins.
- [ ] Test automatisé : après 100 transactions aléatoires, chaque solde est égal à son calcul théorique (objectif « 100 % exact »).
- [ ] Aucun total global ni graphique en phase 1 (le dashboard est en phase 2).

## US-06 — Disposer de catégories par défaut

**En tant qu'** utilisateur, **je veux** des catégories déjà prêtes, **afin de** classer une transaction sans rien configurer.

**Critères d'acceptation**
- [ ] Catégories de dépenses proposées : Alimentation, Transport, Logement, Communication (crédit, data), Santé, Éducation, Loisirs, Famille et entraide, Autres dépenses.
- [ ] Catégories de revenus proposées : Salaire, Autres revenus.
- [ ] Le formulaire de saisie ne montre que les catégories correspondant au type choisi (dépense ou revenu).
- [ ] Ces catégories sont identiques pour tous les utilisateurs dès l'inscription.
- [ ] Création et modification de catégories : non disponibles en phase 1.

## US-07 — Saisir une dépense rapidement

**En tant qu'** utilisateur, **je veux** enregistrer une dépense en quelques secondes, **afin de** garder mes soldes à jour sans effort.

**Critères d'acceptation**
- [ ] Le bouton « Ajouter » est accessible en 1 appui depuis l'écran d'accueil et la liste des transactions.
- [ ] À l'ouverture : le champ montant est actif avec clavier numérique, la date est aujourd'hui, le portefeuille et la catégorie sont ceux de ma dernière dépense (par défaut, mon premier portefeuille).
- [ ] Étant donné un montant valide et les valeurs par défaut, quand je valide, alors la transaction est enregistrée, un message de confirmation s'affiche et je reviens à l'accueil.
- [ ] Le montant doit être un entier strictement positif ; sinon une erreur s'affiche et rien n'est enregistré.
- [ ] Le solde du portefeuille choisi diminue exactement du montant saisi.
- [ ] Un double appui sur « Valider » ne crée qu'une seule transaction.
- [ ] Si la dépense dépasse le solde, elle est acceptée, le solde devient négatif et un avertissement non bloquant s'affiche.
- [ ] Chronométrage : de l'ouverture du formulaire à la confirmation, moyenne ≤ 5 secondes sur 10 essais.

## US-08 — Saisir un revenu

**En tant qu'** utilisateur, **je veux** enregistrer une entrée d'argent (salaire, aide reçue), **afin que** mes soldes reflètent aussi ce que je reçois.

**Critères d'acceptation**
- [ ] Je peux choisir le type « Revenu » dans le même formulaire que la dépense (US-07), avec les catégories de revenus.
- [ ] Les règles de validation, de valeurs par défaut, de double appui et de rapidité de l'US-07 s'appliquent à l'identique.
- [ ] Le solde du portefeuille choisi augmente exactement du montant saisi.

## US-09 — Consulter la liste de mes transactions

**En tant qu'** utilisateur, **je veux** voir mes transactions récentes, **afin de** vérifier ce que j'ai enregistré.

**Critères d'acceptation**
- [ ] La liste est triée de la plus récente à la plus ancienne (date, puis heure de création).
- [ ] Chaque ligne affiche : date, catégorie, portefeuille, montant signé (− dépense, + revenu).
- [ ] La liste charge 20 transactions à la fois et en charge 20 de plus quand j'atteins le bas.
- [ ] Sans transaction, un message d'état vide s'affiche avec un bouton « Ajouter ma première transaction ».
- [ ] Test d'isolation : avec 2 comptes, aucune transaction de l'un n'apparaît chez l'autre.
- [ ] Pas de filtre en phase 1 (historique filtrable : phase 2).

## US-10 — Corriger ou supprimer une transaction

**En tant qu'** utilisateur, **je veux** corriger ou supprimer une transaction saisie par erreur, **afin de** garder des soldes exacts.

**Critères d'acceptation**
- [ ] Depuis la liste, je peux modifier le montant, le portefeuille, la catégorie et la date d'une transaction.
- [ ] Si je change de portefeuille, l'ancien et le nouveau soldes sont tous deux recalculés correctement.
- [ ] La suppression demande une confirmation, puis le solde est restauré.
- [ ] Un utilisateur ne peut ni modifier ni supprimer la transaction d'un autre (réponse 403 ou 404 testée).

---

## Hors périmètre de ces stories (volontairement)

- Mot de passe oublié, vérification d'email, connexion sociale.
- Création de catégories personnalisées, notes sur les transactions.
- Transferts entre portefeuilles.
- Dashboard, objectifs, filtres, récurrences, rappels, PWA et hors-ligne (phases 2 et 3).