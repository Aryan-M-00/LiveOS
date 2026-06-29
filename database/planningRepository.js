const db = require("./database");

function run(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve({ id: this.lastID, changes: this.changes });
        });
    });
}

function all(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

function get(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

function mapTask(row) {
    if (!row) return null;
    return {
        ...row,
        canBeSplit: Boolean(row.canBeSplit),
    };
}

function mapStep(row) {
    if (!row) return null;
    return {
        ...row,
        completed: Boolean(row.completed),
    };
}

// ----------------------------
// Tasks
// ----------------------------

async function getTasks() {
    const rows = await all(
        `SELECT * FROM tasks ORDER BY createdAt DESC`
    );
    return rows.map(mapTask);
}

async function createTask(task) {
    const result = await run(
        `
        INSERT INTO tasks (
            title, deadline, expectedOutcome, estimatedHours,
            priority, difficulty, canBeSplit, preferredWorkSession, context
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
            task.title,
            task.deadline || null,
            task.expectedOutcome || null,
            task.estimatedHours ?? null,
            task.priority || null,
            task.difficulty || null,
            task.canBeSplit ? 1 : 0,
            task.preferredWorkSession ?? null,
            task.context || null,
        ]
    );
    return getTask(result.id);
}

async function getTask(id) {
    const row = await get(`SELECT * FROM tasks WHERE id = ?`, [id]);
    return mapTask(row);
}

async function updateTask(id, task) {
    await run(
        `
        UPDATE tasks SET
            title = ?,
            deadline = ?,
            expectedOutcome = ?,
            estimatedHours = ?,
            priority = ?,
            difficulty = ?,
            canBeSplit = ?,
            preferredWorkSession = ?,
            context = ?
        WHERE id = ?
        `,
        [
            task.title,
            task.deadline || null,
            task.expectedOutcome || null,
            task.estimatedHours ?? null,
            task.priority || null,
            task.difficulty || null,
            task.canBeSplit ? 1 : 0,
            task.preferredWorkSession ?? null,
            task.context || null,
            id,
        ]
    );
    return getTask(id);
}

async function deleteTask(id) {
    await run(`DELETE FROM task_steps WHERE taskId = ?`, [id]);
    await run(`DELETE FROM tasks WHERE id = ?`, [id]);
}

// ----------------------------
// Task steps
// ----------------------------

async function getTaskSteps(taskId) {
    const rows = await all(
        `SELECT * FROM task_steps WHERE taskId = ? ORDER BY stepOrder ASC`,
        [taskId]
    );
    return rows.map(mapStep);
}

async function createTaskStep(taskId, title) {
    const maxOrder = await get(
        `SELECT MAX(stepOrder) AS maxOrder FROM task_steps WHERE taskId = ?`,
        [taskId]
    );
    const stepOrder = (maxOrder?.maxOrder ?? -1) + 1;

    const result = await run(
        `
        INSERT INTO task_steps (taskId, title, stepOrder)
        VALUES (?, ?, ?)
        `,
        [taskId, title, stepOrder]
    );

    const row = await get(`SELECT * FROM task_steps WHERE id = ?`, [result.id]);
    return mapStep(row);
}

async function updateTaskStep(id, updates) {
    const existing = await get(`SELECT * FROM task_steps WHERE id = ?`, [id]);
    if (!existing) return null;

    await run(
        `
        UPDATE task_steps SET
            title = ?,
            completed = ?
        WHERE id = ?
        `,
        [
            updates.title ?? existing.title,
            updates.completed !== undefined
                ? updates.completed
                    ? 1
                    : 0
                : existing.completed,
            id,
        ]
    );

    const row = await get(`SELECT * FROM task_steps WHERE id = ?`, [id]);
    return mapStep(row);
}

async function deleteTaskStep(id) {
    await run(`DELETE FROM task_steps WHERE id = ?`, [id]);
}

async function reorderTaskSteps(taskId, orderedIds) {
    for (let i = 0; i < orderedIds.length; i++) {
        await run(
            `UPDATE task_steps SET stepOrder = ? WHERE id = ? AND taskId = ?`,
            [i, orderedIds[i], taskId]
        );
    }
    return getTaskSteps(taskId);
}

// ----------------------------
// Constraints
// ----------------------------

async function getConstraints() {
    return all(`SELECT * FROM constraints ORDER BY createdAt DESC`);
}

async function createConstraint(constraint) {
    const result = await run(
        `
        INSERT INTO constraints (label, startTime, endTime, notes)
        VALUES (?, ?, ?, ?)
        `,
        [
            constraint.label,
            constraint.startTime || null,
            constraint.endTime || null,
            constraint.notes || null,
        ]
    );
    return get(`SELECT * FROM constraints WHERE id = ?`, [result.id]);
}

async function updateConstraint(id, constraint) {
    await run(
        `
        UPDATE constraints SET
            label = ?,
            startTime = ?,
            endTime = ?,
            notes = ?
        WHERE id = ?
        `,
        [
            constraint.label,
            constraint.startTime || null,
            constraint.endTime || null,
            constraint.notes || null,
            id,
        ]
    );
    return get(`SELECT * FROM constraints WHERE id = ?`, [id]);
}

async function deleteConstraint(id) {
    await run(`DELETE FROM constraints WHERE id = ?`, [id]);
}

// ----------------------------
// Energy preferences
// ----------------------------

const DEFAULT_ENERGY = [
    { timeOfDay: "Morning", energyLevel: "High focus" },
    { timeOfDay: "Afternoon", energyLevel: "Medium" },
    { timeOfDay: "Night", energyLevel: "Creative" },
];

async function getEnergyPreferences() {
    const rows = await all(`SELECT * FROM energy_preferences ORDER BY id ASC`);

    if (rows.length === 0) {
        return DEFAULT_ENERGY;
    }

    return rows;
}

async function saveEnergyPreferences(preferences) {
    for (const pref of preferences) {
        await run(
            `
            INSERT INTO energy_preferences (timeOfDay, energyLevel, notes)
            VALUES (?, ?, ?)
            ON CONFLICT(timeOfDay) DO UPDATE SET
                energyLevel = excluded.energyLevel,
                notes = excluded.notes
            `,
            [pref.timeOfDay, pref.energyLevel, pref.notes || null]
        );
    }
    return getEnergyPreferences();
}

module.exports = {
    getTasks,
    createTask,
    getTask,
    updateTask,
    deleteTask,
    getTaskSteps,
    createTaskStep,
    updateTaskStep,
    deleteTaskStep,
    reorderTaskSteps,
    getConstraints,
    createConstraint,
    updateConstraint,
    deleteConstraint,
    getEnergyPreferences,
    saveEnergyPreferences,
};
