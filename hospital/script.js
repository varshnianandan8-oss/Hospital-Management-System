
// ==========================================
// HOSPITAL MANAGEMENT SYSTEM
// Frontend: HTML, CSS, JavaScript
// Backend: Python Flask
// Database: XAMPP MySQL
// ==========================================

const API = "https://hospital-management-system-1-ydps.onrender.com";

// Run after HTML has loaded
document.addEventListener("DOMContentLoaded", function () {

    // Navigation
    loadNavigation();

    // Patient form
    const patientForm = document.getElementById("patientForm");

    if (patientForm) {
        patientForm.addEventListener("submit", addPatient);
    }

    // Doctor form
    const doctorForm = document.getElementById("doctorForm");

    if (doctorForm) {
        doctorForm.addEventListener("submit", addDoctor);
    }

    // Appointment form
    const appointmentForm = document.getElementById("appointmentForm");

    if (appointmentForm) {
        appointmentForm.addEventListener("submit", bookAppointment);
    }

    // Patient search
    const searchInput = document.getElementById("patientSearch");

    if (searchInput) {
        searchInput.addEventListener("input", function () {
            displayPatients(this.value);
        });
    }

    // Load database records
    displayPatients();
    displayDoctors();
    displayAppointments();
    updateDashboard();
});


// ==========================================
// COMMON API FUNCTION
// ==========================================

async function apiRequest(url, options = {}) {

    const response = await fetch(`${API}${url}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Something went wrong");
    }

    return result;
}


// ==========================================
// PATIENT MANAGEMENT
// ==========================================

// Add patient
async function addPatient(event) {

    event.preventDefault();

    const patient = {
        name: document.getElementById("patientName").value.trim(),
        age: document.getElementById("patientAge").value,
        gender: document.getElementById("patientGender").value,
        disease: document.getElementById("patientDisease").value.trim()
    };

    try {

        const result = await apiRequest("/patients", {
            method: "POST",
            body: JSON.stringify(patient)
        });

        alert(result.message);

        document.getElementById("patientForm").reset();

        await displayPatients();
        await updateDashboard();

    } catch (error) {

        console.error("Patient error:", error);
        alert(error.message);
    }
}


// Display patients
async function displayPatients(search = "") {

    const list = document.getElementById("patientList");

    if (!list) return;

    try {

        const patients = await apiRequest("/patients");

        list.innerHTML = "";

        const filteredPatients = patients.filter(patient =>
            patient.name.toLowerCase().includes(search.toLowerCase())
        );

        if (filteredPatients.length === 0) {
            list.innerHTML =
                '<tr><td colspan="5">No patients found</td></tr>';
        }

        filteredPatients.forEach(patient => {

            const row = document.createElement("tr");

            [patient.name, patient.age, patient.gender, patient.disease]
                .forEach(value => {

                    const cell = document.createElement("td");
                    cell.textContent = value;
                    row.appendChild(cell);

                });

            const action = document.createElement("td");

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", function () {
                deletePatient(patient.id);
            });

            action.appendChild(deleteButton);
            row.appendChild(action);

            list.appendChild(row);

        });

    } catch (error) {

        console.error("Display patients error:", error);
    }
}


// Delete patient
async function deletePatient(id) {

    if (!confirm("Are you sure you want to delete this patient?")) {
        return;
    }

    try {

        const result = await apiRequest(`/patients/${id}`, {
            method: "DELETE"
        });

        alert(result.message);

        await displayPatients();
        await updateDashboard();

    } catch (error) {

        console.error("Delete patient error:", error);
        alert(error.message);
    }
}


// ==========================================
// DOCTOR MANAGEMENT
// ==========================================

// Add doctor
async function addDoctor(event) {

    event.preventDefault();

    const doctor = {
        name: document.getElementById("doctorName").value.trim(),
        specialty: document.getElementById("doctorSpecialty").value.trim(),
        phone: document.getElementById("doctorPhone").value.trim()
    };

    try {

        const result = await apiRequest("/doctors", {
            method: "POST",
            body: JSON.stringify(doctor)
        });

        alert(result.message);

        document.getElementById("doctorForm").reset();

        await displayDoctors();
        await updateDashboard();

    } catch (error) {

        console.error("Doctor error:", error);
        alert(error.message);
    }
}


// Display doctors
async function displayDoctors() {

    const list = document.getElementById("doctorList");

    if (!list) return;

    try {

        const doctors = await apiRequest("/doctors");

        list.innerHTML = "";

        if (doctors.length === 0) {
            list.innerHTML =
                '<tr><td colspan="4">No doctors found</td></tr>';
        }

        doctors.forEach(doctor => {

            const row = document.createElement("tr");

            [doctor.name, doctor.specialty, doctor.phone]
                .forEach(value => {

                    const cell = document.createElement("td");
                    cell.textContent = value;
                    row.appendChild(cell);

                });

            list.appendChild(row);

        });

        // Update appointment doctor dropdown, if present
        const doctorSelect = document.getElementById("appointmentDoctor");

        if (doctorSelect && doctorSelect.tagName === "SELECT") {

            const currentValue = doctorSelect.value;

            doctorSelect.innerHTML =
                '<option value="">Select Doctor</option>';

            doctors.forEach(doctor => {

                const option = document.createElement("option");

                option.value = doctor.name;
                option.textContent = doctor.name;

                doctorSelect.appendChild(option);

            });

            doctorSelect.value = currentValue;
        }

    } catch (error) {

        console.error("Display doctors error:", error);
    }
}


// ==========================================
// APPOINTMENT MANAGEMENT
// ==========================================

// Book appointment
async function bookAppointment(event) {

    event.preventDefault();

    const appointment = {
        patient: document.getElementById("appointmentPatient").value.trim(),
        doctor: document.getElementById("appointmentDoctor").value.trim(),
        date: document.getElementById("appointmentDate").value,
        time: document.getElementById("appointmentTime").value
    };

    try {

        const result = await apiRequest("/appointments", {
            method: "POST",
            body: JSON.stringify(appointment)
        });

        alert(result.message);

        document.getElementById("appointmentForm").reset();

        await displayAppointments();
        await updateDashboard();

    } catch (error) {

        console.error("Appointment error:", error);
        alert(error.message);
    }
}


// Display appointments
async function displayAppointments() {

    const list = document.getElementById("appointmentList");

    if (!list) return;

    try {

        const appointments = await apiRequest("/appointments");

        list.innerHTML = "";

        if (appointments.length === 0) {
            list.innerHTML =
                '<tr><td colspan="5">No appointments found</td></tr>';
        }

        appointments.forEach(appointment => {

            const row = document.createElement("tr");

            [
                appointment.patient,
                appointment.doctor,
                appointment.date,
                appointment.time
            ].forEach(value => {

                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);

            });

            const action = document.createElement("td");

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", function () {
                deleteAppointment(appointment.id);
            });

            action.appendChild(deleteButton);
            row.appendChild(action);

            list.appendChild(row);

        });

    } catch (error) {

        console.error("Display appointments error:", error);
    }
}


// Delete appointment
async function deleteAppointment(id) {

    if (!confirm("Are you sure you want to delete this appointment?")) {
        return;
    }

    try {

        const result = await apiRequest(`/appointments/${id}`, {
            method: "DELETE"
        });

        alert(result.message);

        await displayAppointments();
        await updateDashboard();

    } catch (error) {

        console.error("Delete appointment error:", error);
        alert(error.message);
    }
}


// ==========================================
// DASHBOARD
// ==========================================

async function updateDashboard() {

    try {

        const [patients, doctors, appointments] = await Promise.all([
            apiRequest("/patients"),
            apiRequest("/doctors"),
            apiRequest("/appointments")
        ]);

        const patientCount = document.getElementById("totalPatients");
        const doctorCount = document.getElementById("totalDoctors");
        const appointmentCount = document.getElementById("totalAppointments");

        if (patientCount) {
            patientCount.textContent = patients.length;
        }

        if (doctorCount) {
            doctorCount.textContent = doctors.length;
        }

        if (appointmentCount) {
            appointmentCount.textContent = appointments.length;
        }

    } catch (error) {

        console.error("Dashboard error:", error);
    }
}


// ==========================================
// PAGE NAVIGATION
// ==========================================

function showPage(pageId) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.add("hidden");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.remove("hidden");
    }

    // Refresh records when opening a page
    if (pageId === "patients") {
        displayPatients();
    }

    if (pageId === "doctors") {
        displayDoctors();
    }

    if (pageId === "appointments") {
        displayAppointments();
    }

    if (pageId === "dashboard") {
        updateDashboard();
    }
}


// Navigation click events
function loadNavigation() {

    document.querySelectorAll("[data-page]").forEach(button => {

        button.addEventListener("click", function () {
            showPage(this.dataset.page);
        });

    });
}

// Make available to HTML inline onclick handlers
window.showPage = showPage;
window.deletePatient = deletePatient;
window.deleteAppointment = deleteAppointment;
