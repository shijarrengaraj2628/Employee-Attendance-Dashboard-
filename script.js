// ==========================================

const attendanceForm = document.getElementById("attendanceForm");
const attendanceTableBody = document.getElementById("attendanceTableBody");

const employeeId = document.getElementById("employeeId");
const employeeName = document.getElementById("employeeName");
const department = document.getElementById("department");
const workingDays = document.getElementById("workingDays");
const presentDays = document.getElementById("presentDays");
const leaveDays = document.getElementById("leaveDays");

const totalEmployees = document.getElementById("totalEmployees");
const excellentCount = document.getElementById("excellentCount");
const goodCount = document.getElementById("goodCount");
const averageCount = document.getElementById("averageCount");
const poorCount = document.getElementById("poorCount");

const searchInput = document.getElementById("searchInput");
const liveDate = document.getElementById("liveDate");

let employees = JSON.parse(localStorage.getItem("employees")) || [];
let serialNumber = 1;

// ===========================
// Live Date
// ===========================

const today = new Date();

liveDate.textContent = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

// ===========================
// Form Submit
// ===========================

attendanceForm.addEventListener("submit", function (e) {

    e.preventDefault();

    const id = employeeId.value.trim();
    const name = employeeName.value.trim();
    const dept = department.value;
    const work = Number(workingDays.value);
    const present = Number(presentDays.value);
    const leave = Number(leaveDays.value);

    // Mandatory Validation

    if (
        id === "" ||
        name === "" ||
        dept === "" ||
        workingDays.value === "" ||
        presentDays.value === "" ||
        leaveDays.value === ""
    ) {

        alert("Please fill all mandatory fields.");

        return;
    }

    // Duplicate Employee ID

    const duplicate = employees.some(emp => emp.id === id);

    if (duplicate) {

        alert("Employee ID already exists.");

        return;
    }

    // Validation

    if (present > work) {

        alert("Present Days cannot be greater than Working Days.");

        return;
    }

    if (leave > work) {

        alert("Leave Days cannot be greater than Working Days.");

        return;
    }

    // Attendance Percentage

    const percentage = ((present / work) * 100).toFixed(2);

    // Status

    let status = "";
    let badgeClass = "";

    if (percentage >= 90) {

        status = "Excellent";
        badgeClass = "excellent";

    }

    else if (percentage >= 75) {

        status = "Good";
        badgeClass = "good";

    }

    else if (percentage >= 50) {

        status = "Average";
        badgeClass = "average";

    }

    else {

        status = "Poor";
        badgeClass = "poor";

    }

    // Store Employee

    employees.push({

        id,
        status

    });

    // Create Row

    const row = document.createElement("tr");

    row.innerHTML = `

        <td>${serialNumber}</td>

        <td>${id}</td>

        <td>${name}</td>

        <td>${dept}</td>

        <td>${work}</td>

        <td>${present}</td>

        <td>${leave}</td>

        <td>${percentage}%</td>

        <td>

            <span class="status ${badgeClass}">

                ${status}

            </span>

        </td>

        <td>

            <button class="delete-btn">

                <i class="fa-solid fa-trash"></i>

            </button>

        </td>

    `;

    attendanceTableBody.appendChild(row);

    serialNumber++;

    updateDashboard();

    attendanceForm.reset();

    // Delete

    row.querySelector(".delete-btn").addEventListener("click", function () {

        row.remove();

        employees = employees.filter(emp => emp.id !== id);

        updateDashboard();

    });

});

// ===========================
// Dashboard
// ===========================

function updateDashboard() {

    totalEmployees.textContent = employees.length;

    excellentCount.textContent =
        employees.filter(emp => emp.status === "Excellent").length;

    goodCount.textContent =
        employees.filter(emp => emp.status === "Good").length;

    averageCount.textContent =
        employees.filter(emp => emp.status === "Average").length;

    poorCount.textContent =
        employees.filter(emp => emp.status === "Poor").length;

}

// ===========================
// Search Employee
// ===========================

searchInput.addEventListener("keyup", function () {

    const filter = searchInput.value.toLowerCase();

    const rows = attendanceTableBody.querySelectorAll("tr");

    rows.forEach(row => {

        const text = row.textContent.toLowerCase();

        if (text.includes(filter)) {

            row.style.display = "";

        }

        else {

            row.style.display = "none";

        }

    });

});
document.getElementById("csvBtn").addEventListener("click", exportCSV);

function exportCSV(){

    let csv=[];

    let rows=document.querySelectorAll("table tr");

    rows.forEach(row=>{

        let cols=row.querySelectorAll("th,td");

        let data=[];

        cols.forEach(col=>{

            data.push('"' + col.innerText + '"');

        });

        csv.push(data.join(","));

    });

    let csvFile=new Blob([csv.join("\n")],{
        type:"text/csv"
    });

    let download=document.createElement("a");

    download.download="Attendance_Report.csv";

    download.href=window.URL.createObjectURL(csvFile);

    download.click();

}document.getElementById("pdfBtn").addEventListener("click", exportPDF);

function exportPDF(){

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    doc.setFontSize(18);

    doc.text("Employee Attendance Report",14,18);

    doc.autoTable({

        html:"#attendanceTable",

        startY:30,

        theme:"grid",

        headStyles:{
            fillColor:[37,99,235]
        }

    });

    doc.save("Attendance_Report.pdf");

}
