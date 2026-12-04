## Presentation

Cette application vous permet d'organiser plusieurs projets. Elle intègre un diagramme de Gantt pour chaque projet.

Pour chaque projet, vous pouvez créer une hiérarchie de tâches et définir une durée pour les projets et les tâches.

Bien sûr, vous pouvez également ajouter des étiquettes à vos tâches afin d'organiser votre travail.

Attribuez un statut à votre projet ou à votre tâche. Cela vous permet de suivre l'avancement de la tâche ou du projet.

Traduit avec DeepL.com (version gratuite)

## Stack
Langages : JavaScript, Handlebars

Frameworks : Express

ORM : Drizzle

## Prerequisites

Node.js 24.x

## Launch

1. Cloner le repo et aller au dossier
```bash
git clone https://github.com/z3brick/Ganttlet.
cd <Ganttlet>
```

2. Configurer le projet
- Windows : 
```bash
npm run build-win
```
- MACOS or Unix : 
```bash
npm run build
```

3. Lancer l'application
- En mode développement :
```bash
npm run dev
```
- En mode release :
```bash
npm start
```
4. L'application est lancée : 
URL de l'application : http://localhost:8080

## Subject correspondence

Pour chaque exigence (D1 à D4, F1 à F14, N1 à N4), la page, l'URL ou le fichier où on peut la vérifier.

TODO D1-D4

- D1 : Au moins 3 entités métier.
- D2 : Au moins 2 relations un-à-plusieurs (1-N). Exemple : un livre a un auteur, un auteur a plusieurs livres.
- D3 : Au moins 1 relation plusieurs-à-plusieurs (N-N). Exemple : un livre a plusieurs tags, un tag concerne plusieurs livres.
- D4 : Un seed de la base de données, exécuté avant que l'application soit accessible : dès la première page affichée, l'application contient des données et est utilisable immédiatement. Le seed peut tourner au démarrage, avant que le serveur accepte la première requête, ou être une commande de la section Lancement exécutée avant le démarrage. Au moins 5 éléments par entité, toutes les relations (1-N et N-N) utilisées, et des éléments mis en avant. Relancer l'application ne crée pas de doublons.

1. Entite A : _Project_
2. Entite B : _Task_

- F1  : A : création d'un projet.
- F2  : A : liste de tous les projets, sur une page dédiée.
- F3  : A : page de détail : nom du projet, date de début et de fin, résumé, liste des tâches (affichage diagramme Gantt), état.
- F4  : A : modification dates, nom, résumé, tâches (ajout, suppression, modification), état
- F5  : A : suppression du projet
- F6  : B : création d'une tâche.
- F7  : B : liste de toutes les tâches d'un projet sur la page du diagramme de Gantt. (TODO voir si ça colle avec le sujet (lister TOUTES TACHES globales))
- F8  : B : page de détail : WBS (Work breakdown structure), nom de la tâche, date de début et de fin, résumé, liste des tâches enfant, état.
- F9  : B : modification nom de la tâche, date de début et de fin, résumé, liste des tâches enfant (ajout, suppression, modification), état.
- F10 : B : suppression de la tâche. (TODO : doit modifier le WBS de chaque tâche soeurs, et supprimer les enfants)

TODO N1-N4

- N1 : Une navigation principale, présente sur toutes les pages.
- N2 : Tous les éléments sont cliquables : chaque fois qu'un élément est affiché dans une liste ou dans le détail d'un autre élément, il mène à sa page de détail.
- N3 : Toutes les listes sont triées par ordre alphabétique, ou selon un autre ordre explicite et cohérent (indiqué dans le README).
- N4 : Aucune page ni aucune action (création, modification, suppression) ne provoque d'erreur serveur ou de page blanche lors d'une utilisation normale.