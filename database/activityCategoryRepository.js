const db = require("./database");

function findCategory(identifier, title) {
    return new Promise((resolve, reject) => {

        const query = `
            SELECT category
            FROM activity_categories
            WHERE identifier = ?
            AND title = ?
            LIMIT 1
        `;

        db.get(query, [identifier, title], (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row ? row.category : null);
            }
        });

    });
}
function saveCategory(identifier, title, category) {
    return new Promise((resolve, reject) => {

        const query = `
            INSERT OR IGNORE INTO activity_categories
            (identifier, title, category)
            VALUES (?, ?, ?)
        `;

        db.run(query, [identifier, title, category], function (err) {

            if (err) {
                reject(err);
            } else {
                resolve();
            }

        });

    });
}
function updateLastUsed(identifier, title) {
    return new Promise((resolve, reject) => {

        const query = `
            UPDATE activity_categories
            SET lastUsed = CURRENT_TIMESTAMP
            WHERE identifier = ?
            AND title = ?
        `;

        db.run(query, [identifier, title], function (err) {

            if (err) {
                reject(err);
            } else {
                resolve();
            }

        });

    });
}
module.exports = {
    findCategory,
    saveCategory,
    updateLastUsed
};