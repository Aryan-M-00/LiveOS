const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "liveos.db");

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Database Error:", err.message);
    } else {
        console.log("Connected to LiveOS Database");
    }
});

module.exports = db;

db.serialize(() => {

    db.run(`
        CREATE TABLE IF NOT EXISTS sessions (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            app TEXT,

            title TEXT,

            category TEXT,

            startTime TEXT,

            endTime TEXT,

            duration INTEGER

        )
    `);
db.run(`
    ALTER TABLE sessions
    ADD COLUMN task_id INTEGER
`, (err) => {
    if (
        err &&
        !err.message.includes("duplicate column name")
    ) {
        console.error("task_id migration failed:", err.message);
    }
});
    db.run(`
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            deadline TEXT,
            expectedOutcome TEXT,
            estimatedHours REAL,
            priority TEXT,
            difficulty TEXT,
            canBeSplit INTEGER DEFAULT 1,
            preferredWorkSession INTEGER,
            context TEXT,
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS task_steps (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            taskId INTEGER NOT NULL,
            title TEXT NOT NULL,
            stepOrder INTEGER NOT NULL,
            completed INTEGER DEFAULT 0,
            FOREIGN KEY (taskId) REFERENCES tasks(id) ON DELETE CASCADE
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS constraints (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            label TEXT NOT NULL,
            startTime TEXT,
            endTime TEXT,
            notes TEXT,
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS energy_preferences (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timeOfDay TEXT NOT NULL UNIQUE,
            energyLevel TEXT NOT NULL,
            notes TEXT
        )
    `);
    db.run(`
    CREATE TABLE IF NOT EXISTS activity_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,

        identifier TEXT NOT NULL,
        title TEXT NOT NULL,
        category TEXT NOT NULL,

        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        lastUsed TEXT DEFAULT CURRENT_TIMESTAMP,

        UNIQUE(identifier, title)
    )
`);
db.run(`
    CREATE INDEX IF NOT EXISTS idx_activity_identifier
    ON activity_categories(identifier)
`);

});