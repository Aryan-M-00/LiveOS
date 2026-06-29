const db = require("./database");

// ----------------------------
// Save a completed session
// ----------------------------

function saveSession(session) {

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

        (err) => {

            if (err) {

                console.error(err.message);

            }

        }

    );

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

module.exports = {

    saveSession,

    getSessions,

    clearSessions

};