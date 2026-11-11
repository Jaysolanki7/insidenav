import os
import uuid
import logging
import sqlite3
from typing import List, Dict, Any, Optional
from app.config import settings
from app.db.jit_ground_floor_seed import JIT_PLAN_NODES, JIT_PLAN_EDGES, JIT_PLAN_ROOMS

logger = logging.getLogger("InsideNavDB")

try:
    from supabase import create_client, Client
    SUPABASE_AVAILABLE = True
except ImportError:
    SUPABASE_AVAILABLE = False
    logger.warning("supabase python package not available, relying on DB engine fallback")

class DatabaseClient:
    def __init__(self):
        self.supabase_url = settings.SUPABASE_URL
        self.supabase_key = settings.SUPABASE_KEY
        self.supabase: Optional[Any] = None
        self.use_supabase = False

        if SUPABASE_AVAILABLE and self.supabase_url and self.supabase_key and "your-supabase" not in self.supabase_url:
            try:
                self.supabase = create_client(self.supabase_url, self.supabase_key)
                self.use_supabase = True
                logger.info("Connected to Supabase database successfully.")
            except Exception as e:
                logger.warning(f"Could not connect to Supabase: {e}. Falling back to SQLite local database.")

        # Local SQLite fallback DB initialized with init.sql schema & seed data
        self.conn = sqlite3.connect(":memory:", check_same_thread=False)
        self.conn.row_factory = sqlite3.Row
        self._init_sqlite_db()

    def _init_sqlite_db(self):
        """Initialize SQLite database with schema matching init.sql and seed data"""
        cursor = self.conn.cursor()
        
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS buildings (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            code TEXT UNIQUE NOT NULL,
            description TEXT,
            total_floors INTEGER DEFAULT 1,
            default_floor INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """)

        cursor.execute("""
        CREATE TABLE IF NOT EXISTS floors (
            id TEXT PRIMARY KEY,
            building_id TEXT NOT NULL,
            floor_number INTEGER NOT NULL,
            floor_name TEXT NOT NULL,
            map_svg_url TEXT,
            width INTEGER DEFAULT 1000,
            height INTEGER DEFAULT 1000,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE
        );
        """)

        cursor.execute("""
        CREATE TABLE IF NOT EXISTS admin_users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'building_admin',
            building_id TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE
        );
        """)

        cursor.execute("""
        CREATE TABLE IF NOT EXISTS navigation_nodes (
            id TEXT PRIMARY KEY,
            floor_id TEXT NOT NULL,
            node_code TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            x REAL NOT NULL,
            y REAL NOT NULL,
            node_type TEXT NOT NULL,
            is_accessible INTEGER DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (floor_id) REFERENCES floors(id) ON DELETE CASCADE
        );
        """)

        cursor.execute("""
        CREATE TABLE IF NOT EXISTS rooms (
            id TEXT PRIMARY KEY,
            building_id TEXT NOT NULL,
            floor_id TEXT NOT NULL,
            node_id TEXT,
            room_number TEXT NOT NULL,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            department TEXT,
            description TEXT,
            x REAL NOT NULL,
            y REAL NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE,
            FOREIGN KEY (floor_id) REFERENCES floors(id) ON DELETE CASCADE
        );
        """)

        cursor.execute("""
        CREATE TABLE IF NOT EXISTS departments (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL UNIQUE,
            code TEXT,
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """)

        cursor.execute("""
        CREATE TABLE IF NOT EXISTS navigation_edges (
            id TEXT PRIMARY KEY,
            floor_id TEXT NOT NULL,
            from_node_id TEXT NOT NULL,
            to_node_id TEXT NOT NULL,
            distance_meters REAL NOT NULL,
            wheelchair_accessible INTEGER DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """)

        # SEED BUILDINGS (J.I.T. College, S.Y.M.D. College, JRY Pharmacy College)
        b_id_a = "11111111-1111-1111-1111-111111111111"
        b_id_b = "55555555-5555-5555-5555-555555555555"
        b_id_symd = "77777777-7777-7777-7777-777777777777"
        b_id_jry = "88888888-8888-8888-8888-888888888888"

        cursor.execute("""
        INSERT OR IGNORE INTO buildings (id, name, code, description, total_floors, default_floor)
        VALUES (?, ?, ?, ?, ?, ?)
        """, (b_id_a, "J.I.T. (COLLEGE BUILDING)", "jit-college-main", "J.N.C.I.T. Khargone - Ground, 1st & 2nd Floor Academic & Administrative Blueprint", 3, 0))

        cursor.execute("""
        INSERT OR IGNORE INTO buildings (id, name, code, description, total_floors, default_floor)
        VALUES (?, ?, ?, ?, ?, ?)
        """, (b_id_symd, "S.Y.M.D. College", "symd-college", "S.Y.M.D. College of Engineering & Technology", 3, 0))

        cursor.execute("""
        INSERT OR IGNORE INTO buildings (id, name, code, description, total_floors, default_floor)
        VALUES (?, ?, ?, ?, ?, ?)
        """, (b_id_jry, "JRY Pharmacy College", "jry-pharmacy-college", "JRY Institute of Pharmaceutical Sciences & Research", 3, 0))

        cursor.execute("""
        INSERT OR IGNORE INTO buildings (id, name, code, description, total_floors, default_floor)
        VALUES (?, ?, ?, ?, ?, ?)
        """, (b_id_b, "XYZ Hospital", "xyz-hospital", "Multi-Specialty Healthcare & Emergency Center housing OPD, ICU, Radiology & Emergency Ward", 2, 0))

        # SEED FLOORS (J.I.T. College: 0, 1, 2)
        f0_a = "22222222-2222-2222-2222-222222222200"
        f1_a = "22222222-2222-2222-2222-222222222201"
        f2_a = "22222222-2222-2222-2222-222222222202"

        cursor.execute("INSERT OR IGNORE INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES (?, ?, ?, ?, ?, ?)", (f0_a, b_id_a, 0, "Ground Floor", 1800, 1000))
        cursor.execute("INSERT OR IGNORE INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES (?, ?, ?, ?, ?, ?)", (f1_a, b_id_a, 1, "First Floor", 1000, 1000))
        cursor.execute("INSERT OR IGNORE INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES (?, ?, ?, ?, ?, ?)", (f2_a, b_id_a, 2, "Second Floor", 1000, 1000))

        # SEED FLOORS (S.Y.M.D. College: 0, 1, 2)
        f0_symd = "77777777-7777-7777-7777-777777777700"
        f1_symd = "77777777-7777-7777-7777-777777777701"
        f2_symd = "77777777-7777-7777-7777-777777777702"
        cursor.execute("INSERT OR IGNORE INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES (?, ?, ?, ?, ?, ?)", (f0_symd, b_id_symd, 0, "Ground Floor", 1000, 1000))
        cursor.execute("INSERT OR IGNORE INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES (?, ?, ?, ?, ?, ?)", (f1_symd, b_id_symd, 1, "First Floor", 1000, 1000))
        cursor.execute("INSERT OR IGNORE INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES (?, ?, ?, ?, ?, ?)", (f2_symd, b_id_symd, 2, "Second Floor", 1000, 1000))

        # SEED FLOORS (JRY Pharmacy College: 0, 1, 2)
        f0_jry = "88888888-8888-8888-8888-888888888800"
        f1_jry = "88888888-8888-8888-8888-888888888801"
        f2_jry = "88888888-8888-8888-8888-888888888802"
        cursor.execute("INSERT OR IGNORE INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES (?, ?, ?, ?, ?, ?)", (f0_jry, b_id_jry, 0, "Ground Floor", 1000, 1000))
        cursor.execute("INSERT OR IGNORE INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES (?, ?, ?, ?, ?, ?)", (f1_jry, b_id_jry, 1, "First Floor", 1000, 1000))
        cursor.execute("INSERT OR IGNORE INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES (?, ?, ?, ?, ?, ?)", (f2_jry, b_id_jry, 2, "Second Floor", 1000, 1000))

        # SEED ADMIN USERS (Building A Admin & Building B Admin)
        cursor.execute("""
        INSERT OR IGNORE INTO admin_users (id, email, password, role, building_id)
        VALUES (?, ?, ?, ?, ?)
        """, ("admin-usr-1", "admin1@abccollege.com", "abcpass123", "building_admin", b_id_a))

        cursor.execute("""
        INSERT OR IGNORE INTO admin_users (id, email, password, role, building_id)
        VALUES (?, ?, ?, ?, ?)
        """, ("admin-usr-2", "admin2@xyzhospital.com", "xyzpass123", "building_admin", b_id_b))

        # SEED FLOORS (Building A: 0, 1, 2 | Building B: 0, 1)
        f0_a = "22222222-2222-2222-2222-222222222200"
        f1_a = "22222222-2222-2222-2222-222222222201"
        f2_a = "22222222-2222-2222-2222-222222222202"

        f0_b = "66666666-6666-6666-6666-666666666600"
        f1_b = "66666666-6666-6666-6666-666666666601"

        cursor.execute("INSERT OR IGNORE INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES (?, ?, ?, ?, ?, ?)", (f0_a, b_id_a, 0, "Ground Floor", 1800, 1000))
        cursor.execute("INSERT OR IGNORE INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES (?, ?, ?, ?, ?, ?)", (f1_a, b_id_a, 1, "First Floor", 1000, 1000))
        cursor.execute("INSERT OR IGNORE INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES (?, ?, ?, ?, ?, ?)", (f2_a, b_id_a, 2, "Second Floor", 1000, 1000))

        cursor.execute("INSERT OR IGNORE INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES (?, ?, ?, ?, ?, ?)", (f0_b, b_id_b, 0, "Ground Floor (OPD & ER)", 1000, 1000))
        cursor.execute("INSERT OR IGNORE INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES (?, ?, ?, ?, ?, ?)", (f1_b, b_id_b, 1, "First Floor (Wards & ICU)", 1000, 1000))

        # SEED DEPARTMENTS
        depts = [
            ("dept-1", "Computer Science", "CSE", "Department of Computer Science & Engineering"),
            ("dept-2", "Electronics", "ECE", "Department of Electronics & Communication Engineering"),
            ("dept-3", "Administration", "ADMIN", "Campus Administrative Wing"),
            ("dept-4", "Medical Services", "MED", "Healthcare & First Aid Services"),
            ("dept-5", "Safety", "SAFE", "Campus Security & Safety"),
            ("dept-6", "General", "GEN", "General Campus Facilities"),
            ("dept-7", "Academic", "ACAD", "Academic Resources & Library"),
            ("dept-8", "Emergency Care", "EMER", "Trauma and Emergency Care"),
            ("dept-9", "Radiology", "RAD", "Diagnostic Imaging & Scans")
        ]
        for d_id, d_name, d_code, d_desc in depts:
            cursor.execute("INSERT OR IGNORE INTO departments (id, name, code, description) VALUES (?, ?, ?, ?)", (d_id, d_name, d_code, d_desc))

        # SEED NODES (Building A - J.I.T. College Building Ground Floor)
        nodes_a = [
            ("NODE_MAIN_ENTRANCE", f0_a, "NODE_MAIN_ENTRANCE", "Main Entrance Gate & Porch", 900.0, 920.0, "entrance", 1),
            ("NODE_PORCH", f0_a, "NODE_PORCH", "Entrance Porch", 900.0, 865.0, "junction", 1),
            ("NODE_ENT_FOYER", f0_a, "NODE_ENT_FOYER", "Entrance Foyer Junction", 900.0, 775.0, "junction", 1),
            ("NODE_RECEPTION", f0_a, "NODE_RECEPTION", "Reception Counter", 860.0, 775.0, "facility", 1),
            ("NODE_PRINCIPAL", f0_a, "NODE_PRINCIPAL", "Principal Cabin Door", 815.0, 715.0, "office", 1),
            ("NODE_SBI_BANK", f0_a, "NODE_SBI_BANK", "S.B.I. Bank Door", 985.0, 715.0, "facility", 1),
            ("NODE_ATRIUM", f0_a, "NODE_ATRIUM", "Central Enatrium Atrium", 900.0, 560.0, "junction", 1),
            ("NODE_MAIN_OFFICE", f0_a, "NODE_MAIN_OFFICE", "Main Office Entrance", 900.0, 460.0, "office", 1),
            ("NODE_B3_NORTH", f0_a, "NODE_B3_NORTH", "North Admin Corridor", 900.0, 390.0, "corridor", 1),
            ("NODE_STAIR_B3_W", f0_a, "NODE_STAIR_B3_W", "West Staircase Entrance", 790.0, 600.0, "stairs", 1),
            ("NODE_STAIR_B3_E", f0_a, "NODE_STAIR_B3_E", "East Staircase Entrance", 1010.0, 600.0, "stairs", 1),

            ("NODE_JUNC_B2_E", f0_a, "NODE_JUNC_B2_E", "Block 2 East Junction", 760.0, 560.0, "junction", 1),
            ("NODE_JUNC_B2_COURT_S", f0_a, "NODE_JUNC_B2_COURT_S", "Block 2 South Corridor", 635.0, 675.0, "corridor", 1),
            ("NODE_JUNC_B2_COURT_N", f0_a, "NODE_JUNC_B2_COURT_N", "Block 2 North Corridor", 635.0, 440.0, "corridor", 1),
            ("NODE_JUNC_B2_W", f0_a, "NODE_JUNC_B2_W", "Block 2 West Corridor", 560.0, 560.0, "junction", 1),

            ("NODE_UG_LAB_1", f0_a, "NODE_UG_LAB_1", "UG LAB-1 Entrance", 535.0, 675.0, "lab", 1),
            ("NODE_UG_LAB_9", f0_a, "NODE_UG_LAB_9", "UG LAB-9 Entrance", 535.0, 440.0, "lab", 1),
            ("NODE_DARK_ROOM", f0_a, "NODE_DARK_ROOM", "Dark Room Door", 530.0, 550.0, "lab", 1),
            ("NODE_HOD_CIVIL", f0_a, "NODE_HOD_CIVIL", "HOD Cabin Civil Door", 580.0, 735.0, "office", 1),
            ("NODE_BANK_2", f0_a, "NODE_BANK_2", "Bank Door", 650.0, 735.0, "facility", 1),
            ("NODE_FACULTY_CIVIL", f0_a, "NODE_FACULTY_CIVIL", "Faculty Civil Door", 720.0, 735.0, "office", 1),
            ("NODE_UG_TR1", f0_a, "NODE_UG_TR1", "UG TR1 Door", 720.0, 630.0, "classroom", 1),
            ("NODE_PG_CR1", f0_a, "NODE_PG_CR1", "PG CR-1 Door", 720.0, 490.0, "classroom", 1),
            ("NODE_FACULTY_RM_2", f0_a, "NODE_FACULTY_RM_2", "Faculty RM 135 Door", 585.0, 410.0, "office", 1),

            ("NODE_JUNC_B1_E", f0_a, "NODE_JUNC_B1_E", "Block 1 East Junction", 445.0, 560.0, "junction", 1),
            ("NODE_JUNC_B1_COURT_S", f0_a, "NODE_JUNC_B1_COURT_S", "Block 1 South Corridor", 330.0, 675.0, "corridor", 1),
            ("NODE_JUNC_B1_COURT_N", f0_a, "NODE_JUNC_B1_COURT_N", "Block 1 North Corridor", 330.0, 440.0, "corridor", 1),
            ("NODE_JUNC_B1_W", f0_a, "NODE_JUNC_B1_W", "Block 1 Lab Corridor Junction", 200.0, 560.0, "junction", 1),

            ("NODE_UG_CR_1", f0_a, "NODE_UG_CR_1", "UG CR-1 Door", 380.0, 675.0, "classroom", 1),
            ("NODE_UG_CR_2", f0_a, "NODE_UG_CR_2", "UG CR-2 Door", 280.0, 675.0, "classroom", 1),
            ("NODE_UG_CR_4", f0_a, "NODE_UG_CR_4", "UG CR-4 Door", 280.0, 440.0, "classroom", 1),
            ("NODE_UG_CR_5", f0_a, "NODE_UG_CR_5", "UG CR-5 Door", 380.0, 440.0, "classroom", 1),

            ("NODE_LAB_STRIP_825", f0_a, "NODE_LAB_STRIP_825", "Lab Corridor South End", 200.0, 825.0, "corridor", 1),
            ("NODE_GIRLS_COMMON", f0_a, "NODE_GIRLS_COMMON", "Girls Common Room Door", 180.0, 825.0, "facility", 1),
            ("NODE_LAB_STRIP_745", f0_a, "NODE_LAB_STRIP_745", "Lab Corridor (UG LAB-2)", 200.0, 745.0, "corridor", 1),
            ("NODE_UG_LAB_2", f0_a, "NODE_UG_LAB_2", "UG LAB-2 Door", 180.0, 745.0, "lab", 1),
            ("NODE_LAB_STRIP_665", f0_a, "NODE_LAB_STRIP_665", "Lab Corridor (UG LAB-3)", 200.0, 665.0, "corridor", 1),
            ("NODE_UG_LAB_3", f0_a, "NODE_UG_LAB_3", "UG LAB-3 Door", 180.0, 665.0, "lab", 1),
            ("NODE_LAB_STRIP_585", f0_a, "NODE_LAB_STRIP_585", "Lab Corridor (UG LAB-4)", 200.0, 585.0, "corridor", 1),
            ("NODE_UG_LAB_4", f0_a, "NODE_UG_LAB_4", "UG LAB-4 Door", 180.0, 585.0, "lab", 1),
            ("NODE_LAB_STRIP_505", f0_a, "NODE_LAB_STRIP_505", "Lab Corridor (UG LAB-5)", 200.0, 505.0, "corridor", 1),
            ("NODE_UG_LAB_5", f0_a, "NODE_UG_LAB_5", "UG LAB-5 Door", 180.0, 505.0, "lab", 1),
            ("NODE_LAB_STRIP_425", f0_a, "NODE_LAB_STRIP_425", "Lab Corridor (Chemistry Lab)", 200.0, 425.0, "corridor", 1),
            ("NODE_CHEM_LAB_6", f0_a, "NODE_CHEM_LAB_6", "Chemistry Lab-6 Door", 180.0, 425.0, "lab", 1),
            ("NODE_LAB_STRIP_345", f0_a, "NODE_LAB_STRIP_345", "Lab Corridor (Physics Lab)", 200.0, 345.0, "corridor", 1),
            ("NODE_PHYSICS_LAB_7", f0_a, "NODE_PHYSICS_LAB_7", "Physics Lab-7 Door", 180.0, 345.0, "lab", 1),
            ("NODE_LAB_STRIP_260", f0_a, "NODE_LAB_STRIP_260", "NW Wing Transition Junction", 200.0, 260.0, "junction", 1),

            ("NODE_NW_CORR_110", f0_a, "NODE_NW_CORR_110", "NW Corridor West End", 110.0, 180.0, "corridor", 1),
            ("NODE_PG_LAB_1", f0_a, "NODE_PG_LAB_1", "PG LAB-1 Door", 110.0, 165.0, "lab", 1),
            ("NODE_NW_CORR_210", f0_a, "NODE_NW_CORR_210", "NW Corridor (UG LAB-8)", 210.0, 180.0, "junction", 1),
            ("NODE_UG_LAB_8", f0_a, "NODE_UG_LAB_8", "UG LAB-8 Door", 210.0, 165.0, "lab", 1),
            ("NODE_PG_TR_1", f0_a, "NODE_PG_TR_1", "PG TR 1 Door", 200.0, 195.0, "classroom", 1),
            ("NODE_NW_CORR_300", f0_a, "NODE_NW_CORR_300", "NW Corridor (UG CR-3)", 300.0, 180.0, "junction", 1),
            ("NODE_UG_CR_3", f0_a, "NODE_UG_CR_3", "UG CR-3 Door", 300.0, 165.0, "classroom", 1),
            ("NODE_LANG_LAB", f0_a, "NODE_LANG_LAB", "Language Lab Door", 300.0, 195.0, "lab", 1),
            ("NODE_NW_CORR_395", f0_a, "NODE_NW_CORR_395", "NW Corridor (Diploma Lab 1)", 395.0, 180.0, "junction", 1),
            ("NODE_DIP_LAB_1", f0_a, "NODE_DIP_LAB_1", "Diploma Lab 1 Door", 395.0, 165.0, "lab", 1),
            ("NODE_UG_SEM_2", f0_a, "NODE_UG_SEM_2", "UG Seminar Hall-2 Door", 420.0, 195.0, "facility", 1),
            ("NODE_NW_CORR_495", f0_a, "NODE_NW_CORR_495", "NW Corridor East End", 495.0, 180.0, "junction", 1),
            ("NODE_DIP_SEM_1", f0_a, "NODE_DIP_SEM_1", "Diploma Seminar Hall-1 Door", 495.0, 165.0, "facility", 1),

            ("NODE_JUNC_B4_W", f0_a, "NODE_JUNC_B4_W", "Block 4 West Junction", 1040.0, 560.0, "junction", 1),
            ("NODE_JUNC_B4_COURT_N", f0_a, "NODE_JUNC_B4_COURT_N", "Block 4 North Corridor", 1210.0, 500.0, "corridor", 1),
            ("NODE_JUNC_B4_COURT_S", f0_a, "NODE_JUNC_B4_COURT_S", "Block 4 South Corridor", 1210.0, 720.0, "corridor", 1),
            ("NODE_JUNC_B4_E", f0_a, "NODE_JUNC_B4_E", "Block 4 East Junction", 1360.0, 560.0, "junction", 1),

            ("NODE_UG_TR3", f0_a, "NODE_UG_TR3", "UG TR-3 Door", 1065.0, 560.0, "classroom", 1),
            ("NODE_TPO_164", f0_a, "NODE_TPO_164", "T.P.O. Office Door", 1130.0, 560.0, "office", 1),
            ("NODE_TPO_165", f0_a, "NODE_TPO_165", "T.P.O. Cabin Door", 1180.0, 560.0, "office", 1),
            ("NODE_BOARD_ROOM", f0_a, "NODE_BOARD_ROOM", "Board Room Door", 1115.0, 500.0, "office", 1),
            ("NODE_AUDI_HALL", f0_a, "NODE_AUDI_HALL", "Audi. Hall Entrance", 1220.0, 400.0, "facility", 1),
            ("NODE_GIRLS_TOILET", f0_a, "NODE_GIRLS_TOILET", "Girl's Toilet Door", 1120.0, 720.0, "facility", 1),
            ("NODE_BOYS_TOILET", f0_a, "NODE_BOYS_TOILET", "Boy's Toilet Door", 1195.0, 720.0, "facility", 1),
            ("NODE_FACULTY_SEATING", f0_a, "NODE_FACULTY_SEATING", "Faculty Seating Area Door", 1290.0, 720.0, "office", 1),

            ("NODE_JUNC_B5_MAIN", f0_a, "NODE_JUNC_B5_MAIN", "Block 5 Main Corridor", 1515.0, 560.0, "junction", 1),
            ("NODE_ROOM_148", f0_a, "NODE_ROOM_148", "Class Room 148 Door", 1475.0, 500.0, "classroom", 1),
            ("NODE_ROOM_149", f0_a, "NODE_ROOM_149", "Class Room 149 Door", 1565.0, 500.0, "classroom", 1),
            ("NODE_ROOM_156", f0_a, "NODE_ROOM_156", "Class Room 156 Door", 1475.0, 620.0, "classroom", 1),
            ("NODE_ROOM_155", f0_a, "NODE_ROOM_155", "Class Room 155 Door", 1565.0, 620.0, "classroom", 1),

            ("NODE_JUNC_B5_E", f0_a, "NODE_JUNC_B5_E", "Block 5 East Wing Corridor", 1630.0, 560.0, "junction", 1),
            ("NODE_B5_WING_350", f0_a, "NODE_B5_WING_350", "East Wing Corridor (North)", 1630.0, 350.0, "corridor", 1),
            ("NODE_ROOM_150A", f0_a, "NODE_ROOM_150A", "Room 150 A Door", 1650.0, 350.0, "classroom", 1),
            ("NODE_B5_WING_430", f0_a, "NODE_B5_WING_430", "East Wing Corridor (Mid-North)", 1630.0, 430.0, "corridor", 1),
            ("NODE_ROOM_151A", f0_a, "NODE_ROOM_151A", "Room 151 A Door", 1650.0, 430.0, "classroom", 1),
            ("NODE_ROOM_152", f0_a, "NODE_ROOM_152", "Room 152 Door", 1650.0, 550.0, "classroom", 1),
            ("NODE_B5_WING_660", f0_a, "NODE_B5_WING_660", "East Wing Corridor (South)", 1630.0, 660.0, "corridor", 1),
            ("NODE_ROOM_154", f0_a, "NODE_ROOM_154", "Room 154 Door", 1650.0, 660.0, "classroom", 1),
        ]
        for n in nodes_a:
            cursor.execute("INSERT OR IGNORE INTO navigation_nodes (id, floor_id, node_code, name, x, y, node_type, is_accessible) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", n)

        # SEED NODES (Building B - XYZ Hospital)
        nodes_b = [
            ("77777777-7777-7777-7777-777777777001", f0_b, "NODE_HOSP_ENTRANCE", "Hospital Main Gate Entrance", 150.0, 850.0, "entrance", 1),
            ("77777777-7777-7777-7777-777777777002", f0_b, "NODE_ER_WARD", "Emergency Trauma Ward", 300.0, 850.0, "emergency", 1),
            ("77777777-7777-7777-7777-777777777003", f0_b, "NODE_OPD_RECEPTION", "OPD Registration Desk", 250.0, 300.0, "facility", 1),
            ("77777777-7777-7777-7777-777777777004", f0_b, "NODE_RADIOLOGY", "Radiology & MRI Scan Lab", 700.0, 300.0, "lab", 1),
            ("77777777-7777-7777-7777-777777777101", f1_b, "NODE_ICU_DEPT", "Intensive Care Unit (ICU)", 500.0, 300.0, "facility", 1),
        ]
        for n in nodes_b:
            cursor.execute("INSERT OR IGNORE INTO navigation_nodes (id, floor_id, node_code, name, x, y, node_type, is_accessible) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", n)

        # SEED ROOMS (Building A - J.I.T. Ground Floor Plan)
        jit_gf_rooms = [
            ("r-101", "101", "Main Entrance Porch & Foyer", "entrance", "Administration", "Main Entrance Porch (5.90M) & Foyer", 500.0, 900.0),
            ("r-102", "102", "Principal Cabin", "office", "Principal", "Principal Cabin (6.43 x 5.1)", 430.0, 640.0),
            ("r-167", "167", "S.B.I. Bank", "facility", "Administration", "S.B.I. Bank Branch (6.43 x 5.1)", 570.0, 640.0),
            ("r-141", "141", "Main Office", "office", "Administration", "Main Central Administrative Office (8.0M Wide, 209 Sqm)", 500.0, 390.0),
            ("r-atrium", "ATRIUM", "Enatrium (11.20M Dia)", "facility", "General", "Central Circular Enatrium (11.20M Diameter)", 500.0, 520.0),
            ("r-122", "122", "PG LAB-1", "lab", "Engineering", "PG Lab-1 (7.70 x 9.0)", 80.0, 90.0),
            ("r-123", "123", "Faculty Seating 123", "office", "Academic", "Faculty Seating (3.3 x 9.0)", 150.0, 90.0),
            ("r-124", "124", "UG LAB-8", "lab", "Engineering", "UG Lab-8 (7.7 x 9.0)", 215.0, 90.0),
            ("r-124a", "124 A", "Faculty Seating 124A", "office", "Academic", "Faculty Seating (3.3 x 9.0)", 275.0, 90.0),
            ("r-125", "125", "UG TR-2", "classroom", "Academic", "UG TR-2 (3.70 x 9.0)", 335.0, 90.0),
            ("r-125a", "125 A", "Faculty Seating 125A", "office", "Academic", "Faculty Seating (3.3 x 9.0)", 395.0, 90.0),
            ("r-126", "126", "UG CR-3", "classroom", "Academic", "UG CR-3 (7.40 x 9.0)", 460.0, 90.0),
            ("r-126a", "126 A", "PG TR-1", "classroom", "Academic", "PG TR-1 (10.2 x 10.4)", 535.0, 90.0),
            ("r-127", "127", "Diploma Lab 1", "lab", "Diploma", "Diploma Lab 1 (11.0 x 9.0)", 615.0, 90.0),
            ("r-128", "128", "Dip Seminar Hall-1", "facility", "Diploma", "Diploma Seminar Hall-1 (14.80 x 9.00)", 705.0, 90.0),
            ("r-129", "129", "UG Seminar Hall-2", "facility", "Academic", "UG Seminar Hall-2 (14.80 x 10.40)", 810.0, 90.0),
            ("r-130", "130", "Language Lab", "lab", "General", "Language Lab (10.2 x 10.4)", 270.0, 175.0),
            ("r-121", "121", "Girls Common Room", "facility", "General", "Girls Common Room (10.0 x 4.0)", 135.0, 175.0),
            ("r-120", "120", "Physics Lab-7", "lab", "Physics", "(Physics) Lab-7 (10.0 x 8.0)", 80.0, 240.0),
            ("r-119", "119", "Chemistry Lab-6", "lab", "Chemistry", "(Chemistry) Lab-6 (10.0 x 8.0)", 80.0, 310.0),
            ("r-118", "118", "UG LAB-5", "lab", "Engineering", "UG Lab-5 (10.0 x 8.0)", 80.0, 380.0),
            ("r-117", "117", "UG LAB-4", "lab", "Engineering", "UG Lab-4 (10.0 x 8.0)", 80.0, 450.0),
            ("r-116", "116", "UG LAB-3", "lab", "Engineering", "UG Lab-3 (10.0 x 8.0)", 80.0, 520.0),
            ("r-115", "115", "UG LAB-2", "lab", "Engineering", "UG Lab-2 (10.0 x 8.0)", 80.0, 590.0),
            ("r-111", "111", "UG LAB-1", "lab", "Engineering", "UG Lab-1 (6.0 x 12.45)", 80.0, 675.0),
            ("r-134", "134", "UG LAB-9", "lab", "Engineering", "UG Lab-9 (6.0 x 12.45)", 210.0, 240.0),
            ("r-133", "133", "Dark Room", "lab", "Physics", "Dark Room (3.6 x 4)", 210.0, 310.0),
            ("r-132", "132", "UG CR-5", "classroom", "Academic", "UG CR-5 (10.0 x 6.7)", 210.0, 370.0),
            ("r-131", "131", "UG CR-4", "classroom", "Academic", "UG CR-4 (10.0 x 6.70)", 210.0, 430.0),
            ("r-114", "114", "UG CR-2", "classroom", "Academic", "UG CR-2 (10.0 x 6.70)", 210.0, 490.0),
            ("r-113", "113", "UG CR-1", "classroom", "Academic", "UG CR-1 (10.0 x 6.70)", 210.0, 550.0),
            ("r-135", "135", "Faculty Rm 135", "office", "Academic", "Faculty Room (6.1 x 4.0)", 280.0, 240.0),
            ("r-136", "136", "Faculty Rm 136", "office", "Academic", "Faculty Room (6.1 x 4.0)", 340.0, 240.0),
            ("r-137", "137", "Faculty Rm 137", "office", "Academic", "Faculty Room (3 x 4)", 395.0, 240.0),
            ("r-138", "138", "Faculty Rm 138", "office", "Academic", "Faculty Room (4 x 3)", 440.0, 240.0),
            ("r-139", "139", "PG CR-1", "classroom", "Academic", "PG CR-1 (6.0 x 9.2)", 300.0, 305.0),
            ("r-140", "140", "A/C & Trust Office", "office", "Administration", "A/C Office & Trust Office (4 x 6)", 380.0, 305.0),
            ("r-110", "110", "HOD Cabin Civil", "office", "Civil", "HOD Cabin Civil (6.1 x 4.0)", 280.0, 755.0),
            ("r-109", "109", "Bank", "facility", "Administration", "Bank (6.1 x 4.0)", 345.0, 755.0),
            ("r-108", "108", "Faculty Civil 108", "office", "Civil", "Faculty Civil (3 x 4)", 400.0, 755.0),
            ("r-107", "107", "Faculty Civil 107", "office", "Civil", "Faculty Civil (4 x 3)", 445.0, 755.0),
            ("r-106", "106", "Faculty Civil 106", "office", "Civil", "Faculty Civil (2.9 x 3.0)", 490.0, 755.0),
            ("r-105", "105", "UG TR1", "classroom", "Academic", "UG TR1 (6.0 x 9.2)", 300.0, 680.0),
            ("r-104", "104", "Trust Office 104", "office", "Administration", "Trust Office (4 x 6 / 3.0 x 3.0)", 380.0, 680.0),
            ("r-142", "142", "UG TR-3", "classroom", "Academic", "UG TR-3 (7.20 x 6.50)", 625.0, 305.0),
            ("r-143", "143", "Board Room", "facility", "Administration", "Board Room (10.20 x 6.0)", 680.0, 375.0),
            ("r-145", "145", "Audi. Hall", "facility", "Auditorium", "Audi Hall (26.0 x 9.10, 180 Capacity)", 780.0, 240.0),
            ("r-166", "166", "Girl's & Boy's Toilet", "facility", "General", "Girl's & Boy's Toilet (4.5 x 3.15)", 620.0, 520.0),
            ("r-165", "165", "T.P.O. Office 165", "office", "Placement", "T.P.O. Office (4 x 6)", 695.0, 520.0),
            ("r-165a", "165A", "T.P.O. Office 165A", "office", "Placement", "T.P.O. Office (3 x 3)", 740.0, 520.0),
            ("r-164", "164", "T.P.O. Office 164", "office", "Placement", "T.P.O. Office (4 x 6)", 785.0, 520.0),
            ("r-159", "159", "Toilet Block", "facility", "General", "Toilets & Urinals Block", 700.0, 755.0),
            ("r-146", "146", "Class Room 146", "classroom", "Academic", "Class Room 146", 860.0, 310.0),
            ("r-147", "147", "Class Room 147", "classroom", "Academic", "Class Room 147", 860.0, 375.0),
            ("r-148", "148", "Class Room 148", "classroom", "Academic", "Class Room 148", 860.0, 440.0),
            ("r-149", "149", "Class Room 149", "classroom", "Academic", "Class Room 149", 860.0, 505.0),
            ("r-150a", "150 A", "Class Room 150 A", "classroom", "Academic", "Class Room 150 A", 945.0, 200.0),
            ("r-151a", "151 A", "Class Room 151 A", "classroom", "Academic", "Class Room 151 A", 945.0, 290.0),
            ("r-152", "152", "Class Room 152", "classroom", "Academic", "Class Room 152", 945.0, 430.0),
            ("r-154", "154", "Class Room 154", "classroom", "Academic", "Class Room 154", 945.0, 640.0),
            ("r-155", "155", "Class Room 155", "classroom", "Academic", "Class Room 155", 860.0, 675.0),
            ("r-156", "156", "Class Room 156", "classroom", "Academic", "Class Room 156", 860.0, 610.0),
            ("r-157", "157", "Class Room 157", "classroom", "Academic", "Class Room 157", 860.0, 545.0),
        ]

        for r_id, r_num, r_name, r_cat, r_dept, r_desc, rx, ry in jit_gf_rooms:
            n_id = f"node-{r_id}"
            cursor.execute("""
            INSERT OR IGNORE INTO navigation_nodes (id, floor_id, node_code, name, x, y, node_type, is_accessible)
            VALUES (?, ?, ?, ?, ?, ?, ?, 1)
            """, (n_id, f0_a, f"NODE_{r_num.replace(' ', '_')}", r_name, rx, ry, r_cat))

            cursor.execute("""
            INSERT OR IGNORE INTO rooms (id, building_id, floor_id, node_id, room_number, name, category, department, description, x, y)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (r_id, b_id_a, f0_a, n_id, r_num, r_name, r_cat, r_dept, r_desc, rx, ry))

        # SEED ROOMS (Building B - XYZ Hospital)
        seed_rooms_b = [
            ("88888888-8888-8888-8888-888888888001", b_id_b, f0_b, "77777777-7777-7777-7777-777777777001", "ENT-HOSP", "Hospital Main Gate Entrance", "entrance", "General", "Primary hospital reception and triage desk", 150.0, 850.0),
            ("88888888-8888-8888-8888-888888888002", b_id_b, f0_b, "77777777-7777-7777-7777-777777777002", "ER-01", "Emergency Trauma Ward", "emergency", "Emergency Care", "24x7 Critical Care Emergency Trauma Unit", 300.0, 850.0),
            ("88888888-8888-8888-8888-888888888003", b_id_b, f0_b, "77777777-7777-7777-7777-777777777003", "OPD-101", "OPD Registration Desk", "facility", "Administration", "Out-Patient Department Doctor Appointment Desk", 250.0, 300.0),
            ("88888888-8888-8888-8888-888888888004", b_id_b, f0_b, "77777777-7777-7777-7777-777777777004", "RAD-01", "Radiology & MRI Scan Lab", "lab", "Radiology", "Diagnostic CT Scan, MRI & X-Ray Imaging Center", 700.0, 300.0),
            ("88888888-8888-8888-8888-888888888101", b_id_b, f1_b, "77777777-7777-7777-7777-777777777101", "ICU-201", "Intensive Care Unit (ICU)", "facility", "Emergency Care", "Advanced ICU Wards and Surgical Recovery Center", 500.0, 300.0),
        ]
        for r in seed_rooms_b:
            cursor.execute("INSERT OR IGNORE INTO rooms (id, building_id, floor_id, node_id, room_number, name, category, department, description, x, y) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", r)

        # SEED EDGES (Building A - J.I.T. College Building Ground Floor Corridor Walkways)
        jit_corridor_edges = [
            ("NODE_MAIN_ENTRANCE", "NODE_PORCH", 5.5, 1),
            ("NODE_PORCH", "NODE_ENT_FOYER", 9.0, 1),
            ("NODE_ENT_FOYER", "NODE_RECEPTION", 4.0, 1),
            ("NODE_ENT_FOYER", "NODE_PRINCIPAL", 10.5, 1),
            ("NODE_ENT_FOYER", "NODE_SBI_BANK", 10.5, 1),
            ("NODE_ENT_FOYER", "NODE_ATRIUM", 21.5, 1),
            ("NODE_ATRIUM", "NODE_MAIN_OFFICE", 10.0, 1),
            ("NODE_MAIN_OFFICE", "NODE_B3_NORTH", 7.0, 1),
            ("NODE_ATRIUM", "NODE_STAIR_B3_W", 11.5, 1),
            ("NODE_ATRIUM", "NODE_STAIR_B3_E", 11.5, 1),

            ("NODE_ATRIUM", "NODE_JUNC_B2_E", 14.0, 1),
            ("NODE_JUNC_B2_E", "NODE_JUNC_B2_COURT_S", 17.0, 1),
            ("NODE_JUNC_B2_E", "NODE_JUNC_B2_COURT_N", 17.0, 1),
            ("NODE_JUNC_B2_COURT_S", "NODE_JUNC_B2_W", 14.0, 1),
            ("NODE_JUNC_B2_COURT_N", "NODE_JUNC_B2_W", 14.0, 1),

            ("NODE_JUNC_B2_W", "NODE_DARK_ROOM", 3.5, 1),
            ("NODE_JUNC_B2_COURT_S", "NODE_UG_LAB_1", 10.0, 1),
            ("NODE_JUNC_B2_COURT_S", "NODE_HOD_CIVIL", 8.0, 1),
            ("NODE_JUNC_B2_COURT_S", "NODE_BANK_2", 6.5, 1),
            ("NODE_JUNC_B2_COURT_S", "NODE_FACULTY_CIVIL", 10.5, 1),
            ("NODE_JUNC_B2_COURT_S", "NODE_UG_TR1", 9.5, 1),
            ("NODE_JUNC_B2_COURT_N", "NODE_UG_LAB_9", 10.0, 1),
            ("NODE_JUNC_B2_COURT_N", "NODE_PG_CR1", 10.0, 1),
            ("NODE_JUNC_B2_COURT_N", "NODE_FACULTY_RM_2", 6.0, 1),

            ("NODE_JUNC_B2_W", "NODE_JUNC_B1_E", 11.5, 1),
            ("NODE_JUNC_B1_E", "NODE_JUNC_B1_COURT_S", 16.5, 1),
            ("NODE_JUNC_B1_E", "NODE_JUNC_B1_COURT_N", 16.5, 1),
            ("NODE_JUNC_B1_COURT_S", "NODE_JUNC_B1_W", 17.0, 1),
            ("NODE_JUNC_B1_COURT_N", "NODE_JUNC_B1_W", 17.0, 1),

            ("NODE_JUNC_B1_COURT_S", "NODE_UG_CR_1", 6.0, 1),
            ("NODE_JUNC_B1_COURT_S", "NODE_UG_CR_2", 6.0, 1),
            ("NODE_JUNC_B1_COURT_N", "NODE_UG_CR_4", 6.0, 1),
            ("NODE_JUNC_B1_COURT_N", "NODE_UG_CR_5", 6.0, 1),

            ("NODE_JUNC_B1_W", "NODE_LAB_STRIP_585", 2.5, 1),
            ("NODE_JUNC_B1_W", "NODE_LAB_STRIP_505", 5.5, 1),
            ("NODE_LAB_STRIP_825", "NODE_LAB_STRIP_745", 8.0, 1),
            ("NODE_LAB_STRIP_745", "NODE_LAB_STRIP_665", 8.0, 1),
            ("NODE_LAB_STRIP_665", "NODE_LAB_STRIP_585", 8.0, 1),
            ("NODE_LAB_STRIP_585", "NODE_LAB_STRIP_505", 8.0, 1),
            ("NODE_LAB_STRIP_505", "NODE_LAB_STRIP_425", 8.0, 1),
            ("NODE_LAB_STRIP_425", "NODE_LAB_STRIP_345", 8.0, 1),
            ("NODE_LAB_STRIP_345", "NODE_LAB_STRIP_260", 8.5, 1),

            ("NODE_LAB_STRIP_825", "NODE_GIRLS_COMMON", 2.0, 1),
            ("NODE_LAB_STRIP_745", "NODE_UG_LAB_2", 2.0, 1),
            ("NODE_LAB_STRIP_665", "NODE_UG_LAB_3", 2.0, 1),
            ("NODE_LAB_STRIP_585", "NODE_UG_LAB_4", 2.0, 1),
            ("NODE_LAB_STRIP_505", "NODE_UG_LAB_5", 2.0, 1),
            ("NODE_LAB_STRIP_425", "NODE_CHEM_LAB_6", 2.0, 1),
            ("NODE_LAB_STRIP_345", "NODE_PHYSICS_LAB_7", 2.0, 1),

            ("NODE_LAB_STRIP_260", "NODE_NW_CORR_210", 8.0, 1),
            ("NODE_NW_CORR_110", "NODE_NW_CORR_210", 10.0, 1),
            ("NODE_NW_CORR_210", "NODE_NW_CORR_300", 9.0, 1),
            ("NODE_NW_CORR_300", "NODE_NW_CORR_395", 9.5, 1),
            ("NODE_NW_CORR_395", "NODE_NW_CORR_495", 10.0, 1),

            ("NODE_NW_CORR_110", "NODE_PG_LAB_1", 1.8, 1),
            ("NODE_NW_CORR_210", "NODE_UG_LAB_8", 1.8, 1),
            ("NODE_NW_CORR_210", "NODE_PG_TR_1", 1.8, 1),
            ("NODE_NW_CORR_300", "NODE_UG_CR_3", 1.8, 1),
            ("NODE_NW_CORR_300", "NODE_LANG_LAB", 1.8, 1),
            ("NODE_NW_CORR_395", "NODE_DIP_LAB_1", 1.8, 1),
            ("NODE_NW_CORR_395", "NODE_UG_SEM_2", 1.8, 1),
            ("NODE_NW_CORR_495", "NODE_DIP_SEM_1", 1.8, 1),

            ("NODE_ATRIUM", "NODE_JUNC_B4_W", 14.0, 1),
            ("NODE_JUNC_B4_W", "NODE_UG_TR3", 3.0, 1),
            ("NODE_JUNC_B4_W", "NODE_TPO_164", 9.0, 1),
            ("NODE_JUNC_B4_W", "NODE_TPO_165", 14.0, 1),
            ("NODE_JUNC_B4_W", "NODE_JUNC_B4_COURT_N", 18.0, 1),
            ("NODE_JUNC_B4_W", "NODE_JUNC_B4_COURT_S", 22.0, 1),
            ("NODE_JUNC_B4_COURT_N", "NODE_BOARD_ROOM", 9.5, 1),
            ("NODE_JUNC_B4_COURT_N", "NODE_AUDI_HALL", 10.0, 1),
            ("NODE_JUNC_B4_COURT_N", "NODE_JUNC_B4_E", 16.5, 1),
            ("NODE_JUNC_B4_COURT_S", "NODE_JUNC_B4_E", 17.5, 1),
            ("NODE_JUNC_B4_COURT_S", "NODE_GIRLS_TOILET", 9.0, 1),
            ("NODE_JUNC_B4_COURT_S", "NODE_BOYS_TOILET", 3.0, 1),
            ("NODE_JUNC_B4_COURT_S", "NODE_FACULTY_SEATING", 9.5, 1),

            ("NODE_JUNC_B4_E", "NODE_JUNC_B5_MAIN", 15.5, 1),
            ("NODE_JUNC_B5_MAIN", "NODE_ROOM_148", 7.5, 1),
            ("NODE_JUNC_B5_MAIN", "NODE_ROOM_149", 7.5, 1),
            ("NODE_JUNC_B5_MAIN", "NODE_ROOM_156", 8.0, 1),
            ("NODE_JUNC_B5_MAIN", "NODE_ROOM_155", 8.0, 1),
            ("NODE_JUNC_B5_MAIN", "NODE_JUNC_B5_E", 11.5, 1),

            ("NODE_JUNC_B5_E", "NODE_B5_WING_430", 13.0, 1),
            ("NODE_B5_WING_430", "NODE_B5_WING_350", 8.0, 1),
            ("NODE_JUNC_B5_E", "NODE_B5_WING_660", 10.0, 1),
            ("NODE_B5_WING_350", "NODE_ROOM_150A", 2.0, 1),
            ("NODE_B5_WING_430", "NODE_ROOM_151A", 2.0, 1),
            ("NODE_JUNC_B5_E", "NODE_ROOM_152", 2.0, 1),
            ("NODE_B5_WING_660", "NODE_ROOM_154", 2.0, 1),
        ]
        for idx, (from_n, to_n, dist, acc) in enumerate(jit_corridor_edges):
            e_id = f"e-jit-gf-{idx}"
            cursor.execute("INSERT OR IGNORE INTO navigation_edges (id, floor_id, from_node_id, to_node_id, distance_meters, wheelchair_accessible) VALUES (?, ?, ?, ?, ?, ?)",
                           (e_id, f0_a, from_n, to_n, dist, acc))

        # SEED EDGES (Building B)
        edges_b = [
            ("eb-1", f0_b, "77777777-7777-7777-7777-777777777001", "77777777-7777-7777-7777-777777777002", 20.0, 1),
            ("eb-2", f0_b, "77777777-7777-7777-7777-777777777001", "77777777-7777-7777-7777-777777777003", 25.0, 1),
            ("eb-3", f0_b, "77777777-7777-7777-7777-777777777003", "77777777-7777-7777-7777-777777777004", 30.0, 1),
        ]
        for e in edges_b:
            cursor.execute("INSERT OR IGNORE INTO navigation_edges (id, floor_id, from_node_id, to_node_id, distance_meters, wheelchair_accessible) VALUES (?, ?, ?, ?, ?, ?)", e)

        self._sync_jit_ground_floor_plan(cursor, f0_a, b_id_a)

        self.conn.commit()

    def _sync_jit_ground_floor_plan(self, cursor, floor_id: str, building_id: str) -> None:
        """Align the JIT ground-floor graph with the rendered plan.

        The original demo seed used an 1800x1000 sketch coordinate space. The map
        now renders drawing JIT/P/2 in its own PDF display space, so corridor
        nodes, corridor edges and room anchor points are refreshed from the
        generated plan seed. Other buildings, floors and admin-created rooms are
        left untouched.
        """
        plan_ids = {n["id"] for n in JIT_PLAN_NODES}

        for node in JIT_PLAN_NODES:
            cursor.execute(
                "INSERT OR REPLACE INTO navigation_nodes "
                "(id, floor_id, node_code, name, x, y, node_type, is_accessible) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, 1)",
                (node["id"], floor_id, node["id"], node["name"], node["x"], node["y"], node["type"]),
            )

        # Room anchors use the drawing's own label positions from the plan.
        for room in JIT_PLAN_ROOMS:
            cursor.execute(
                "UPDATE rooms SET x = ?, y = ?, node_id = ? WHERE room_number = ? AND floor_id = ?",
                (room["x"], room["y"], room["door_node"], room["number"], floor_id),
            )

        # Rebuild the seeded corridor graph for this floor only.
        cursor.execute("DELETE FROM navigation_edges WHERE floor_id = ?", (floor_id,))
        for idx, (from_n, to_n, dist) in enumerate(JIT_PLAN_EDGES):
            cursor.execute(
                "INSERT OR REPLACE INTO navigation_edges "
                "(id, floor_id, from_node_id, to_node_id, distance_meters, wheelchair_accessible) "
                "VALUES (?, ?, ?, ?, ?, 1)",
                (f"e-jit-plan-{idx}", floor_id, from_n, to_n, dist),
            )

        # Remove superseded sketch nodes so no stale geometry is served.
        cursor.execute("SELECT id FROM navigation_nodes WHERE floor_id = ?", (floor_id,))
        for (node_id,) in cursor.fetchall():
            if node_id.startswith("NODE_") and node_id not in plan_ids:
                cursor.execute("DELETE FROM navigation_nodes WHERE id = ?", (node_id,))

    # ================= ADMIN AUTHENTICATION =================
    def authenticate_admin(self, email: str, password: str) -> Optional[Dict[str, Any]]:
        if self.use_supabase:
            try:
                res = self.supabase.table("admin_users").select("*, buildings(name, code)").eq("email", email.lower().strip()).execute()
                if res.data:
                    u = res.data[0]
                    if u["password"] == password:
                        b_info = u.get("buildings") or {}
                        return {
                            "id": u["id"],
                            "email": u["email"],
                            "role": u["role"],
                            "building_id": u["building_id"],
                            "building_name": b_info.get("name") or "Assigned Building",
                            "building_code": b_info.get("code") or "building"
                        }
            except Exception as e:
                logger.error(f"Supabase authenticate_admin error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("""
        SELECT a.*, b.name as building_name, b.code as building_code
        FROM admin_users a
        LEFT JOIN buildings b ON a.building_id = b.id
        WHERE LOWER(a.email) = LOWER(?)
        """, (email.strip(),))
        row = cursor.fetchone()
        if row and row["password"] == password:
            return {
                "id": row["id"],
                "email": row["email"],
                "role": row["role"],
                "building_id": row["building_id"],
                "building_name": row["building_name"],
                "building_code": row["building_code"]
            }
        return None

    def get_admin_user_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        cursor = self.conn.cursor()
        cursor.execute("""
        SELECT a.*, b.name as building_name, b.code as building_code
        FROM admin_users a
        LEFT JOIN buildings b ON a.building_id = b.id
        WHERE a.id = ?
        """, (user_id,))
        row = cursor.fetchone()
        if row:
            return {
                "id": row["id"],
                "email": row["email"],
                "role": row["role"],
                "building_id": row["building_id"],
                "building_name": row["building_name"],
                "building_code": row["building_code"]
            }
        return None

    # ================= BUILDINGS CRUD =================
    def get_buildings(self) -> List[Dict[str, Any]]:
        if self.use_supabase:
            try:
                res = self.supabase.table("buildings").select("*, floors(*)").execute()
                b_list = []
                for row in res.data:
                    floors = row.get("floors") or []
                    floor_summaries = [
                        {
                            "floor_number": f.get("floor_number", 0),
                            "floor_name": f.get("floor_name", f"Floor {f.get('floor_number')}"),
                            "total_rooms": 0
                        }
                        for f in floors
                    ]
                    b_list.append({
                        "id": row["id"],
                        "name": row["name"],
                        "code": row["code"],
                        "description": row.get("description", ""),
                        "total_floors": row.get("total_floors", len(floors) or 1),
                        "default_floor": row.get("default_floor", 0),
                        "floors": floor_summaries
                    })
                return b_list
            except Exception as e:
                logger.error(f"Supabase get_buildings error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("SELECT * FROM buildings")
        rows = cursor.fetchall()
        result = []
        for r in rows:
            cursor.execute("SELECT floor_number, floor_name FROM floors WHERE building_id = ?", (r["id"],))
            f_rows = cursor.fetchall()
            floors_summary = [{"floor_number": f["floor_number"], "floor_name": f["floor_name"], "total_rooms": 0} for f in f_rows]
            result.append({
                "id": r["id"],
                "name": r["name"],
                "code": r["code"],
                "description": r["description"],
                "total_floors": r["total_floors"],
                "default_floor": r["default_floor"],
                "floors": floors_summary
            })
        return result

    def get_building_by_id(self, building_id: str) -> Optional[Dict[str, Any]]:
        all_buildings = self.get_buildings()
        for b in all_buildings:
            if b["id"] == building_id or b["code"].lower() == building_id.lower() or (building_id in ["main-campus", "jit-college-main", "abc-college-main"] and b["code"] in ["abc-college-main", "jit-college-main"]):
                return b
            if building_id.lower() in [b["code"].lower(), b["name"].lower()]:
                return b
        return all_buildings[0] if all_buildings else None

    def add_building(self, data: Dict[str, Any]) -> Dict[str, Any]:
        b_id = str(uuid.uuid4())
        code = data.get("code", "b-code").lower().strip().replace(" ", "-")
        name = data.get("name", "New Building")
        desc = data.get("description", "")
        total_floors = data.get("total_floors", 1)

        if self.use_supabase:
            try:
                res = self.supabase.table("buildings").insert({
                    "id": b_id,
                    "name": name,
                    "code": code,
                    "description": desc,
                    "total_floors": total_floors,
                    "default_floor": 0
                }).execute()
                # Create default ground floor
                self.supabase.table("floors").insert({
                    "id": str(uuid.uuid4()),
                    "building_id": b_id,
                    "floor_number": 0,
                    "floor_name": "Ground Floor"
                }).execute()
                return self.get_building_by_id(b_id)
            except Exception as e:
                logger.error(f"Supabase add_building error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("INSERT INTO buildings (id, name, code, description, total_floors, default_floor) VALUES (?, ?, ?, ?, ?, ?)",
                       (b_id, name, code, desc, total_floors, 0))
        # Add Ground floor by default
        f_id = str(uuid.uuid4())
        cursor.execute("INSERT INTO floors (id, building_id, floor_number, floor_name) VALUES (?, ?, ?, ?)",
                       (f_id, b_id, 0, "Ground Floor"))
        self.conn.commit()
        return self.get_building_by_id(b_id)

    def update_building(self, building_id: str, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        if self.use_supabase:
            try:
                update_fields = {}
                if "name" in data: update_fields["name"] = data["name"]
                if "code" in data: update_fields["code"] = data["code"].lower().strip().replace(" ", "-")
                if "description" in data: update_fields["description"] = data["description"]
                if "total_floors" in data: update_fields["total_floors"] = data["total_floors"]
                
                if update_fields:
                    self.supabase.table("buildings").update(update_fields).eq("id", building_id).execute()
                return self.get_building_by_id(building_id)
            except Exception as e:
                logger.error(f"Supabase update_building error: {e}")

        cursor = self.conn.cursor()
        if "name" in data:
            cursor.execute("UPDATE buildings SET name = ? WHERE id = ?", (data["name"], building_id))
        if "code" in data:
            cursor.execute("UPDATE buildings SET code = ? WHERE id = ?", (data["code"], building_id))
        if "description" in data:
            cursor.execute("UPDATE buildings SET description = ? WHERE id = ?", (data["description"], building_id))
        if "total_floors" in data:
            cursor.execute("UPDATE buildings SET total_floors = ? WHERE id = ?", (data["total_floors"], building_id))
        self.conn.commit()
        return self.get_building_by_id(building_id)

    def delete_building(self, building_id: str) -> bool:
        if self.use_supabase:
            try:
                self.supabase.table("buildings").delete().eq("id", building_id).execute()
                return True
            except Exception as e:
                logger.error(f"Supabase delete_building error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("DELETE FROM buildings WHERE id = ?", (building_id,))
        self.conn.commit()
        return cursor.rowcount > 0

    # ================= FLOORS CRUD =================
    def get_floors_for_building(self, building_id: str) -> List[Dict[str, Any]]:
        b = self.get_building_by_id(building_id)
        if not b:
            return []
        target_b_id = b["id"]

        if self.use_supabase:
            try:
                res = self.supabase.table("floors").select("*").eq("building_id", target_b_id).execute()
                result = []
                for row in res.data:
                    result.append({
                        "id": row["id"],
                        "building_id": row["building_id"],
                        "floor_number": row["floor_number"],
                        "floor_name": row["floor_name"],
                        "total_rooms": 0
                    })
                return sorted(result, key=lambda x: x["floor_number"])
            except Exception as e:
                logger.error(f"Supabase get_floors error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("SELECT * FROM floors WHERE building_id = ? ORDER BY floor_number ASC", (target_b_id,))
        rows = cursor.fetchall()
        return [{"id": r["id"], "building_id": r["building_id"], "floor_number": r["floor_number"], "floor_name": r["floor_name"], "total_rooms": 0} for r in rows]

    def add_floor(self, building_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
        b = self.get_building_by_id(building_id)
        b_id = b["id"] if b else building_id
        existing_floors = self.get_floors_for_building(b_id)
        next_num = len(existing_floors)

        f_id = str(uuid.uuid4())
        floor_num = data.get("floor_number", next_num)
        floor_name = data.get("floor_name", f"Floor {floor_num}")

        if self.use_supabase:
            try:
                self.supabase.table("floors").insert({
                    "id": f_id,
                    "building_id": b_id,
                    "floor_number": floor_num,
                    "floor_name": floor_name
                }).execute()
                # Update building total_floors count
                self.supabase.table("buildings").update({"total_floors": len(existing_floors) + 1}).eq("id", b_id).execute()
                return {"id": f_id, "building_id": b_id, "floor_number": floor_num, "floor_name": floor_name}
            except Exception as e:
                logger.error(f"Supabase add_floor error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("INSERT INTO floors (id, building_id, floor_number, floor_name) VALUES (?, ?, ?, ?)",
                       (f_id, b_id, floor_num, floor_name))
        cursor.execute("UPDATE buildings SET total_floors = total_floors + 1 WHERE id = ?", (b_id,))
        self.conn.commit()
        return {"id": f_id, "building_id": b_id, "floor_number": floor_num, "floor_name": floor_name}

    def update_floor(self, floor_id: str, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        if self.use_supabase:
            try:
                update_data = {}
                if "floor_name" in data: update_data["floor_name"] = data["floor_name"]
                if "floor_number" in data: update_data["floor_number"] = data["floor_number"]
                if update_data:
                    res = self.supabase.table("floors").update(update_data).eq("id", floor_id).execute()
                    if res.data:
                        return res.data[0]
            except Exception as e:
                logger.error(f"Supabase update_floor error: {e}")

        cursor = self.conn.cursor()
        if "floor_name" in data:
            cursor.execute("UPDATE floors SET floor_name = ? WHERE id = ?", (data["floor_name"], floor_id))
        if "floor_number" in data:
            cursor.execute("UPDATE floors SET floor_number = ? WHERE id = ?", (data["floor_number"], floor_id))
        self.conn.commit()
        
        cursor.execute("SELECT * FROM floors WHERE id = ?", (floor_id,))
        row = cursor.fetchone()
        return dict(row) if row else None

    def delete_floor(self, floor_id: str) -> bool:
        if self.use_supabase:
            try:
                self.supabase.table("floors").delete().eq("id", floor_id).execute()
                return True
            except Exception as e:
                logger.error(f"Supabase delete_floor error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("DELETE FROM floors WHERE id = ?", (floor_id,))
        self.conn.commit()
        return cursor.rowcount > 0

    def get_floor_details(self, building_id: str, floor_number: int) -> Dict[str, Any]:
        floors = self.get_floors_for_building(building_id)
        for f in floors:
            if f["floor_number"] == floor_number:
                return f
        return {"floor_number": floor_number, "floor_name": f"Floor {floor_number}", "total_rooms": 0}

    def compute_room_layout(self, room_number: str, x: float, y: float, category: str) -> Dict[str, Any]:
        w = 65
        h = 50
        r_num = str(room_number).upper()
        if "AUDI" in r_num or "145" in r_num or "MAIN OFFICE" in r_num or "141" in r_num:
            w, h = 140, 60
        elif "SEMINAR" in r_num or "128" in r_num or "129" in r_num:
            w, h = 90, 55
        elif "ENTRANCE" in r_num or "101" in r_num or "GATE" in r_num:
            w, h = 130, 45
        elif "LAB" in r_num or r_num in ["111", "134"]:
            w, h = 70, 65
        elif "COMMON" in r_num or "121" in r_num:
            w, h = 85, 45
        elif "ATRIUM" in r_num:
            w, h = 100, 80
        elif r_num in ["135", "136", "137", "138", "106", "107", "108", "164", "165", "165A"]:
            w, h = 40, 45

        cat = category.lower()
        stroke_color = "#6366f1"
        if cat == "entrance": stroke_color = "#818cf8"
        elif cat == "lab": stroke_color = "#38bdf8"
        elif cat == "office": stroke_color = "#c084fc"
        elif cat == "facility": stroke_color = "#34d399"
        elif cat == "emergency": stroke_color = "#f87171"
        elif cat == "security": stroke_color = "#fbbf24"

        return {
            "x": int(x - w / 2),
            "y": int(y - h / 2),
            "width": w,
            "height": h,
            "fill": "#0f172a",
            "stroke": stroke_color
        }

    # ================= ROOMS CRUD =================
    def get_rooms(self, building_id: Optional[str] = None, floor: Optional[int] = None, category: Optional[str] = None, department: Optional[str] = None) -> List[Dict[str, Any]]:
        # Resolve target building ID if code passed
        target_b_id = None
        if building_id:
            b_obj = self.get_building_by_id(building_id)
            if b_obj:
                target_b_id = b_obj["id"]

        if self.use_supabase:
            try:
                query = self.supabase.table("rooms").select("*, floors(floor_number)")
                if target_b_id:
                    query = query.eq("building_id", target_b_id)
                res = query.execute()
                rooms = res.data

                result = []
                for r in rooms:
                    f_num = r.get("floors", {}).get("floor_number", 0) if r.get("floors") else 0
                    if floor is not None and f_num != floor:
                        continue
                    if category and category.lower() != "all" and r["category"].lower() != category.lower():
                        continue
                    if department and r.get("department") != department:
                        continue
                    result.append({
                        "id": r["id"],
                        "building_id": r["building_id"],
                        "floor_id": r["floor_id"],
                        "floor": f_num,
                        "node_id": r.get("node_id") or f"node-{r['id']}",
                        "room_number": r["room_number"],
                        "code": r["room_number"],
                        "name": r["name"],
                        "category": r["category"],
                        "department": r.get("department") or "General",
                        "description": r.get("description") or "",
                        "x": float(r["x"]),
                        "y": float(r["y"]),
                        "layout": self.compute_room_layout(r["room_number"], float(r["x"]), float(r["y"]), r["category"])
                    })
                return result
            except Exception as e:
                logger.error(f"Supabase get_rooms error: {e}")

        cursor = self.conn.cursor()
        query = """
        SELECT r.*, f.floor_number 
        FROM rooms r 
        LEFT JOIN floors f ON r.floor_id = f.id
        WHERE 1=1
        """
        params = []
        if target_b_id:
            query += " AND r.building_id = ?"
            params.append(target_b_id)
        if floor is not None:
            query += " AND f.floor_number = ?"
            params.append(floor)
        if category and category.lower() != "all":
            query += " AND LOWER(r.category) = LOWER(?)"
            params.append(category)
        if department:
            query += " AND r.department = ?"
            params.append(department)

        cursor.execute(query, params)
        rows = cursor.fetchall()
        result = []
        for r in rows:
            f_num = r["floor_number"] if r["floor_number"] is not None else 0
            x_val = float(r["x"])
            y_val = float(r["y"])
            result.append({
                "id": r["id"],
                "building_id": r["building_id"],
                "floor_id": r["floor_id"],
                "floor": f_num,
                "node_id": r["node_id"] or f"node-{r['id']}",
                "room_number": r["room_number"],
                "code": r["room_number"],
                "name": r["name"],
                "category": r["category"],
                "department": r["department"] or "General",
                "description": r["description"] or "",
                "x": x_val,
                "y": y_val,
                "layout": self.compute_room_layout(r["room_number"], x_val, y_val, r["category"])
            })
        return result

    def get_room_by_id(self, room_id: str) -> Optional[Dict[str, Any]]:
        all_rooms = self.get_rooms()
        for r in all_rooms:
            if r["id"] == room_id or r["room_number"].lower() == room_id.lower():
                return r
        return None

    def add_room(self, data: Dict[str, Any]) -> Dict[str, Any]:
        building_id = data.get("building_id") or "11111111-1111-1111-1111-111111111111"
        floor_num = int(data.get("floor", 0))
        
        # Get matching floor_id
        floors = self.get_floors_for_building(building_id)
        floor_id = floors[0]["id"] if floors else "22222222-2222-2222-2222-222222222200"
        for f in floors:
            if f["floor_number"] == floor_num:
                floor_id = f["id"]
                break

        r_id = str(uuid.uuid4())
        room_num = data.get("room_number") or data.get("code") or f"RM-{r_id[:4].upper()}"
        name = data.get("name", "New Room")
        cat = data.get("category", "office").lower()
        dept = data.get("department", "General")
        desc = data.get("description", "")
        x_val = float(data.get("x", 500.0))
        y_val = float(data.get("y", 500.0))

        # First insert node corresponding to room
        node_id = str(uuid.uuid4())
        node_code = f"NODE_{room_num.upper().replace('-', '_')}_{r_id[:4].upper()}"

        if self.use_supabase:
            try:
                self.supabase.table("navigation_nodes").insert({
                    "id": node_id,
                    "floor_id": floor_id,
                    "node_code": node_code,
                    "name": name,
                    "x": x_val,
                    "y": y_val,
                    "node_type": cat,
                    "is_accessible": True
                }).execute()

                self.supabase.table("rooms").insert({
                    "id": r_id,
                    "building_id": building_id,
                    "floor_id": floor_id,
                    "node_id": node_id,
                    "room_number": room_num,
                    "name": name,
                    "category": cat,
                    "department": dept,
                    "description": desc,
                    "x": x_val,
                    "y": y_val
                }).execute()

                return self.get_room_by_id(r_id) or {
                    "id": r_id, "building_id": building_id, "floor_id": floor_id, "floor": floor_num,
                    "node_id": node_id, "room_number": room_num, "code": room_num, "name": name,
                    "category": cat, "department": dept, "description": desc, "x": x_val, "y": y_val
                }
            except Exception as e:
                logger.error(f"Supabase add_room error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("""
        INSERT INTO navigation_nodes (id, floor_id, node_code, name, x, y, node_type, is_accessible)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (node_id, floor_id, node_code, name, x_val, y_val, cat, 1))

        cursor.execute("""
        INSERT INTO rooms (id, building_id, floor_id, node_id, room_number, name, category, department, description, x, y)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (r_id, building_id, floor_id, node_id, room_num, name, cat, dept, desc, x_val, y_val))
        self.conn.commit()

        return self.get_room_by_id(r_id)

    def update_room(self, room_id: str, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        target = self.get_room_by_id(room_id)
        if not target:
            return None
        r_db_id = target["id"]

        # Resolve floor_id if floor number changed
        floor_id = target["floor_id"]
        if "floor" in data:
            new_floor_num = int(data["floor"])
            floors = self.get_floors_for_building(target["building_id"])
            for f in floors:
                if f["floor_number"] == new_floor_num:
                    floor_id = f["id"]
                    break

        if self.use_supabase:
            try:
                update_data = {}
                if "name" in data: update_data["name"] = data["name"]
                if "room_number" in data: update_data["room_number"] = data["room_number"]
                if "code" in data and "room_number" not in data: update_data["room_number"] = data["code"]
                if "category" in data: update_data["category"] = data["category"].lower()
                if "department" in data: update_data["department"] = data["department"]
                if "description" in data: update_data["description"] = data["description"]
                if "x" in data: update_data["x"] = float(data["x"])
                if "y" in data: update_data["y"] = float(data["y"])
                update_data["floor_id"] = floor_id

                self.supabase.table("rooms").update(update_data).eq("id", r_db_id).execute()

                # Also update corresponding node position/name if exists
                if target.get("node_id"):
                    node_updates = {}
                    if "name" in data: node_updates["name"] = data["name"]
                    if "x" in data: node_updates["x"] = float(data["x"])
                    if "y" in data: node_updates["y"] = float(data["y"])
                    node_updates["floor_id"] = floor_id
                    self.supabase.table("navigation_nodes").update(node_updates).eq("id", target["node_id"]).execute()

                return self.get_room_by_id(r_db_id)
            except Exception as e:
                logger.error(f"Supabase update_room error: {e}")

        cursor = self.conn.cursor()
        update_fields = []
        params = []
        if "name" in data:
            update_fields.append("name = ?")
            params.append(data["name"])
        if "room_number" in data or "code" in data:
            update_fields.append("room_number = ?")
            params.append(data.get("room_number") or data.get("code"))
        if "category" in data:
            update_fields.append("category = ?")
            params.append(data["category"].lower())
        if "department" in data:
            update_fields.append("department = ?")
            params.append(data["department"])
        if "description" in data:
            update_fields.append("description = ?")
            params.append(data["description"])
        if "x" in data:
            update_fields.append("x = ?")
            params.append(float(data["x"]))
        if "y" in data:
            update_fields.append("y = ?")
            params.append(float(data["y"]))
        
        update_fields.append("floor_id = ?")
        params.append(floor_id)

        params.append(r_db_id)
        sql = f"UPDATE rooms SET {', '.join(update_fields)} WHERE id = ?"
        cursor.execute(sql, params)

        # Update node if node_id exists
        if target.get("node_id"):
            node_params = [floor_id]
            node_fields = ["floor_id = ?"]
            if "name" in data:
                node_fields.append("name = ?")
                node_params.append(data["name"])
            if "x" in data:
                node_fields.append("x = ?")
                node_params.append(float(data["x"]))
            if "y" in data:
                node_fields.append("y = ?")
                node_params.append(float(data["y"]))
            node_params.append(target["node_id"])
            cursor.execute(f"UPDATE navigation_nodes SET {', '.join(node_fields)} WHERE id = ?", node_params)

        self.conn.commit()
        return self.get_room_by_id(r_db_id)

    def delete_room(self, room_id: str) -> bool:
        target = self.get_room_by_id(room_id)
        if not target:
            return False
        r_db_id = target["id"]

        if self.use_supabase:
            try:
                self.supabase.table("rooms").delete().eq("id", r_db_id).execute()
                if target.get("node_id"):
                    self.supabase.table("navigation_nodes").delete().eq("id", target["node_id"]).execute()
                return True
            except Exception as e:
                logger.error(f"Supabase delete_room error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("DELETE FROM rooms WHERE id = ?", (r_db_id,))
        if target.get("node_id"):
            cursor.execute("DELETE FROM navigation_nodes WHERE id = ?", (target["node_id"],))
        self.conn.commit()
        return cursor.rowcount > 0

    def search_rooms(self, query: str, floor: Optional[int] = None, category: Optional[str] = None, building_id: Optional[str] = None) -> List[Dict[str, Any]]:
        all_rooms = self.get_rooms(building_id=building_id, floor=floor, category=category)
        q = query.lower().strip()
        if not q:
            return all_rooms

        tokens = q.split()
        matched = []
        for r in all_rooms:
            searchable = f"{r['name']} {r['room_number']} {r.get('department') or ''} {r['category']} {r.get('description') or ''}".lower()
            if all(token in searchable for token in tokens):
                matched.append(r)
        return matched

    # ================= DEPARTMENTS CRUD =================
    def get_departments(self) -> List[Dict[str, Any]]:
        if self.use_supabase:
            try:
                res = self.supabase.table("departments").select("*").execute()
                return res.data
            except Exception as e:
                logger.error(f"Supabase get_departments error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("SELECT * FROM departments")
        return [dict(r) for r in cursor.fetchall()]

    def add_department(self, data: Dict[str, Any]) -> Dict[str, Any]:
        d_id = str(uuid.uuid4())
        name = data.get("name", "New Department")
        code = data.get("code", name[:4].upper())
        desc = data.get("description", "")

        if self.use_supabase:
            try:
                res = self.supabase.table("departments").insert({
                    "id": d_id, "name": name, "code": code, "description": desc
                }).execute()
                return res.data[0]
            except Exception as e:
                logger.error(f"Supabase add_department error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("INSERT INTO departments (id, name, code, description) VALUES (?, ?, ?, ?)",
                       (d_id, name, code, desc))
        self.conn.commit()
        return {"id": d_id, "name": name, "code": code, "description": desc}

    def update_department(self, dept_id: str, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        if self.use_supabase:
            try:
                res = self.supabase.table("departments").update(data).eq("id", dept_id).execute()
                return res.data[0] if res.data else None
            except Exception as e:
                logger.error(f"Supabase update_department error: {e}")

        cursor = self.conn.cursor()
        fields = []
        params = []
        for k in ["name", "code", "description"]:
            if k in data:
                fields.append(f"{k} = ?")
                params.append(data[k])
        params.append(dept_id)
        if fields:
            cursor.execute(f"UPDATE departments SET {', '.join(fields)} WHERE id = ?", params)
            self.conn.commit()
        cursor.execute("SELECT * FROM departments WHERE id = ?", (dept_id,))
        row = cursor.fetchone()
        return dict(row) if row else None

    def delete_department(self, dept_id: str) -> bool:
        if self.use_supabase:
            try:
                self.supabase.table("departments").delete().eq("id", dept_id).execute()
                return True
            except Exception as e:
                logger.error(f"Supabase delete_department error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("DELETE FROM departments WHERE id = ?", (dept_id,))
        self.conn.commit()
        return cursor.rowcount > 0

    # ================= FACILITIES CRUD =================
    def get_facilities(self, building_id: Optional[str] = None, category_filter: Optional[str] = None) -> List[Dict[str, Any]]:
        facility_cats = ["facility", "lab", "office", "first_aid", "emergency", "security", "entrance"]
        if category_filter:
            facility_cats = [category_filter.lower()]
        all_rooms = self.get_rooms(building_id=building_id)
        return [r for r in all_rooms if r["category"].lower() in facility_cats]

    # ================= EMERGENCY LOCATIONS CRUD =================
    def get_emergency_locations(self, building_id: Optional[str] = None) -> List[Dict[str, Any]]:
        emergency_cats = ["emergency", "first_aid", "security"]
        all_rooms = self.get_rooms(building_id=building_id)
        return [r for r in all_rooms if r["category"].lower() in emergency_cats]

    # ================= NAVIGATION NODES & EDGES CRUD =================
    def get_nodes(self, building_id: Optional[str] = None, floor_number: Optional[int] = None) -> List[Dict[str, Any]]:
        target_b_id = None
        if building_id:
            b_obj = self.get_building_by_id(building_id)
            if b_obj:
                target_b_id = b_obj["id"]

        if self.use_supabase:
            try:
                res = self.supabase.table("navigation_nodes").select("*, floors(building_id, floor_number)").execute()
                nodes = []
                for row in res.data:
                    f_info = row.get("floors") or {}
                    b_id = f_info.get("building_id")
                    f_num = f_info.get("floor_number", 0)
                    if target_b_id and b_id != target_b_id:
                        continue
                    if floor_number is not None and f_num != floor_number:
                        continue
                    nodes.append({
                        "id": row["id"],
                        "building_id": b_id,
                        "floor_id": row["floor_id"],
                        "floor": f_num,
                        "node_code": row["node_code"],
                        "name": row["name"],
                        "x": float(row["x"]),
                        "y": float(row["y"]),
                        "node_type": row["node_type"],
                        "is_accessible": bool(row.get("is_accessible", True))
                    })
                return nodes
            except Exception as e:
                logger.error(f"Supabase get_nodes error: {e}")

        cursor = self.conn.cursor()
        query = """
        SELECT n.*, f.floor_number, f.building_id 
        FROM navigation_nodes n 
        LEFT JOIN floors f ON n.floor_id = f.id
        WHERE 1=1
        """
        params = []
        if target_b_id:
            query += " AND f.building_id = ?"
            params.append(target_b_id)
        if floor_number is not None:
            query += " AND f.floor_number = ?"
            params.append(floor_number)

        cursor.execute(query, params)
        rows = cursor.fetchall()
        return [{
            "id": r["id"],
            "building_id": r["building_id"],
            "floor_id": r["floor_id"],
            "floor": r["floor_number"] if r["floor_number"] is not None else 0,
            "node_code": r["node_code"],
            "name": r["name"],
            "x": float(r["x"]),
            "y": float(r["y"]),
            "node_type": r["node_type"],
            "is_accessible": bool(r["is_accessible"])
        } for r in rows]

    def add_node(self, data: Dict[str, Any]) -> Dict[str, Any]:
        n_id = str(uuid.uuid4())
        building_id = data.get("building_id") or "11111111-1111-1111-1111-111111111111"
        floor_num = int(data.get("floor", 0))
        floors = self.get_floors_for_building(building_id)
        floor_id = floors[0]["id"] if floors else "22222222-2222-2222-2222-222222222200"
        for f in floors:
            if f["floor_number"] == floor_num:
                floor_id = f["id"]
                break

        code = data.get("node_code") or f"NODE_{n_id[:6].upper()}"
        name = data.get("name", "Waypoint Node")
        x_val = float(data.get("x", 500.0))
        y_val = float(data.get("y", 500.0))
        n_type = data.get("node_type", "waypoint")
        is_acc = data.get("is_accessible", True)

        if self.use_supabase:
            try:
                self.supabase.table("navigation_nodes").insert({
                    "id": n_id, "floor_id": floor_id, "node_code": code,
                    "name": name, "x": x_val, "y": y_val, "node_type": n_type,
                    "is_accessible": is_acc
                }).execute()
                return {"id": n_id, "building_id": building_id, "floor_id": floor_id, "floor": floor_num, "node_code": code, "name": name, "x": x_val, "y": y_val, "node_type": n_type, "is_accessible": is_acc}
            except Exception as e:
                logger.error(f"Supabase add_node error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("INSERT INTO navigation_nodes (id, floor_id, node_code, name, x, y, node_type, is_accessible) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                       (n_id, floor_id, code, name, x_val, y_val, n_type, 1 if is_acc else 0))
        self.conn.commit()
        return {"id": n_id, "building_id": building_id, "floor_id": floor_id, "floor": floor_num, "node_code": code, "name": name, "x": x_val, "y": y_val, "node_type": n_type, "is_accessible": is_acc}

    def update_node(self, node_id: str, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        if self.use_supabase:
            try:
                fields = {}
                if "name" in data: fields["name"] = data["name"]
                if "node_code" in data: fields["node_code"] = data["node_code"]
                if "x" in data: fields["x"] = float(data["x"])
                if "y" in data: fields["y"] = float(data["y"])
                if "node_type" in data: fields["node_type"] = data["node_type"]
                if "is_accessible" in data: fields["is_accessible"] = data["is_accessible"]
                if fields:
                    self.supabase.table("navigation_nodes").update(fields).eq("id", node_id).execute()
                return data
            except Exception as e:
                logger.error(f"Supabase update_node error: {e}")

        cursor = self.conn.cursor()
        fields = []
        params = []
        for k in ["name", "node_code", "node_type"]:
            if k in data:
                fields.append(f"{k} = ?")
                params.append(data[k])
        if "x" in data:
            fields.append("x = ?")
            params.append(float(data["x"]))
        if "y" in data:
            fields.append("y = ?")
            params.append(float(data["y"]))
        if "is_accessible" in data:
            fields.append("is_accessible = ?")
            params.append(1 if data["is_accessible"] else 0)
        params.append(node_id)
        if fields:
            cursor.execute(f"UPDATE navigation_nodes SET {', '.join(fields)} WHERE id = ?", params)
            self.conn.commit()
        return data

    def delete_node(self, node_id: str) -> bool:
        if self.use_supabase:
            try:
                self.supabase.table("navigation_nodes").delete().eq("id", node_id).execute()
                return True
            except Exception as e:
                logger.error(f"Supabase delete_node error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("DELETE FROM navigation_nodes WHERE id = ?", (node_id,))
        self.conn.commit()
        return cursor.rowcount > 0

    def get_edges(self, building_id: Optional[str] = None, floor_number: Optional[int] = None) -> List[Dict[str, Any]]:
        target_b_id = None
        if building_id:
            b_obj = self.get_building_by_id(building_id)
            if b_obj:
                target_b_id = b_obj["id"]

        if self.use_supabase:
            try:
                res = self.supabase.table("navigation_edges").select("*, floors(building_id, floor_number)").execute()
                edges = []
                for r in res.data:
                    f_info = r.get("floors") or {}
                    b_id = f_info.get("building_id")
                    f_num = f_info.get("floor_number", 0)
                    if target_b_id and b_id != target_b_id:
                        continue
                    if floor_number is not None and f_num != floor_number:
                        continue
                    edges.append({
                        "id": r["id"],
                        "building_id": b_id,
                        "floor_id": r["floor_id"],
                        "floor": f_num,
                        "from_node_id": r["from_node_id"],
                        "to_node_id": r["to_node_id"],
                        "distance_meters": float(r["distance_meters"]),
                        "wheelchair_accessible": bool(r.get("wheelchair_accessible", True))
                    })
                return edges
            except Exception as e:
                logger.error(f"Supabase get_edges error: {e}")

        cursor = self.conn.cursor()
        query = """
        SELECT e.*, f.floor_number, f.building_id 
        FROM navigation_edges e 
        LEFT JOIN floors f ON e.floor_id = f.id
        WHERE 1=1
        """
        params = []
        if target_b_id:
            query += " AND f.building_id = ?"
            params.append(target_b_id)
        if floor_number is not None:
            query += " AND f.floor_number = ?"
            params.append(floor_number)

        cursor.execute(query, params)
        rows = cursor.fetchall()
        return [{
            "id": r["id"],
            "building_id": r["building_id"],
            "floor_id": r["floor_id"],
            "floor": r["floor_number"] if r["floor_number"] is not None else 0,
            "from_node_id": r["from_node_id"],
            "to_node_id": r["to_node_id"],
            "distance_meters": float(r["distance_meters"]),
            "wheelchair_accessible": bool(r["wheelchair_accessible"])
        } for r in rows]

    def add_edge(self, data: Dict[str, Any]) -> Dict[str, Any]:
        e_id = str(uuid.uuid4())
        building_id = data.get("building_id") or "11111111-1111-1111-1111-111111111111"
        floor_num = int(data.get("floor", 0))
        floors = self.get_floors_for_building(building_id)
        floor_id = floors[0]["id"] if floors else "22222222-2222-2222-2222-222222222200"
        for f in floors:
            if f["floor_number"] == floor_num:
                floor_id = f["id"]
                break

        from_node = data["from_node_id"]
        to_node = data["to_node_id"]
        dist = float(data.get("distance_meters", 15.0))
        acc = data.get("wheelchair_accessible", True)

        if self.use_supabase:
            try:
                self.supabase.table("navigation_edges").insert({
                    "id": e_id, "floor_id": floor_id, "from_node_id": from_node,
                    "to_node_id": to_node, "distance_meters": dist, "wheelchair_accessible": acc
                }).execute()
                return {"id": e_id, "building_id": building_id, "floor_id": floor_id, "floor": floor_num, "from_node_id": from_node, "to_node_id": to_node, "distance_meters": dist, "wheelchair_accessible": acc}
            except Exception as e:
                logger.error(f"Supabase add_edge error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("INSERT INTO navigation_edges (id, floor_id, from_node_id, to_node_id, distance_meters, wheelchair_accessible) VALUES (?, ?, ?, ?, ?, ?)",
                       (e_id, floor_id, from_node, to_node, dist, 1 if acc else 0))
        self.conn.commit()
        return {"id": e_id, "building_id": building_id, "floor_id": floor_id, "floor": floor_num, "from_node_id": from_node, "to_node_id": to_node, "distance_meters": dist, "wheelchair_accessible": acc}

    def update_edge(self, edge_id: str, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        if self.use_supabase:
            try:
                fields = {}
                if "from_node_id" in data: fields["from_node_id"] = data["from_node_id"]
                if "to_node_id" in data: fields["to_node_id"] = data["to_node_id"]
                if "distance_meters" in data: fields["distance_meters"] = float(data["distance_meters"])
                if "wheelchair_accessible" in data: fields["wheelchair_accessible"] = data["wheelchair_accessible"]
                if fields:
                    self.supabase.table("navigation_edges").update(fields).eq("id", edge_id).execute()
                return data
            except Exception as e:
                logger.error(f"Supabase update_edge error: {e}")

        cursor = self.conn.cursor()
        fields = []
        params = []
        if "from_node_id" in data:
            fields.append("from_node_id = ?")
            params.append(data["from_node_id"])
        if "to_node_id" in data:
            fields.append("to_node_id = ?")
            params.append(data["to_node_id"])
        if "distance_meters" in data:
            fields.append("distance_meters = ?")
            params.append(float(data["distance_meters"]))
        if "wheelchair_accessible" in data:
            fields.append("wheelchair_accessible = ?")
            params.append(1 if data["wheelchair_accessible"] else 0)
        params.append(edge_id)
        if fields:
            cursor.execute(f"UPDATE navigation_edges SET {', '.join(fields)} WHERE id = ?", params)
            self.conn.commit()
        return data

    def delete_edge(self, edge_id: str) -> bool:
        if self.use_supabase:
            try:
                self.supabase.table("navigation_edges").delete().eq("id", edge_id).execute()
                return True
            except Exception as e:
                logger.error(f"Supabase delete_edge error: {e}")

        cursor = self.conn.cursor()
        cursor.execute("DELETE FROM navigation_edges WHERE id = ?", (edge_id,))
        self.conn.commit()
        return cursor.rowcount > 0

db_client = DatabaseClient()
