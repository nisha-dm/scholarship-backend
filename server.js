
const express = require("express");
const cors = require("cors");
const db = require("./firebase");

const app = express();

app.use(cors());
app.use(express.json());

// Check scholarship eligibility
function checkEligibility(student, scholarship) {
    const matches = (studentValue, scholarshipValue) => {
        return (
            scholarshipValue.trim().toLowerCase() === "all" ||
            studentValue.trim().toLowerCase() ===
            scholarshipValue.trim().toLowerCase()
        );
    };

    return (
        student.annualIncome <= scholarship.incomeLimit &&
        matches(student.state, scholarship.state) &&
        matches(student.category, scholarship.category) &&
        matches(student.course, scholarship.course)
    );
}

// Scholarship matching API
app.post("/api/scholarships/match", async (req, res) => {
    try {
        const student = req.body;

        // Validate student details
        if (
            typeof student.annualIncome !== "number" ||
            !Number.isFinite(student.annualIncome) ||
            student.annualIncome < 0 ||
            typeof student.state !== "string" ||
            !student.state.trim() ||
            typeof student.category !== "string" ||
            !student.category.trim() ||
            typeof student.course !== "string" ||
            !student.course.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid student details"
            });
        }

        // Get scholarships from Firestore
        const snapshot = await db.collection("scholarships").get();

        const scholarships = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        // Find eligible scholarships
        const matchedScholarships = scholarships.filter(
            scholarship => {
                return (
                    typeof scholarship.incomeLimit === "number" &&
                    typeof scholarship.state === "string" &&
                    typeof scholarship.category === "string" &&
                    typeof scholarship.course === "string" &&
                    checkEligibility(student, scholarship)
                );
            }
        );

        // Send matching results
        res.json({
            success: true,
            totalMatches: matchedScholarships.length,
            scholarships: matchedScholarships
        });

    } catch (error) {
        console.error("Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch scholarships"
        });
    }
});

// Start server
app.listen(5000, () => {
    console.log("Server running on port 5000");
});
