// ZOROCARE BMI DASHBOARD

let bmiChart = null;
let currentResult = null;

// LOAD SAVED HISTORY

let history = [];

try {
    history = JSON.parse(localStorage.getItem("zoroBMIHistory")) || [];
    if (!Array.isArray(history)) history = [];
} catch {
    history = [];
}

// BMI CALCULATION

document.getElementById("bmiForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const age = Number(document.getElementById("age").value);
    const gender = document.getElementById("gender").value;
    const height = Number(document.getElementById("height").value);
    const weight = Number(document.getElementById("weight").value);

    if (
        !Number.isFinite(age) || age < 2 || age > 120 ||
        !Number.isFinite(height) || height < 50 || height > 250 ||
        !Number.isFinite(weight) || weight < 10 || weight > 500 ||
        !gender
    ) {
        alert("Please enter valid details.");
        return;
    }

    // Adult BMI calculation
    const heightM = height / 100;
    const bmi = weight / (heightM * heightM);

    let category = "";
    let advice = "";
    let status = "";

    if (bmi < 18.5) {
        category = "Underweight";
        status = "Below range";
        advice = "Consider discussing your nutrition and weight with a healthcare professional.";
    } else if (bmi < 25) {
        category = "Normal";
        status = "Normal range";
        advice = "Your BMI is within the adult reference range. Maintain balanced habits.";
    } else if (bmi < 30) {
        category = "Overweight";
        status = "Above range";
        advice = "Consider balanced nutrition and regular physical activity.";
    } else {
        category = "Obese";
        status = "Above range";
        advice = "Consider speaking with a healthcare professional for a broader assessment.";
    }

    // Healthy adult BMI reference weight range
    const minWeight = 18.5 * heightM * heightM;
    const maxWeight = 24.9 * heightM * heightM;

    let difference = "";

    if (weight < minWeight) {
        difference = (minWeight - weight).toFixed(1) + " kg below";
    } else if (weight > maxWeight) {
        difference = (weight - maxWeight).toFixed(1) + " kg above";
    } else {
        difference = "Within range";
    }

    currentResult = {
        age,
        gender,
        height,
        weight,
        bmi: Number(bmi.toFixed(1)),
        category,
        date: new Date().toLocaleString()
    };

    // UPDATE DASHBOARD

    document.getElementById("bmiValue").textContent = bmi.toFixed(1);
    document.getElementById("category").textContent = category;
    document.getElementById("status").textContent = status;
    document.getElementById("resultNumber").textContent = bmi.toFixed(1);
    document.getElementById("resultCategory").textContent = category;
    document.getElementById("advice").textContent = advice;

    document.getElementById("healthyRange").textContent =
        minWeight.toFixed(1) + " - " + maxWeight.toFixed(1);

    document.getElementById("weightDifference").textContent = difference;

    // SAVE HISTORY

    history.push(currentResult);

    if (history.length > 20) {
        history.shift();
    }

    localStorage.setItem("zoroBMIHistory", JSON.stringify(history));

    updateChart();
    updateHistory();
    updateRecommendations(category, bmi);

    alert("Your BMI analysis is completed!");
});

// BMI HISTORY CHART

function updateChart() {
    const canvas = document.getElementById("bmiChart");

    const labels = history.map((item, index) => "Record " + (index + 1));
    const values = history.map(item => item.bmi);

    if (bmiChart) {
        bmiChart.destroy();
    }

    bmiChart = new Chart(canvas, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "BMI History",
                data: values,
                borderColor: "#7138C8",
                backgroundColor: "rgba(113,56,200,0.12)",
                borderWidth: 3,
                fill: true,
                tension: 0.35,
                pointBackgroundColor: "#FF963C",
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true
                }
            },
            scales: {
                y: {
                    beginAtZero: false
                }
            }
        }
    });
}

// HISTORY LIST

function updateHistory() {
    const list = document.getElementById("historyList");

    if (history.length === 0) {
        list.textContent = "No previous records available.";
        return;
    }

    list.replaceChildren();

    history.slice().reverse().forEach(item => {
        const row = document.createElement("div");
        row.className = "history-item";

        const date = document.createElement("span");
        date.textContent = item.date;

        const bmi = document.createElement("strong");
        bmi.textContent = "BMI: " + item.bmi;

        const category = document.createElement("span");
        category.textContent = item.category;

        row.append(date, bmi, category);
        list.appendChild(row);
    });
}

// SMART RECOMMENDATIONS

function updateRecommendations(category, bmi) {
    const container = document.getElementById("smartRecommendations");

    const suggestions = {
        Underweight: [
            ["Balanced Nutrition", "Include a variety of nutrient-rich foods in your meals."],
            ["Professional Guidance", "Discuss unexplained low weight with a healthcare professional."],
            ["Strength Activity", "Ask about suitable strengthening exercises."]
        ],
        Normal: [
            ["Maintain Nutrition", "Continue eating a balanced and varied diet."],
            ["Stay Active", "Include regular physical activity in your routine."],
            ["Regular Checkups", "Continue routine preventive healthcare."]
        ],
        Overweight: [
            ["Mindful Eating", "Focus on balanced portions and nutritious foods."],
            ["Daily Movement", "Build up regular physical activity gradually."],
            ["Health Assessment", "Consider discussing your overall health with a professional."]
        ],
        Obese: [
            ["Professional Support", "A healthcare professional can assess your overall health and needs."],
            ["Balanced Lifestyle", "Focus on sustainable food and activity habits."],
            ["Personalized Plan", "Seek guidance tailored to your circumstances."]
        ]
    };

    container.replaceChildren();

    suggestions[category].forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "recommendation-item";

        const title = document.createElement("h3");
        title.textContent = "0" + (index + 1) + "  " + item[0];

        const description = document.createElement("p");
        description.textContent = item[1];

        card.append(title, description);
        container.appendChild(card);
    });
}

// LIFESTYLE ANALYZER

document.getElementById("analyzeLifestyle").addEventListener("click", function() {
    const water = Number(document.getElementById("water").value);
    const sleep = Number(document.getElementById("sleep").value);
    const exercise = Number(document.getElementById("exercise").value);

    const fields = ["water", "sleep", "exercise"];

    for (const id of fields) {
        const value = document.getElementById(id).value;

        if (value === "") {
            alert("Please enter all lifestyle details.");
            return;
        }
    }

    if (
        !Number.isFinite(water) || water < 0 || water > 15 ||
        !Number.isFinite(sleep) || sleep < 0 || sleep > 24 ||
        !Number.isFinite(exercise) || exercise < 0 || exercise > 1440
    ) {
        alert("Please enter valid lifestyle values.");
        return;
    }

    // Demo wellness score, not a clinical score
    let score = 0;

    score += Math.min(water / 2, 1) * 30;
    score += Math.min(sleep / 8, 1) * 35;
    score += Math.min(exercise / 30, 1) * 35;

    score = Math.round(score);

    document.getElementById("lifestyleScore").textContent =
        score + "/100";

    let message = "";

    if (score >= 80) {
        message = "Great! Your entered habits meet these simple wellness targets.";
    } else if (score >= 50) {
        message = "Good start! Look for small, sustainable improvements.";
    } else {
        message = "Consider reviewing your sleep, hydration and activity routine.";
    }

    document.getElementById("lifestyleAdvice").textContent =
        message + " This score is an educational estimate, not a medical assessment.";
});

// DOWNLOAD HEALTH REPORT

function downloadReport() {
    if (!currentResult) {
        alert("Please calculate your BMI first.");
        return;
    }

    const lifestyle = document.getElementById("lifestyleScore").textContent;

    const report = `
ZOROCARE HEALTH REPORT
==============================

Date: ${currentResult.date}

PERSONAL DETAILS
Age: ${currentResult.age}
Gender: ${currentResult.gender}
Height: ${currentResult.height} cm
Weight: ${currentResult.weight} kg

BMI ANALYSIS
BMI Score: ${currentResult.bmi}
Category: ${currentResult.category}

LIFESTYLE ANALYSIS
Lifestyle Score: ${lifestyle}

IMPORTANT:
BMI is a screening measure, not a diagnosis.
Adult BMI categories are not suitable for children,
pregnant people or every individual.
Consult a qualified healthcare professional
for personalized advice.

==============================
ZOROCARE - YOUR HEALTH, OUR PRIORITY
`;

    const blob = new Blob([report], {
        type: "text/plain"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "ZoroCare_Health_Report.txt";

    link.click();

    URL.revokeObjectURL(url);
}

document.getElementById("downloadReport")
    .addEventListener("click", downloadReport);

// CLEAR HISTORY

document.getElementById("clearHistory").addEventListener("click", function() {
    if (confirm("Are you sure you want to clear all BMI history?")) {
        history = [];

        localStorage.removeItem("zoroBMIHistory");

        if (bmiChart) {
            bmiChart.destroy();
            bmiChart = null;
        }

        updateHistory();

        const canvas = document.getElementById("bmiChart");
        bmiChart = new Chart(canvas, {
            type: "line",
            data: {
                labels: [],
                datasets: [{
                    label: "BMI History",
                    data: [],
                    borderColor: "#7138C8"
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
});

// DEMO ZOROCARE ASSISTANT

function sendMessage() {
    const input = document.getElementById("chatInput");
    const chatBox = document.getElementById("chatBox");

    const message = input.value.trim().toLowerCase();

    if (!message) return;

    const user = document.createElement("p");
    user.className = "user-message";
    user.textContent = input.value;

    chatBox.appendChild(user);

    let reply = "I can help with BMI, healthy eating, exercise, sleep and hydration. Ask me about one of these topics.";

    if (message.includes("bmi")) {
        reply = currentResult
            ? "Your latest BMI is " + currentResult.bmi + ". Your category is " + currentResult.category + ". BMI alone cannot determine your overall health."
            : "BMI is calculated by dividing weight in kilograms by height in metres squared. Enter your details in the BMI calculator.";
    } else if (message.includes("water") || message.includes("hydration")) {
        reply = "Hydration needs vary with activity, climate and individual health. Drink regularly throughout the day.";
    } else if (message.includes("sleep")) {
        reply = "Most adults generally need around 7 to 9 hours of sleep. Sleep needs vary by age.";
    } else if (message.includes("exercise") || message.includes("workout")) {
        reply = "For most adults, public health guidance recommends at least 150 minutes of moderate activity per week, adjusted to your ability.";
    } else if (message.includes("food") || message.includes("diet")) {
        reply = "Aim for a varied diet with vegetables, fruits, whole grains and suitable protein sources.";
    } else if (message.includes("hello") || message.includes("hi")) {
        reply = "Hello! Welcome to ZoroCare. How can I help you understand your wellness today?";
    }

    const bot = document.createElement("p");
    bot.className = "bot-message";
    bot.textContent = reply;

    chatBox.appendChild(bot);

    input.value = "";
    chatBox.scrollTop = chatBox.scrollHeight;
}

// INITIALIZE DASHBOARD

updateHistory();

if (history.length > 0) {
    updateChart();

    const latest = history[history.length - 1];
    updateRecommendations(latest.category, latest.bmi);
}