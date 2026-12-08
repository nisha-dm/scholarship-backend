
const db = require("./firebase");

async function testConnection() {
    try {
        const snapshot = await db.collection("scholarships").limit(2).get();

        console.log("Firebase connected successfully!");
        console.log("Scholarship documents found:", snapshot.size);

        snapshot.forEach((doc) => {
            console.log(doc.id, doc.data());
        });

    } catch (error) {
        console.log("Firebase connection failed:", error.message);
    }
}

testConnection();
