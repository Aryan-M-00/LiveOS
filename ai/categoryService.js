const {
    findCategory,
    saveCategory,
    updateLastUsed
} = require("../database/activityCategoryRepository");

const {
    classifyActivity
} = require("./categorizer");

async function getCategory(identifier, title) {
const category = await findCategory(identifier, title);

if (category) {
    await updateLastUsed(identifier, title);
    return category;
}
const aiCategory = await classifyActivity(identifier, title);

await saveCategory(
    identifier,
    title,
    aiCategory
);

return aiCategory;
}
module.exports = {
    getCategory
};