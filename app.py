import os
import json
import uuid
import random
import math
import hmac
from datetime import datetime, date

from flask import Flask, request, jsonify, send_from_directory

# =========================================================
# FLASK APP & PATHS
# =========================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PUBLIC_DIR = os.path.join(BASE_DIR, "public")
DATA_DIR = os.path.join(BASE_DIR, "data")
DB_FILE = os.path.join(DATA_DIR, "db.json")

os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(PUBLIC_DIR, exist_ok=True)

app = Flask(__name__, static_folder=PUBLIC_DIR, static_url_path="")

ADMIN_PIN = os.environ.get("ADMIN_PIN", "1234")
ADMIN_TOKENS = set()
OTP_STORE = {}
AADHAAR_STORE = {}

PROCUREMENT_STAGES = [
    "Booking Confirmed",
    "Vehicle Arrived",
    "Crop Weighment",
    "Quality Check",
    "Procurement Completed",
    "Payment Processed",
]

WEATHER_BY_DISTRICT = {
    "Bikaner": {"temp": 25, "condition": "Clear Sky", "humidity": 27, "wind_kmh": 11, "icon": "☀️", "advisory": "Dry & ideal for grain transport"},
    "Nagaur": {"temp": 26, "condition": "Sunny", "humidity": 29, "wind_kmh": 13, "icon": "🌤️", "advisory": "Low moisture risk today"},
    "Jalore": {"temp": 28, "condition": "Warm & Dry", "humidity": 31, "wind_kmh": 9, "icon": "☀️", "advisory": "Good day for cotton & mustard auction"},
    "Sikar": {"temp": 23, "condition": "Partly Cloudy", "humidity": 36, "wind_kmh": 10, "icon": "⛅", "advisory": "Keep trolley tarpaulin handy"},
    "Kota": {"temp": 27, "condition": "Clear & Calm", "humidity": 38, "wind_kmh": 7, "icon": "🌤️", "advisory": "Smooth mandi gate movement"},
    "Sri Ganganagar": {"temp": 21, "condition": "Morning Mist", "humidity": 54, "wind_kmh": 8, "icon": "🌫️", "advisory": "Cover produce until 9 AM mist clears"},
}


@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization, X-Admin-Token"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    return response


# =========================================================
# DATABASE HELPERS
# =========================================================

def default_db():
    return {
        "mandis": [],
        "crops": [],
        "slots": [],
        "farmers": [],
        "bookings": [],
        "buyerBids": [],
        "alerts": [],
        "schemes": [],
    }


def load_db():
    if not os.path.exists(DB_FILE):
        return default_db()
    try:
        with open(DB_FILE, "r", encoding="utf-8") as file:
            data = json.load(file)
            for key, val in default_db().items():
                data.setdefault(key, val)
            return data
    except Exception as error:
        print("Database load error:", error)
        return default_db()


def save_db(db):
    try:
        with open(DB_FILE, "w", encoding="utf-8") as file:
            json.dump(db, file, indent=2, ensure_ascii=False)
        return True
    except Exception as error:
        print("Database save error:", error)
        return False


def haversine_km(lat1, lon1, lat2, lon2):
    return 6371 * 2 * math.asin(
        math.sqrt(
            math.sin(math.radians(lat2 - lat1) / 2) ** 2
            + math.cos(math.radians(lat1))
            * math.cos(math.radians(lat2))
            * math.sin(math.radians(lon2 - lon1) / 2) ** 2
        )
    )


def require_admin():
    token = request.headers.get("X-Admin-Token", "").strip()
    return token in ADMIN_TOKENS


def stage_index(status):
    legacy = {"Booked": "Booking Confirmed", "DBT Paid": "Payment Processed"}
    normalized = legacy.get(status, status)
    return PROCUREMENT_STAGES.index(normalized) if normalized in PROCUREMENT_STAGES else 0


# =========================================================
# STATIC ROUTES
# =========================================================

@app.route("/")
def home():
    index_file = os.path.join(PUBLIC_DIR, "index.html")
    if os.path.exists(index_file):
        return send_from_directory(PUBLIC_DIR, "index.html")
    return jsonify({"success": True, "message": "KisanSetu eNAM API is running"})


@app.route("/<path:path>")
def static_files(path):
    if path.startswith("api/"):
        return jsonify({"success": False, "message": "API endpoint not found"}), 404
    file_path = os.path.join(PUBLIC_DIR, path)
    if os.path.isfile(file_path):
        return send_from_directory(PUBLIC_DIR, path)
    return send_from_directory(PUBLIC_DIR, "index.html")


# =========================================================
# MOBILE OTP & AADHAAR eKYC ENDPOINTS
# =========================================================

@app.route("/api/send-otp", methods=["POST"])
def send_mobile_otp():
    data = request.get_json(silent=True) or {}
    mobile = str(data.get("mobile", "")).strip()
    if not mobile.isdigit() or len(mobile) != 10:
        return jsonify({"success": False, "message": "Sahi 10-digit mobile number darj karein."}), 400

    otp = str(random.randint(1000, 9999))
    OTP_STORE[mobile] = {
        "otp": otp,
        "verified": False,
        "created_at": datetime.now().isoformat(),
    }
    return jsonify({
        "success": True,
        "message": f"OTP sent to +91-{mobile}",
        "otp": otp,
    })


@app.route("/api/verify-otp", methods=["POST"])
def verify_mobile_otp():
    data = request.get_json(silent=True) or {}
    mobile = str(data.get("mobile", "")).strip()
    entered_otp = str(data.get("otp", "")).strip()

    if mobile not in OTP_STORE:
        return jsonify({"success": False, "message": "Pehle OTP bhejein par click karein."}), 400
    if OTP_STORE[mobile]["otp"] != entered_otp:
        return jsonify({"success": False, "message": "Galat OTP! Kripya sahi 4-digit OTP darj karein."}), 400

    OTP_STORE[mobile]["verified"] = True
    return jsonify({"success": True, "message": "Mobile number verified successfully!"})


@app.route("/api/send-aadhaar-otp", methods=["POST"])
def send_aadhaar_otp():
    data = request.get_json(silent=True) or {}
    aadhaar = str(data.get("aadhaar", "")).replace(" ", "").strip()
    if not aadhaar.isdigit() or len(aadhaar) != 12:
        return jsonify({"success": False, "message": "Sahi 12-digit Aadhaar Number enter karein."}), 400

    generated_otp = str(random.randint(100000, 999999))
    sample_names = ["Rameshwar Choudhary", "Kanaram Meena", "Bhagwati Devi Bishnoi", "Mahendra Singh"]
    name = random.choice(sample_names)
    land_id = f"RJ-LND-{random.randint(10000, 99999)}"
    AADHAAR_STORE[aadhaar] = {
        "otp": generated_otp,
        "verified": False,
        "name": name,
        "land_id": land_id,
    }
    return jsonify({
        "success": True,
        "message": f"UIDAI OTP sent to mobile linked with Aadhaar XXXX-XXXX-{aadhaar[-4:]}",
        "otp": generated_otp,
        "name": name,
        "land_id": land_id,
    })


@app.route("/api/verify-aadhaar-otp", methods=["POST"])
def verify_aadhaar_otp():
    data = request.get_json(silent=True) or {}
    aadhaar = str(data.get("aadhaar", "")).replace(" ", "").strip()
    entered_otp = str(data.get("otp", "")).strip()

    if not aadhaar or aadhaar not in AADHAAR_STORE:
        return jsonify({"success": False, "message": "Pehle Send Aadhaar OTP par click karein."}), 400
    stored = AADHAAR_STORE[aadhaar]
    if stored["otp"] != entered_otp:
        return jsonify({"success": False, "message": "Galat Aadhaar OTP!"}), 400

    stored["verified"] = True
    return jsonify({
        "success": True,
        "message": "Aadhaar eKYC Verification Successful!",
        "farmer_name": stored["name"],
        "land_id": stored["land_id"],
    })


# =========================================================
# MANDIS, CROPS, NEAREST MANDI & SLOTS (WITH DAILY LIMIT)
# =========================================================

@app.route("/api/mandis", methods=["GET"])
def get_mandis():
    return jsonify({"success": True, "mandis": load_db().get("mandis", [])})


@app.route("/api/crops", methods=["GET"])
def get_crops():
    return jsonify({"success": True, "crops": load_db().get("crops", [])})


@app.route("/api/nearest-mandi", methods=["GET"])
def nearest_mandi():
    try:
        user_lat = float(request.args.get("lat"))
        user_lng = float(request.args.get("lng"))
    except (TypeError, ValueError):
        return jsonify({"success": False, "message": "Invalid latitude and longitude"}), 400

    db = load_db()
    result = []
    for m in db.get("mandis", []):
        if "lat" not in m or "lng" not in m:
            continue
        dist = haversine_km(user_lat, user_lng, m["lat"], m["lng"])
        result.append({
            "id": m["id"],
            "name": m["name"],
            "district": m["district"],
            "state": m["state"],
            "distance_km": round(dist, 1),
        })
    result.sort(key=lambda x: x["distance_km"])
    return jsonify({
        "success": True,
        "nearest_mandi": result[0] if result else None,
        "all_mandis_by_distance": result,
    })


@app.route("/api/slots", methods=["GET"])
def get_slots():
    db = load_db()
    selected_date = request.args.get("date", "").strip()
    mandi_id = request.args.get("mandi", "").strip()

    mandi = next((m for m in db.get("mandis", []) if m.get("id") == mandi_id), None)
    daily_limit = int(mandi.get("daily_limit", 40)) if mandi else 40
    slot_capacity = int(mandi.get("slot_capacity", 10)) if mandi else 10

    day_bookings = [
        b for b in db.get("bookings", [])
        if selected_date and mandi_id
        and b.get("date") == selected_date
        and b.get("mandi_id") == mandi_id
        and b.get("status") != "Cancelled"
    ]
    daily_booked = len(day_bookings)
    daily_remaining = max(0, daily_limit - daily_booked)

    result = []
    for slot in db.get("slots", []):
        booked_count = sum(1 for b in day_bookings if b.get("slot") == slot)
        available = max(0, min(slot_capacity - booked_count, daily_remaining))
        result.append({
            "slot": slot,
            "booked": booked_count,
            "available": available,
            "capacity": slot_capacity,
            "is_available": available > 0 and daily_remaining > 0,
        })

    return jsonify({
        "success": True,
        "mandi_id": mandi_id,
        "date": selected_date,
        "daily_limit": daily_limit,
        "daily_booked": daily_booked,
        "daily_remaining": daily_remaining,
        "slots": result,
    })


# =========================================================
# BOOKINGS & TOKEN GENERATION
# =========================================================

@app.route("/api/bookings", methods=["POST"])
def create_booking():
    data = request.get_json(silent=True) or {}
    mobile = str(data.get("mobile", "")).strip()
    farmer_name = str(data.get("farmer_name", "")).strip()
    village = str(data.get("village", "")).strip()
    vehicle_type = str(data.get("vehicle_type", "")).strip()
    vehicle_number = str(data.get("vehicle_number", "")).upper().strip()
    booking_date = str(data.get("date", "")).strip()
    slot = str(data.get("slot", "")).strip()
    bank_last4 = str(data.get("bank_last4", "")).strip()

    if not farmer_name or not mobile.isdigit() or len(mobile) != 10:
        return jsonify({"success": False, "message": "Sahi Farmer Name aur 10-digit Mobile Number darj karein."}), 400
    if not OTP_STORE.get(mobile, {}).get("verified", False):
        return jsonify({"success": False, "message": "Mobile OTP verification zaroori hai."}), 400
    if bank_last4 and (not bank_last4.isdigit() or len(bank_last4) != 4):
        return jsonify({"success": False, "message": "Bank account ke last 4 digits sahi darj karein."}), 400

    db = load_db()
    mandi = next((m for m in db.get("mandis", []) if m.get("id") == str(data.get("mandi_id"))), None)
    crop = next((c for c in db.get("crops", []) if c.get("id") == str(data.get("crop_id"))), None)
    if not mandi or not crop:
        return jsonify({"success": False, "message": "Valid Mandi aur Fasal select karein."}), 400
    if not booking_date or slot not in db.get("slots", []):
        return jsonify({"success": False, "message": "Valid Date aur Time Slot select karein."}), 400

    try:
        quantity = float(data.get("quantity", 0))
    except (TypeError, ValueError):
        quantity = 0
    if quantity < 1 or quantity > 500:
        return jsonify({"success": False, "message": "Quantity 1 se 500 Quintals ke beech honi chahiye."}), 400

    # Enforce mandi daily booking limit & slot capacity
    daily_limit = int(mandi.get("daily_limit", 40))
    slot_capacity = int(mandi.get("slot_capacity", 10))
    day_bookings = [
        b for b in db.get("bookings", [])
        if b.get("date") == booking_date and b.get("mandi_id") == mandi["id"] and b.get("status") != "Cancelled"
    ]
    if len(day_bookings) >= daily_limit:
        return jsonify({"success": False, "message": f"{mandi['name']} ki aaj ki daily booking limit ({daily_limit}) poori ho chuki hai."}), 400
    slot_booked = sum(1 for b in day_bookings if b.get("slot") == slot)
    if slot_booked >= slot_capacity:
        return jsonify({"success": False, "message": "Selected time slot full ho chuka hai. Doosra slot chunein."}), 400

    msp = float(crop["msp"])
    estimated_amount = round(quantity * msp, 2)
    booking_id = str(uuid.uuid4()).replace("-", "")[:8].upper()
    token_number = "KS-" + datetime.now().strftime("%y%m%d") + "-" + str(len(db.get("bookings", [])) + 1).zfill(3)

    booking = {
        "booking_id": booking_id,
        "token": token_number,
        "farmer_name": farmer_name,
        "mobile": mobile,
        "aadhaar": str(data.get("aadhaar", "")).strip(),
        "kisan_id": str(data.get("kisan_id", "")).strip() or f"RJ-{mandi['id']}-{random.randint(10000, 99999)}",
        "mandi_id": mandi["id"],
        "mandi_name": mandi["name"],
        "district": mandi["district"],
        "state": mandi["state"],
        "crop_id": crop["id"],
        "crop_name": crop["name"],
        "crop_name_hi": crop["name_hi"],
        "quantity": quantity,
        "msp": msp,
        "estimated_amount": estimated_amount,
        "vehicle_type": vehicle_type or "Tractor Trolley",
        "vehicle_number": vehicle_number,
        "date": booking_date,
        "slot": slot,
        "village": village,
        "bank_last4": bank_last4 or "0000",
        "status": "Booking Confirmed",
        "quality": {
            "status": "Pending",
            "moisture": None,
            "foreign_matter": None,
            "grade": None,
            "inspector": None,
            "remarks": None,
        },
        "weighment": {
            "status": "Pending",
            "receipt_no": None,
            "gross_weight": None,
            "tare_weight": None,
            "net_weight": None,
            "accepted_qty": None,
            "rejected_qty": None,
            "rejection_reason": None,
            "weighbridge_id": None,
        },
        "jform": {
            "status": "Pending",
            "receipt_no": None,
            "generated_at": None,
        },
        "dbt": {
            "status": "Pending",
            "amount": estimated_amount,
            "ref_no": None,
            "paid_at": None,
        },
        "created_at": datetime.now().isoformat(),
    }

    # Register farmer if new
    farmers = db.setdefault("farmers", [])
    if not any(f.get("mobile") == mobile for f in farmers):
        farmers.append({
            "mobile": mobile,
            "name": farmer_name,
            "kisan_id": booking["kisan_id"],
            "village": village,
            "bank_last4": booking["bank_last4"],
            "registered_at": datetime.now().isoformat(),
        })

    db.setdefault("bookings", []).append(booking)
    save_db(db)
    return jsonify({"success": True, "message": "Slot booked successfully", "booking": booking}), 201


@app.route("/api/token/<token>", methods=["GET"])
def get_token(token):
    db = load_db()
    target = token.strip().upper()
    booking = next((b for b in db.get("bookings", []) if str(b.get("token", "")).upper() == target), None)
    if not booking:
        return jsonify({"success": False, "message": "Token not found"}), 404
    return jsonify({"success": True, "booking": booking})


# =========================================================
# FARMER PERSONAL DASHBOARD
# =========================================================

@app.route("/api/farmer/dashboard", methods=["GET"])
def farmer_dashboard():
    mobile = request.args.get("mobile", "").strip()
    db = load_db()
    all_bookings = db.get("bookings", [])

    if not mobile:
        return jsonify({"success": False, "message": "Mobile number darj karein."}), 400

    farmer_bookings = [b for b in all_bookings if b.get("mobile") == mobile]
    farmer_bookings.sort(key=lambda b: b.get("created_at", ""), reverse=True)
    farmer_profile = next((f for f in db.get("farmers", []) if f.get("mobile") == mobile), None)

    if not farmer_profile and farmer_bookings:
        first = farmer_bookings[0]
        farmer_profile = {
            "mobile": mobile,
            "name": first.get("farmer_name"),
            "kisan_id": first.get("kisan_id"),
            "village": first.get("village"),
            "bank_last4": first.get("bank_last4"),
        }

    completed_stages = {"Procurement Completed", "Payment Processed", "DBT Paid"}
    pending_tokens = [b for b in farmer_bookings if b.get("status") not in completed_stages and b.get("status") != "Cancelled"]
    completed_list = [b for b in farmer_bookings if b.get("status") in completed_stages]

    payment_history = [
        {
            "token": b.get("token"),
            "date": b.get("date"),
            "mandi_name": b.get("mandi_name"),
            "crop_name": b.get("crop_name"),
            "quantity": b.get("weighment", {}).get("accepted_qty") or b.get("quantity"),
            "amount": b.get("dbt", {}).get("amount", b.get("estimated_amount", 0)),
            "status": b.get("dbt", {}).get("status", "Pending"),
            "ref_no": b.get("dbt", {}).get("ref_no"),
            "paid_at": b.get("dbt", {}).get("paid_at"),
            "bank_last4": b.get("bank_last4", "0000"),
        }
        for b in farmer_bookings
    ]

    total_received = sum(p["amount"] for p in payment_history if p["status"] == "Paid")
    pending_amount = sum(p["amount"] for p in payment_history if p["status"] != "Paid")

    return jsonify({
        "success": True,
        "farmer": farmer_profile,
        "total_bookings": len(farmer_bookings),
        "pending_tokens_count": len(pending_tokens),
        "completed_procurement_count": len(completed_list),
        "total_received": total_received,
        "pending_amount": pending_amount,
        "bookings": farmer_bookings,
        "payment_history": payment_history,
    })


# =========================================================
# MANDI ADMIN AUTH, DASHBOARD, INSPECTION & STAGE UPDATES
# =========================================================

@app.route("/api/admin/login", methods=["POST"])
def admin_login():
    data = request.get_json(silent=True) or {}
    pin = str(data.get("pin", "")).strip()
    if not hmac.compare_digest(pin, ADMIN_PIN):
        return jsonify({"success": False, "message": "Invalid Mandi Admin PIN."}), 401
    token = str(uuid.uuid4())
    ADMIN_TOKENS.add(token)
    return jsonify({"success": True, "admin_token": token, "message": "Mandi Admin unlocked"})


@app.route("/api/admin/dashboard", methods=["GET"])
def admin_dashboard():
    db = load_db()
    bookings = db.get("bookings", [])
    mandis = db.get("mandis", [])
    crops = db.get("crops", [])
    farmers = db.get("farmers", [])
    target_date = request.args.get("date", "").strip() or date.today().isoformat()

    # Count today's bookings; if none on exact date, also expose active count cleanly
    todays_bookings = [b for b in bookings if b.get("date") == target_date and b.get("status") != "Cancelled"]
    unique_farmers = set(f.get("mobile") for f in farmers if f.get("mobile")) | set(
        b.get("mobile") for b in bookings if b.get("mobile")
    )

    pending_payments = [b for b in bookings if b.get("dbt", {}).get("status") != "Paid" and b.get("status") != "Cancelled"]
    pending_payments_amount = sum(float(b.get("dbt", {}).get("amount", b.get("estimated_amount", 0))) for b in pending_payments)
    dbt_disbursed = sum(float(b.get("dbt", {}).get("amount", 0)) for b in bookings if b.get("dbt", {}).get("status") == "Paid")

    # Crop-wise procurement breakdown
    crop_summary = []
    for c in crops:
        c_bookings = [b for b in bookings if b.get("crop_id") == c["id"] and b.get("status") != "Cancelled"]
        total_qtl = sum(float(b.get("weighment", {}).get("accepted_qty") or b.get("quantity") or 0) for b in c_bookings)
        total_val = sum(float(b.get("dbt", {}).get("amount", b.get("estimated_amount", 0))) for b in c_bookings)
        crop_summary.append({
            "crop_id": c["id"],
            "crop_name": c["name"],
            "crop_name_hi": c["name_hi"],
            "icon": c.get("icon", "🌾"),
            "bookings_count": len(c_bookings),
            "quantity_qtl": round(total_qtl, 2),
            "amount": round(total_val, 2),
        })

    # Mandi-wise available slots for target_date
    mandi_slots = []
    total_available_slots = 0
    for m in mandis:
        daily_limit = int(m.get("daily_limit", 40))
        booked_today = sum(1 for b in todays_bookings if b.get("mandi_id") == m["id"])
        available_today = max(0, daily_limit - booked_today)
        total_available_slots += available_today
        mandi_slots.append({
            "mandi_id": m["id"],
            "mandi_name": m["name"],
            "district": m["district"],
            "daily_limit": daily_limit,
            "booked_today": booked_today,
            "available_today": available_today,
        })

    sorted_bookings = sorted(bookings, key=lambda b: b.get("created_at", ""), reverse=True)

    return jsonify({
        "success": True,
        "date": target_date,
        "total_registered_farmers": len(unique_farmers),
        "total_bookings": len(bookings),
        "todays_bookings": len(todays_bookings),
        "available_slots_today": total_available_slots,
        "pending_payments_count": len(pending_payments),
        "pending_payments_amount": round(pending_payments_amount, 2),
        "dbt_disbursed": round(dbt_disbursed, 2),
        "crop_wise_procurement": crop_summary,
        "mandi_slots_summary": mandi_slots,
        "bookings": sorted_bookings,
    })


@app.route("/api/bookings/<booking_id>/status", methods=["PUT"])
def update_status(booking_id):
    if not require_admin():
        return jsonify({"success": False, "message": "Mandi Admin login required to update procurement stage."}), 401

    data = request.get_json(silent=True) or {}
    new_status = str(data.get("status", "")).strip()
    if new_status not in PROCUREMENT_STAGES:
        return jsonify({"success": False, "message": "Invalid procurement stage."}), 400

    db = load_db()
    booking = next((b for b in db.get("bookings", []) if b.get("booking_id") == booking_id), None)
    if not booking:
        return jsonify({"success": False, "message": "Booking not found"}), 404

    booking["status"] = new_status
    qty = float(booking.get("quantity", 0))
    msp = float(booking.get("msp", 0))

    # Populate weighment/quality defaults if advancing past those stages without manual entry
    if stage_index(new_status) >= 2 and booking["weighment"].get("status") != "Completed":
        tare = 24.0
        booking["weighment"] = {
            "status": "Completed",
            "receipt_no": f"WR-{booking['mandi_id']}-{datetime.now().strftime('%y%m%d')}-{random.randint(10, 99)}",
            "gross_weight": round(qty + tare, 2),
            "tare_weight": tare,
            "net_weight": round(qty, 2),
            "accepted_qty": round(qty, 2),
            "rejected_qty": 0.0,
            "rejection_reason": "None",
            "weighbridge_id": f"WB-{booking['mandi_id']}-01",
        }

    if stage_index(new_status) >= 3 and booking["quality"].get("status") != "Passed (FAQ)":
        booking["quality"] = {
            "status": "Passed (FAQ)",
            "moisture": 10.5,
            "foreign_matter": 0.5,
            "grade": "Grade A (FAQ)",
            "inspector": "Mandi Quality Officer",
            "remarks": "FAQ norms verified",
        }

    if stage_index(new_status) >= 4:
        accepted = float(booking["weighment"].get("accepted_qty") or qty)
        payable = round(accepted * msp, 2)
        booking["dbt"]["amount"] = payable
        if booking["jform"].get("status") != "Generated":
            booking["jform"] = {
                "status": "Generated",
                "receipt_no": f"PR-{booking['token']}",
                "generated_at": datetime.now().isoformat(),
            }

    if new_status == "Payment Processed":
        booking["dbt"]["status"] = "Paid"
        booking["dbt"]["ref_no"] = booking["dbt"].get("ref_no") or f"DBT-2026-{random.randint(100000, 999999)}"
        booking["dbt"]["paid_at"] = booking["dbt"].get("paid_at") or datetime.now().isoformat()

    save_db(db)
    return jsonify({"success": True, "message": "Status updated", "booking": booking})


@app.route("/api/bookings/<booking_id>/inspection", methods=["PUT"])
def update_inspection(booking_id):
    if not require_admin():
        return jsonify({"success": False, "message": "Mandi Admin login required."}), 401

    data = request.get_json(silent=True) or {}
    db = load_db()
    booking = next((b for b in db.get("bookings", []) if b.get("booking_id") == booking_id), None)
    if not booking:
        return jsonify({"success": False, "message": "Booking not found"}), 404

    try:
        gross = float(data.get("gross_weight", 0))
        tare = float(data.get("tare_weight", 0))
        accepted = float(data.get("accepted_qty", 0))
        rejected = float(data.get("rejected_qty", 0))
        moisture = float(data.get("moisture", 10.0))
        foreign_matter = float(data.get("foreign_matter", 0.5))
    except (TypeError, ValueError):
        return jsonify({"success": False, "message": "Numeric weighment aur moisture values sahi darj karein."}), 400

    net_weight = round(max(0.0, gross - tare), 2)
    if accepted < 0 or rejected < 0 or gross <= tare:
        return jsonify({"success": False, "message": "Gross weight tare weight se zyada hona chahiye."}), 400

    grade = str(data.get("grade", "Grade A (FAQ)")).strip()
    inspector = str(data.get("inspector", "Mandi Quality Officer")).strip()
    remarks = str(data.get("remarks", "Inspected at Mandi Lab")).strip()
    rejection_reason = str(data.get("rejection_reason", "None" if rejected == 0 else "Moisture / foreign matter deduction")).strip()

    booking["weighment"] = {
        "status": "Completed",
        "receipt_no": booking["weighment"].get("receipt_no") or f"WR-{booking['mandi_id']}-{datetime.now().strftime('%y%m%d')}-{random.randint(10, 99)}",
        "gross_weight": round(gross, 2),
        "tare_weight": round(tare, 2),
        "net_weight": net_weight,
        "accepted_qty": round(accepted, 2),
        "rejected_qty": round(rejected, 2),
        "rejection_reason": rejection_reason,
        "weighbridge_id": f"WB-{booking['mandi_id']}-01",
    }
    booking["quality"] = {
        "status": "Passed (FAQ)" if accepted > 0 else "Rejected",
        "moisture": round(moisture, 1),
        "foreign_matter": round(foreign_matter, 1),
        "grade": grade,
        "inspector": inspector,
        "remarks": remarks,
    }

    payable = round(accepted * float(booking.get("msp", 0)), 2)
    booking["dbt"]["amount"] = payable
    if stage_index(booking.get("status")) < 3:
        booking["status"] = "Quality Check"

    save_db(db)
    return jsonify({"success": True, "message": "Quality & Weighment saved!", "booking": booking})


# =========================================================
# WEATHER, MANDI ALERTS, SCHEMES, LEGACY DASHBOARD & BIDS
# =========================================================

@app.route("/api/alerts", methods=["GET", "POST"])
def handle_alerts():
    db = load_db()
    if request.method == "POST":
        if not require_admin():
            return jsonify({"success": False, "message": "Mandi Admin login required."}), 401
        data = request.get_json(silent=True) or {}
        new_alert = {
            "id": f"ALT-{random.randint(100, 999)}",
            "type": str(data.get("type", "mandi_schedule")),
            "mandi_id": str(data.get("mandi_id", "ALL")),
            "title": str(data.get("title", "")).strip(),
            "title_hi": str(data.get("title_hi", data.get("title", ""))).strip(),
            "message": str(data.get("message", "")).strip(),
            "priority": str(data.get("priority", "high")),
            "created_at": datetime.now().isoformat(),
        }
        if not new_alert["title"] or not new_alert["message"]:
            return jsonify({"success": False, "message": "Title and message required."}), 400
        db.setdefault("alerts", []).insert(0, new_alert)
        save_db(db)
        return jsonify({"success": True, "alert": new_alert}), 201

    mobile = request.args.get("mobile", "").strip()
    alerts = list(db.get("alerts", []))

    # Add dynamic slot reminders & payment notifications from bookings
    bookings = db.get("bookings", [])
    relevant_bookings = [b for b in bookings if b.get("mobile") == mobile] if mobile else bookings[:5]
    for b in relevant_bookings:
        if b.get("dbt", {}).get("status") == "Paid":
            alerts.append({
                "id": f"PAY-{b['booking_id']}",
                "type": "payment",
                "mandi_id": b.get("mandi_id"),
                "title": f"DBT Credited: ₹{int(b['dbt']['amount']):,} ({b['token']})",
                "title_hi": f"DBT भुगतान सफल: ₹{int(b['dbt']['amount']):,} खाते में जमा",
                "message": f"Ref {b['dbt'].get('ref_no')} credited to A/c ****{b.get('bank_last4', '0000')} for {b.get('crop_name')}.",
                "priority": "success",
                "created_at": b.get("dbt", {}).get("paid_at") or b.get("created_at"),
            })
        elif b.get("status") in {"Booking Confirmed", "Vehicle Arrived", "Quality Check", "Crop Weighment"}:
            alerts.append({
                "id": f"REM-{b['booking_id']}",
                "type": "slot_reminder",
                "mandi_id": b.get("mandi_id"),
                "title": f"Slot Reminder: {b['mandi_name']} ({b['slot']})",
                "title_hi": f"स्लॉट रिमाइंडर: {b['mandi_name']} ({b['date']})",
                "message": f"Token {b['token']} for {b['quantity']} Qtl {b['crop_name']}. Bring Kisan ID & vehicle {b['vehicle_number']}.",
                "priority": "high",
                "created_at": b.get("created_at"),
            })

    weather_cards = []
    for m in db.get("mandis", []):
        w = WEATHER_BY_DISTRICT.get(m.get("district"), WEATHER_BY_DISTRICT["Bikaner"])
        weather_cards.append({
            "mandi_id": m["id"],
            "mandi_name": m["name"],
            "district": m["district"],
            "open_time": m.get("open_time", "08:00 AM - 06:30 PM"),
            **w,
        })

    return jsonify({"success": True, "weather": weather_cards, "alerts": alerts})


@app.route("/api/schemes", methods=["GET"])
def get_schemes():
    db = load_db()
    return jsonify({"success": True, "schemes": db.get("schemes", []), "crops": db.get("crops", [])})


@app.route("/api/dashboard", methods=["GET"])
def dashboard():
    db = load_db()
    bookings = db.get("bookings", [])
    return jsonify({
        "success": True,
        "total_bookings": len(bookings),
        "farmers_benefited": len(set(b.get("mobile") or b.get("aadhaar") for b in bookings if b.get("mobile") or b.get("aadhaar"))),
        "dbt_disbursed": sum(float(b.get("dbt", {}).get("amount", 0)) for b in bookings if b.get("dbt", {}).get("status") == "Paid"),
        "active_tokens": sum(1 for b in bookings if b.get("status") not in ["Payment Processed", "DBT Paid", "Cancelled"]),
    })


@app.route("/api/buyer-bids", methods=["GET", "POST"])
def handle_buyer_bids():
    db = load_db()
    if request.method == "POST":
        data = request.get_json(silent=True) or {}
        new_bid = {
            "id": f"BID-{random.randint(100, 999)}",
            "buyerName": str(data.get("buyerName", "Trader")),
            "crop": str(data.get("crop", "Wheat")),
            "quantityQtl": float(data.get("quantityQtl", 100)),
            "offeredPrice": float(data.get("offeredPrice", 2450)),
            "mandi": str(data.get("mandi", "Bikaner Krishi Mandi")),
            "status": "Active",
        }
        db.setdefault("buyerBids", []).insert(0, new_bid)
        save_db(db)
        return jsonify({"success": True, "message": "Buyer e-Auction Bid Placed!", "bid": new_bid}), 201
    return jsonify({"success": True, "bids": db.get("buyerBids", [])})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"KisanSetu eNAM Server running on port {port}...")
    app.run(host="0.0.0.0", port=port, debug=False)
