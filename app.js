// -------- LOGIN PAGE LOGIC ----------
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !password) {
      alert("Enter valid login details");
      return;
    }

    localStorage.setItem("loggedInUser", username);
    window.location.href = "dashboard.html";
  });
}



// ================= DASHBOARD LOGIC =================

// --- Sidebar: Show username ---
const welcomeUser = document.getElementById("welcomeUser");
if (welcomeUser) {
  welcomeUser.innerText = `Hi, ${localStorage.getItem("loggedInUser") || "Admin"} 👋`;
}

// --- Logout Button ---
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("loggedInUser");
    window.location.href = "index.html";
  });
}



// --- Forecast Form Logic ---
const scenarioForm = document.getElementById("scenarioForm");
if (scenarioForm) {
  scenarioForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const body = {
      city: document.getElementById("city").value,
      eventName: document.getElementById("eventName").value,
      eventDate: document.getElementById("eventDate").value,
      bedOcc: Number(document.getElementById("bedOccupancy").value),
      aqi: Number(document.getElementById("aqi").value)
    };

    try {
      const response = await fetch("http://localhost:4000/api/forecast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = await response.json();
      displayOutput(data);

    } catch (err) {
      alert("Server Offline ❌ Start backend first!");
      console.error(err);
    }
  });
}



// ================= OUTPUT UPDATE =================

function displayOutput(data) {
  document.getElementById("riskLevel").innerText = data.risk || "-";
  document.getElementById("summaryText").innerText = data.summary || "No summary";

  const list = document.getElementById("actionList");
  list.innerHTML = "";
  (data.actions || []).forEach(step => {
    list.innerHTML += `<li>${step}</li>`;
  });

  updateCharts(); // keep using demo graph for now
}



// ================= CHARTS =================

let patientChart;
let staffChart;

function updateCharts() {
  const patientCtx = document.getElementById("patientChart");
  const staffCtx = document.getElementById("staffChart");

  if (!patientCtx || !staffCtx) return;

  if (patientChart) patientChart.destroy();
  if (staffChart) staffChart.destroy();

  patientChart = new Chart(patientCtx, {
    type: "line",
    data: {
      labels: ["Today", "+1 Day", "+2 Days"],
      datasets: [{
        label: "Predicted Patients",
        data: [120, 165, 140],
        borderColor: "cyan",
        backgroundColor: "rgba(0,255,255,0.3)"
      }]
    }
  });

  staffChart = new Chart(staffCtx, {
    type: "bar",
    data: {
      labels: ["Morning", "Afternoon", "Night"],
      datasets: [{
        label: "Extra Staff Needed",
        data: [4, 7, 3],
        backgroundColor: ["#00eaff", "#0ef", "#3ef"],
      }]
    }
  });
}

window.addEventListener("load", updateCharts);
