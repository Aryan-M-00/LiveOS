const db = require("./database");

class TaskRepository {
    getAllTasks() {
        return new Promise((resolve, reject) => {
            db.all(
                `
                SELECT id, title, expectedOutcome, context
                FROM tasks
                ORDER BY createdAt DESC
                `,
                [],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });
    }

    getTaskById(id) {
        return new Promise((resolve, reject) => {
            db.get(
                `
                SELECT *
                FROM tasks
                WHERE id = ?
                `,
                [id],
                (err, row) => {
                    if (err) reject(err);
                    else resolve(row);
                }
            );
        });
    }
}

module.exports = new TaskRepository();