const db = require("./");

const {
  stateTable,
  labelTable,
  periodTable,
  projectTable,
  taskTable,
  labelizeTable,
} = require("./schema");

// Date relative to init date
const day = (offset) => new Date(Date.now() + offset * 24 * 60 * 60 * 1000);

async function main() {
  // vider la db
  await db.delete(labelizeTable);
  await db.delete(taskTable).where(`${taskTable.parent} is not null`);
  await db.delete(taskTable);                               
  await db.delete(projectTable);
  await db.delete(periodTable);
  await db.delete(labelTable);
  await db.delete(stateTable);

  // 1. States
  const states = await db
    .insert(stateTable)
    .values([{ name: "planned" }, { name: "active" }, { name: "done" }])
    .returning();
  const [planned, active, done] = states;

  // 2. Labels
  const labels = await db
    .insert(labelTable)
    .values([
      { name: "Urgent", color: "#e53935" },
      { name: "Backend", color: "#1e88e5" },
      { name: "Frontend", color: "#43a047" },
      { name: "Documentation", color: "#fdd835" },
      { name: "Réunion", color: "#8e24aa" },
    ])
    .returning();

  // 3. Periods
  const periods = await db
    .insert(periodTable)
    .values([
      // Projets (indices 0 à 4)
      { start: day(-30), end: day(60) },
      { start: day(-15), end: day(120) },
      { start: day(10), end: day(90) },
      { start: day(-5), end: day(30) },
      { start: day(-90), end: day(-10) },
      // Tâches racines (indices 5 à 9)
      { start: day(-30), end: day(-20) },
      { start: day(-15), end: day(10) },
      { start: day(10), end: day(25) },
      { start: day(-5), end: day(15) },
      { start: day(-90), end: day(-60) },
      // Sous-tâches (indices 10 à 14)
      { start: day(-30), end: day(-25) },
      { start: day(-15), end: day(-5) },
      { start: day(10), end: day(15) },
      { start: day(-5), end: day(5) },
      { start: day(-80), end: day(-70) },
    ])
    .returning();

  // 4. Projects
  const projects = await db
    .insert(projectTable)
    .values([
      { name: "Site vitrine", resume: "Refonte du site", state_id: active.id, isFav: true, period_id: periods[0].id },
      { name: "Application mobile", resume: "MVP iOS/Android", state_id: active.id, isFav: false, period_id: periods[1].id },
      { name: "API interne", resume: "Migration de l'API", state_id: planned.id, isFav: false, period_id: periods[2].id },
      { name: "Documentation", resume: "Mise à jour des guides", state_id: active.id, isFav: true, period_id: periods[3].id },
      { name: "Audit sécurité", resume: "Audit annuel", state_id: done.id, isFav: false, period_id: periods[4].id },
    ])
    .returning();

  // 5. Tasks : firstly : roots
  const rootTasks = await db
    .insert(taskTable)
    .values([
      { WBS: "1", name: "Maquettes", resume: "Créer les maquettes", project_id: projects[0].id, state_id: done.id, period_id: periods[5].id, parent: null },
      { WBS: "2", name: "Authentification", resume: "Système de connexion", project_id: projects[1].id, state_id: active.id, period_id: periods[6].id, parent: null },
      { WBS: "3", name: "Endpoints REST", resume: "Définir les routes", project_id: projects[2].id, state_id: planned.id, period_id: periods[7].id, parent: null },
      { WBS: "4", name: "Guide utilisateur", resume: "Rédiger le guide", project_id: projects[3].id, state_id: active.id, period_id: periods[8].id, parent: null },
      { WBS: "5", name: "Tests d'intrusion", resume: "Pentest complet", project_id: projects[4].id, state_id: done.id, period_id: periods[9].id, parent: null },
    ])
    .returning();

  // Puis les sous-tâches (parent = id d'une tâche racine)
  const childTasks = await db
    .insert(taskTable)
    .values([
      { WBS: "1.1", name: "Maquette accueil", resume: null, project_id: projects[0].id, state_id: done.id, period_id: periods[10].id, parent: rootTasks[0].id },
      { WBS: "2.1", name: "Écran de login", resume: null, project_id: projects[1].id, state_id: active.id, period_id: periods[11].id, parent: rootTasks[1].id },
      { WBS: "3.1", name: "Route /users", resume: null, project_id: projects[2].id, state_id: planned.id, period_id: periods[12].id, parent: rootTasks[2].id },
      { WBS: "4.1", name: "Chapitre installation", resume: null, project_id: projects[3].id, state_id: active.id, period_id: periods[13].id, parent: rootTasks[3].id },
      { WBS: "5.1", name: "Scan des ports", resume: null, project_id: projects[4].id, state_id: done.id, period_id: periods[14].id, parent: rootTasks[4].id },
    ])
    .returning();

  const tasks = [...rootTasks, ...childTasks];

  // 6. Labelize : 2 labels distincts par tâche (pas de doublons de couples)
  await db.insert(labelizeTable).values(
    tasks.flatMap((t, i) => [
      { task_id: t.id, label_id: labels[i % labels.length].id },
      { task_id: t.id, label_id: labels[(i + 1) % labels.length].id },
    ])
  );

  console.log(
    "Seed terminé : 3 états, 5 labels, 15 périodes, 5 projets, 10 tâches, 20 liaisons tâche-label."
  );
}

main().catch((err) => {
  console.error("Erreur pendant le seed :", err);
  process.exitCode = 1;
});