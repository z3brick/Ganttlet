## Presentation

Cette application vous permet d'organiser plusieurs projets. Elle intègre un diagramme de Gantt pour les projets favoris.

Pour chaque projet, vous pouvez créer une hiérarchie de tâches et définir une durée pour les projets et les tâches.

Bien sûr, vous pouvez également ajouter des étiquettes à vos tâches afin d'organiser votre travail.

Attribuez un statut à votre projet ou à votre tâche. Cela vous permet de suivre l'avancement de la tâche ou du projet.

## Stack
- JavaScript
- Handlebars
- Express
- Drizzle ORM
- SQLite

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

- D1 : /db/schema.js OU /docs/MCD.png
- D2 : /db/schema.js OU /docs/MCD.png : TaskHasState
- D3 : /db/schema.js OU /docs/MCD.png : relation Labelize
- D4 : /db/insertSeed.js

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
