const db = require("./");

const {
  state,
  label,
  project,
  task,
  taskPeriod,
  recurTaskPeriod,
  taskLabel,
} = require("./schema");

// Date relative à aujourd'hui (en jours)
const day = (offset) => new Date(Date.now() + offset * 24 * 60 * 60 * 1000);

async function main() {
  // 1. State
  const states = await db
    .insert(state)
    .values([
      { name: "À faire" },
      { name: "En cours" },
      { name: "En attente" },
      { name: "Terminée" },
      { name: "Annulée" },
    ])
    .returning();

  // 2. Label
  const labels = await db
    .insert(label)
    .values([
      { name: "Urgent", color: "#e53935" },
      { name: "Backend", color: "#1e88e5" },
      { name: "Frontend", color: "#43a047" },
      { name: "Documentation", color: "#fdd835" },
      { name: "Réunion", color: "#8e24aa" },
    ])
    .returning();

  // 3. Project
  const projects = await db
    .insert(project)
    .values([
      { name: "Site vitrine", resume: "Refonte du site", state: "En cours", dateStart: day(-30), dateEnd: day(60), isFav: true },
      { name: "Application mobile", resume: "MVP iOS/Android", state: "En cours", dateStart: day(-15), dateEnd: day(120), isFav: false },
      { name: "API interne", resume: "Migration de l'API", state: "Planifié", dateStart: day(10), dateEnd: day(90), isFav: false },
      { name: "Documentation", resume: "Mise à jour des guides", state: "En cours", dateStart: day(-5), dateEnd: day(30), isFav: true },
      { name: "Audit sécurité", resume: "Audit annuel", state: "Terminé", dateStart: day(-90), dateEnd: day(-10), isFav: false },
    ])
    .returning();

  // 4. Task : d'abord les tâches racines (parentId = null)
  const rootTasks = await db
    .insert(task)
    .values([
      { wbs: "1", name: "Maquettes", resume: "Créer les maquettes", projectId: projects[0].id, stateId: states[3].id, parentId: null },
      { wbs: "2", name: "Authentification", resume: "Système de connexion", projectId: projects[1].id, stateId: states[1].id, parentId: null },
      { wbs: "3", name: "Endpoints REST", resume: "Définir les routes", projectId: projects[2].id, stateId: states[0].id, parentId: null },
      { wbs: "4", name: "Guide utilisateur", resume: "Rédiger le guide", projectId: projects[3].id, stateId: states[1].id, parentId: null },
      { wbs: "5", name: "Tests d'intrusion", resume: "Pentest complet", projectId: projects[4].id, stateId: states[3].id, parentId: null },
    ])
    .returning();

  // Puis les sous-tâches (parentId = id d'une tâche racine)
  const childTasks = await db
    .insert(task)
    .values([
      { wbs: "1.1", name: "Maquette accueil", resume: null, projectId: projects[0].id, stateId: states[3].id, parentId: rootTasks[0].id },
      { wbs: "2.1", name: "Écran de login", resume: null, projectId: projects[1].id, stateId: states[1].id, parentId: rootTasks[1].id },
      { wbs: "3.1", name: "Route /users", resume: null, projectId: projects[2].id, stateId: states[0].id, parentId: rootTasks[2].id },
      { wbs: "4.1", name: "Chapitre installation", resume: null, projectId: projects[3].id, stateId: states[2].id, parentId: rootTasks[3].id },
      { wbs: "5.1", name: "Scan des ports", resume: null, projectId: projects[4].id, stateId: states[3].id, parentId: rootTasks[4].id },
    ])
    .returning();

  const tasks = [...rootTasks, ...childTasks];

  // 5. TaskPeriod (plusieurs périodes par tâche possibles)
  await db.insert(taskPeriod).values(
    tasks.map((t, i) => ({
      taskId: t.id,
      start: day(i * 2),
      end: day(i * 2 + 3),
    }))
  );

  // 6. RecurTaskPeriod (au plus une par tâche : taskId unique)
  await db.insert(recurTaskPeriod).values(
    tasks.slice(0, 5).map((t, i) => ({
      taskId: t.id,
      start: day(i),
      end: day(i + 60),
      delay: 7 * (i + 1),
      repetitions: 4 + i,
    }))
  );

  // 7. TaskLabel (table de jointure Labelize)
  await db.insert(taskLabel).values(
    tasks.slice(0, 5).flatMap((t, i) => [
      { taskId: t.id, labelId: labels[i].id },
      { taskId: t.id, labelId: labels[(i + 1) % labels.length].id },
    ])
  );

  console.log("Seed terminé : 5 states, 5 labels, 5 projets, 10 tâches, 10 périodes, 5 récurrences, 10 liaisons tâche-label.");
}

main()
  .catch((err) => {
    console.error("Erreur pendant le seed :", err);
    process.exitCode = 1;
  })
