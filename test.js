const { getCategory } = require("./ai/categoryService");

async function test() {
    try {
        const category = await getCategory(
            "youtube.com",
            "Quantum Computing Lecture XYZ 987654321"
        );

        console.log("Category:", category);
    } catch (err) {
        console.error(err);
    }
}

test();