const db = require("./database");

// ----------------------------
// Save a completed session
// ----------------------------
function saveSession(session) {
    return new Promise((resolve, reject) => {
        db.run(
            `
            INSERT INTO sessions (
                app,
                title,
                category,
                startTime,
                endTime,
                duration
            )
            VALUES (?, ?, ?, ?, ?, ?)
            `,
            [
                session.app,
                session.title,
                session.category,
                session.startTime,
                session.endTime,
                session.duration
            ],
            function (err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({
                        id: this.lastID,
                        changes: this.changes
                    });
                }
            }
        );
    });
}


// ----------------------------
// Get every session
// ----------------------------

function getSessions() {

    return new Promise((resolve, reject) => {

        db.all(

            `
            SELECT *
            FROM sessions
            ORDER BY startTime DESC
            `,

            [],

            (err, rows) => {

                if (err) {

                    reject(err);

                }

                else {

                    resolve(rows);

                }

            }

        );

    });

}

// ----------------------------
// Delete all sessions
// ----------------------------

function clearSessions() {

    db.run(

        `
        DELETE FROM sessions
        `

    );

}

// ----------------------------
// Assign a task to a session
// ----------------------------

// ----------------------------
// Get sessions without a task
// ----------------------------

function getUnassignedSessions() {

    return new Promise((resolve, reject) => {

        db.all(

            `
            SELECT *
            FROM sessions
            WHERE task_id IS NULL
            ORDER BY startTime ASC
            `,

            [],

            (err, rows) => {

                if (err) {

                    reject(err);

                }

                else {

                    resolve(rows);

                }

            }

        );

    });

}
function getUnmatchedSessions() {
    return new Promise((resolve, reject) => {
        db.all(
            `
            SELECT *
            FROM sessions
            WHERE task_id = -1
            ORDER BY startTime ASC
            `,
            [],
            (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            }
        );
    });
}

function assignTask(sessionId, taskId) {

    return new Promise((resolve, reject) => {

        db.run(

            `
            UPDATE sessions
            SET task_id = ?
            WHERE id = ?
            `,

            [taskId, sessionId],

            function (err) {

                if (err) {

                    reject(err);

                }

                else {

                    resolve(this.changes);

                }

            }

        );

    });

}
module.exports = {
    saveSession,
    getSessions,
    getUnassignedSessions,
    getUnmatchedSessions,
    assignTask,
    clearSessions
};