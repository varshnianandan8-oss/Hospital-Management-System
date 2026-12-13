
from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)

# MySQL database connection
def get_db():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="hospital_db",
        port=3306
    )


# Home route
@app.route("/")
def home():
    return jsonify({
        "message": "Hospital Management API connected to MySQL!"
    })


# ---------------- PATIENT APIs ----------------

# Add patient
@app.route("/patients", methods=["POST"])
def add_patient():
    data = request.get_json(silent=True) or {}

    required = ["name", "age", "gender", "disease"]

    if not all(str(data.get(k, "")).strip() for k in required):
        return jsonify({"error": "All fields are required"}), 400

    try:
        age = int(data["age"])

        if not 1 <= age <= 120:
            return jsonify({"error": "Invalid age"}), 400

        conn = get_db()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO patients (name, age, gender, disease)
            VALUES (%s, %s, %s, %s)
        """, (
            data["name"].strip(),
            age,
            data["gender"],
            data["disease"].strip()
        ))

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message": "Patient added successfully"
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# View patients
@app.route("/patients", methods=["GET"])
def get_patients():
    try:
        conn = get_db()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT * FROM patients")
        patients = cursor.fetchall()

        cursor.close()
        conn.close()

        return jsonify(patients)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Delete patient
@app.route("/patients/<int:id>", methods=["DELETE"])
def delete_patient(id):
    try:
        conn = get_db()
        cursor = conn.cursor()

        cursor.execute(
            "DELETE FROM patients WHERE id = %s", (id,)
        )

        conn.commit()
        deleted = cursor.rowcount

        cursor.close()
        conn.close()

        if deleted == 0:
            return jsonify({"error": "Patient not found"}), 404

        return jsonify({
            "message": "Patient deleted successfully"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ---------------- DOCTOR APIs ----------------

# Add doctor
@app.route("/doctors", methods=["POST"])
def add_doctor():
    data = request.get_json(silent=True) or {}

    required = ["name", "specialty", "phone"]

    if not all(str(data.get(k, "")).strip() for k in required):
        return jsonify({"error": "All fields are required"}), 400

    try:
        conn = get_db()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO doctors (name, specialty, phone)
            VALUES (%s, %s, %s)
        """, (
            data["name"].strip(),
            data["specialty"].strip(),
            data["phone"].strip()
        ))

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message": "Doctor added successfully"
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# View doctors
@app.route("/doctors", methods=["GET"])
def get_doctors():
    try:
        conn = get_db()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT * FROM doctors")
        doctors = cursor.fetchall()

        cursor.close()
        conn.close()

        return jsonify(doctors)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ---------------- APPOINTMENT APIs ----------------

# Add appointment
@app.route("/appointments", methods=["POST"])
def add_appointment():
    data = request.get_json(silent=True) or {}

    required = ["patient", "doctor", "date", "time"]

    if not all(str(data.get(k, "")).strip() for k in required):
        return jsonify({"error": "All fields are required"}), 400

    try:
        conn = get_db()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO appointments (patient, doctor, date, time)
            VALUES (%s, %s, %s, %s)
        """, (
            data["patient"].strip(),
            data["doctor"].strip(),
            data["date"],
            data["time"]
        ))

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message": "Appointment booked successfully"
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# View appointments
@app.route("/appointments", methods=["GET"])
def get_appointments():
    try:
        conn = get_db()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT * FROM appointments")
        appointments = cursor.fetchall()

        cursor.close()
        conn.close()

        return jsonify(appointments)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Delete appointment
@app.route("/appointments/<int:id>", methods=["DELETE"])
def delete_appointment(id):
    try:
        conn = get_db()
        cursor = conn.cursor()

        cursor.execute(
            "DELETE FROM appointments WHERE id = %s", (id,)
        )

        conn.commit()
        deleted = cursor.rowcount

        cursor.close()
        conn.close()

        if deleted == 0:
            return jsonify({"error": "Appointment not found"}), 404

        return jsonify({
            "message": "Appointment deleted successfully"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Start Flask server
if __name__ == "__main__":
    app.run(debug=True, port=5000)

