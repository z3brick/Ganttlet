# Projet Web : Diagramme de Gantt

<a href="https://r1-02-devweb.netlify.app/docs/Projets/18-2-projet-libre">Sujet global</a>
Groupe : GGCSNPSLT (Les Gentils Gens Créateurs de Solutions Numériques Pratiques Sur La Toile)

## Pitch

Application web de gestion de projet sous la forme d'un diagramme de Gantt. Avec la possibilite de gerer differents projet. Pour chaque projet l'utilisateur a la possibilite de creer jusqu'a 3 niveau de sous partie, avec pour chaque point une description et une duree. Avec la possibilite d'y ajouter une Todo liste.

## Membre du groupe :

- Eloi Leclair A1
- Antoine Thery A1
- Nahel Inizan A1

## Stack technique

- SQLite
- nodeJS
- express

## Base de donnee

### Entitee & Relation (MCD)
<img title="MCD" alt="MCD Image" src="./MCD.png">

- Relations 1-N :
_Names_, _Programs_, _Possess_, _Contains in subtasks_ : A task can be the parent of **0 -> 9** tasks, and a task can be the cild of **0 -> n** tasks
- Relation N-N : _Labelize_

### Entitees A et B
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

### Contenu du seed ⚠️ **LES REQUÊTES DE CREATION ET DE REMPLISSAGE NE SONT PAS A JOUR**
- **Création de tables** :
```
CREATE DATABASE IF NOT EXISTS task_manager
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE task_manager;

-- ENTITÉ Project
CREATE TABLE project (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name        VARCHAR(150) NOT NULL,
    resume      TEXT NULL,
    state       VARCHAR(20)  NOT NULL DEFAULT 'PLANNED',
    date_start  DATE NULL,
    date_end    DATE NULL,
    CONSTRAINT pk_project PRIMARY KEY (id),
    CONSTRAINT chk_project_state
        CHECK (state IN ('PLANNED','ACTIVE','COMPLETED','ARCHIVED')),
    CONSTRAINT chk_project_dates
        CHECK (date_end IS NULL OR date_start IS NULL OR date_end >= date_start)
);

-- ENTITÉ Label
CREATE TABLE label (
    id     INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name   VARCHAR(50)  NOT NULL,
    color  CHAR(7)      NOT NULL DEFAULT '#CCCCCC',  -- format #RRGGBB
    CONSTRAINT pk_label PRIMARY KEY (id),
    CONSTRAINT uq_label_name UNIQUE (name)
);

-- ENTITÉ Task
-- + association Possess      (project_id : Task 1,1 -> Project)
-- + association "Contains in subtasks" (parent_id : réflexive, Child 0,1)
CREATE TABLE task (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    wbs         VARCHAR(50)  NOT NULL,
    name        VARCHAR(150) NOT NULL,
    resume      TEXT NULL,
    state       VARCHAR(20)  NOT NULL DEFAULT 'TODO',
    project_id  INT UNSIGNED NOT NULL,
    parent_id   INT UNSIGNED NULL,
    CONSTRAINT pk_task PRIMARY KEY (id),
    CONSTRAINT uq_task_wbs UNIQUE (project_id, wbs),
    -- nécessaire pour la FK composite (sous-tâche dans le même projet que le parent)
    CONSTRAINT uq_task_id_project UNIQUE (id, project_id),
    CONSTRAINT chk_task_state
        CHECK (state IN ('TODO','IN_PROGRESS','DONE','CANCELLED')),
    -- Possess
    CONSTRAINT fk_task_project FOREIGN KEY (project_id)
        REFERENCES project (id) ON DELETE CASCADE ON UPDATE CASCADE,
    -- Contains in subtasks (parent obligatoirement dans le même projet)
    CONSTRAINT fk_task_parent FOREIGN KEY (parent_id, project_id)
        REFERENCES task (id, project_id) ON DELETE CASCADE
);

-- ENTITÉ TaskDate + association Programs (Task 0,n -> TaskDate 1,1)
CREATE TABLE task_date (
    id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
    task_id   INT UNSIGNED NOT NULL,
    start     DATETIME NOT NULL,
    end       DATETIME NOT NULL,
    CONSTRAINT pk_task_date PRIMARY KEY (id),
    CONSTRAINT chk_task_date CHECK (end >= start),
    CONSTRAINT fk_task_date_task FOREIGN KEY (task_id)
        REFERENCES task (id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- ENTITÉ RecurTaskDate + association Reccurs (Task 0,1 -> RecurTaskDate 1,1)
CREATE TABLE recur_task_date (
    id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
    task_id      INT UNSIGNED NOT NULL,
    start        DATETIME NOT NULL,
    end          DATETIME NOT NULL,
    delay_days   INT UNSIGNED NOT NULL,   -- intervalle entre deux occurrences, en jours
    repetitions  INT UNSIGNED NULL,       -- NULL = répétition illimitée
    CONSTRAINT pk_recur_task_date PRIMARY KEY (id),
    CONSTRAINT uq_recur_task UNIQUE (task_id),   -- garantit le 0,1 côté Task
    CONSTRAINT chk_recur_dates CHECK (end >= start),
    CONSTRAINT fk_recur_task FOREIGN KEY (task_id)
        REFERENCES task (id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Association Labelize (Task 0,n <-> Label 0,n) : table associative
CREATE TABLE task_label (
    task_id   INT UNSIGNED NOT NULL,
    label_id  INT UNSIGNED NOT NULL,
    CONSTRAINT pk_task_label PRIMARY KEY (task_id, label_id),
    CONSTRAINT fk_tl_task FOREIGN KEY (task_id)
        REFERENCES task (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_tl_label FOREIGN KEY (label_id)
        REFERENCES label (id) ON DELETE CASCADE ON UPDATE CASCADE
);
```
- **Remplissage des tables** :

```
USE task_manager;

-- PROJECT (5)
INSERT INTO project (id, name, resume, state, date_start, date_end) VALUES
(1, 'Refonte du site web',    'Refonte complète du site vitrine',          'ACTIVE',    '2026-09-01', '2026-12-31'),
(2, 'Application mobile',     'Application iOS/Android pour les clients',  'PLANNED',   '2027-01-10', '2027-06-30'),
(3, 'Migration cloud',        'Migration de l''infrastructure on-premise', 'ACTIVE',    '2026-10-01', '2027-03-31'),
(4, 'Campagne marketing Q1',  'Campagne de communication du T1 2027',      'PLANNED',   '2027-01-01', '2027-03-31'),
(5, 'Audit de sécurité',      'Audit annuel de sécurité du SI',            'COMPLETED', '2026-03-01', '2026-05-31');

-- LABEL (5)
INSERT INTO label (id, name, color) VALUES
(1, 'Urgent',        '#E74C3C'),
(2, 'Backend',       '#3498DB'),
(3, 'Frontend',      '#2ECC71'),
(4, 'Design',        '#9B59B6'),
(5, 'Documentation', '#F1C40F');

-- TASK (12) : les parents sont insérés avant leurs enfants
INSERT INTO task (id, wbs, name, resume, state, project_id, parent_id) VALUES
(1,  '1',   'Cadrage du projet',               'Phase de cadrage initiale',            'DONE',        1, NULL),
(2,  '1.1', 'Recueil des besoins',             'Ateliers avec les parties prenantes',  'DONE',        1, 1),
(3,  '1.2', 'Rédaction du cahier des charges', 'Spécifications fonctionnelles',        'IN_PROGRESS', 1, 1),
(4,  '2',   'Conception graphique',            'Charte et maquettes',                  'TODO',        1, NULL),
(5,  '2.1', 'Maquettes',                       'Maquettes desktop et mobile',          'TODO',        1, 4),
(6,  '1',   'Choix de la technologie',         'Étude des technologies disponibles',   'TODO',        2, NULL),
(7,  '1.1', 'Comparatif des frameworks',       'Flutter vs React Native vs natif',     'TODO',        2, 6),
(8,  '1',   'Inventaire de l''infrastructure', 'Recensement des serveurs et services', 'IN_PROGRESS', 3, NULL),
(9,  '1',   'Plan éditorial',                  'Calendrier des publications',          'TODO',        4, NULL),
(10, '1',   'Tests d''intrusion',              'Pentest interne et externe',           'DONE',        5, NULL),
(11, '1.1', 'Rapport de vulnérabilités',       'Synthèse des failles détectées',       'DONE',        5, 10),
(12, '1.1', 'Cartographie des serveurs',       'Schéma réseau à jour',                 'TODO',        3, 8);

-- TASK_DATE (7)
INSERT INTO task_date (id, task_id, start, end) VALUES
(1, 1,  '2026-09-01 09:00:00', '2026-09-01 12:00:00'),
(2, 2,  '2026-09-02 09:00:00', '2026-09-04 17:00:00'),
(3, 3,  '2026-09-08 09:00:00', '2026-09-10 17:00:00'),
(4, 3,  '2026-09-15 09:00:00', '2026-09-15 17:00:00'),
(5, 5,  '2026-10-05 09:00:00', '2026-10-16 17:00:00'),
(6, 8,  '2026-10-12 09:00:00', '2026-10-23 17:00:00'),
(7, 10, '2026-03-10 09:00:00', '2026-03-20 17:00:00');

-- RECUR_TASK_DATE (5) : une seule récurrence par tâche
INSERT INTO recur_task_date (id, task_id, start, end, delay_days, repetitions) VALUES
(1, 3,  '2026-09-08 14:00:00', '2026-09-08 15:00:00',  7,  8),
(2, 4,  '2026-10-01 10:00:00', '2026-10-01 11:00:00', 14,  6),
(3, 8,  '2026-10-05 09:00:00', '2026-10-05 09:30:00',  1, 20),
(4, 9,  '2027-01-05 11:00:00', '2027-01-05 12:00:00',  7, 12),
(5, 10, '2026-03-02 15:00:00', '2026-03-02 16:00:00',  7, NULL);

-- TASK_LABEL (12)
INSERT INTO task_label (task_id, label_id) VALUES
(1, 5), (2, 5), (3, 5),
(4, 4), (5, 4), (5, 3),
(7, 2), (8, 2), (12, 2),
(10, 1), (11, 1), (11, 5);
```


## Mise en avant

Mise en avant de 1 ou plusieurs projet favoris dans la page d'acceuil.
