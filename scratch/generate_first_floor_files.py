import json
import os

BASE = r"c:\Users\falgu\Documents\InsideNav_pr\InsideNav\frontend\src\data"
PLAN_OUT = os.path.join(BASE, "jitFirstFloorPlan.js")
DATA_OUT = os.path.join(BASE, "jitFirstFloorData.js")

# All First Floor rooms with exact drawing locations & dimensions
# Authoritative Source: Drawing JIT/P/3, Lawkesh Tiwari Architects
ROOMS_DATA = [
    # ---------- NW WING (Upper Wing y ~ 100-140) ----------
    {
        "id": "JIT-1F-ROOM-218",
        "name": "Restrooms West 218",
        "label": "Toilets 218",
        "number": "218",
        "category": "TOILET",
        "block": "NW-WING",
        "x": 16, "y": 115, "w": 18, "h": 20,
        "door": {"x": 20, "y": 131}, "on": "NW-28",
        "priority": 1, "description": "Student restroom facility (urinals, W.C.)."
    },
    {
        "id": "JIT-1F-ROOM-219",
        "name": "Washroom NW 219",
        "label": "Washroom 219",
        "number": "219",
        "category": "TOILET",
        "block": "NW-WING",
        "x": 16, "y": 102, "w": 18, "h": 14,
        "door": {"x": 20, "y": 131}, "on": "NW-28",
        "priority": 1, "description": "Washroom & washbasin facility."
    },
    {
        "id": "JIT-1F-ROOM-220",
        "name": "UG CR-9 (11.0 x 9.0)",
        "label": "UG CR-9",
        "number": "220",
        "category": "CLASSROOM",
        "block": "NW-WING",
        "x": 56, "y": 112, "w": 38, "h": 24,
        "door": {"x": 56, "y": 125}, "on": "NW-50",
        "priority": 3, "description": "Undergraduate classroom 9 (11.0m x 9.0m)."
    },
    {
        "id": "JIT-1F-ROOM-221",
        "name": "UG CR-10 (11.0 x 9.0)",
        "label": "UG CR-10",
        "number": "221",
        "category": "CLASSROOM",
        "block": "NW-WING",
        "x": 98, "y": 112, "w": 38, "h": 24,
        "door": {"x": 98, "y": 125}, "on": "NW-97",
        "priority": 3, "description": "Undergraduate classroom 10 (11.0m x 9.0m)."
    },
    {
        "id": "JIT-1F-ROOM-222",
        "name": "Diploma TR-2 (3.70 x 9.0)",
        "label": "Diploma TR-2",
        "number": "222",
        "category": "CLASSROOM",
        "block": "NW-WING",
        "x": 135, "y": 112, "w": 22, "h": 24,
        "door": {"x": 135, "y": 125}, "on": "NW-137",
        "priority": 2, "description": "Diploma tutorial room 2 (3.70m x 9.0m)."
    },
    {
        "id": "JIT-1F-ROOM-222A",
        "name": "Diploma TR-2A",
        "label": "TR-2A",
        "number": "222A",
        "category": "CLASSROOM",
        "block": "NW-WING",
        "x": 149, "y": 112, "w": 14, "h": 24,
        "door": {"x": 149, "y": 125}, "on": "NW-137",
        "priority": 1, "description": "Diploma tutorial space."
    },
    {
        "id": "JIT-1F-ROOM-223",
        "name": "UG CR-11 (7.40 x 9.0)",
        "label": "UG CR-11",
        "number": "223",
        "category": "CLASSROOM",
        "block": "NW-WING",
        "x": 172, "y": 112, "w": 24, "h": 24,
        "door": {"x": 172, "y": 125}, "on": "NW-162",
        "priority": 2, "description": "Undergraduate classroom 11 (7.40m x 9.0m)."
    },
    {
        "id": "JIT-1F-ROOM-223A",
        "name": "PG TR-2 (3.70 x 9.0)",
        "label": "PG TR-2",
        "number": "223A",
        "category": "CLASSROOM",
        "block": "NW-WING",
        "x": 188, "y": 112, "w": 16, "h": 24,
        "door": {"x": 188, "y": 125}, "on": "NW-184",
        "priority": 2, "description": "Postgraduate tutorial room 2 (3.70m x 9.0m)."
    },
    {
        "id": "JIT-1F-ROOM-224",
        "name": "UG LAB-17 (11.0 x 9.0)",
        "label": "UG LAB-17",
        "number": "224",
        "category": "LAB",
        "block": "NW-WING",
        "x": 208, "y": 112, "w": 28, "h": 24,
        "door": {"x": 208, "y": 125}, "on": "NW-221",
        "priority": 3, "description": "Undergraduate laboratory 17 (11.0m x 9.0m)."
    },
    {
        "id": "JIT-1F-ROOM-224A",
        "name": "UG CR-12 (14.80 x 9.0)",
        "label": "UG CR-12",
        "number": "224A",
        "category": "CLASSROOM",
        "block": "NW-WING",
        "x": 240, "y": 112, "w": 32, "h": 24,
        "door": {"x": 240, "y": 125}, "on": "NW-235",
        "priority": 2, "description": "Undergraduate classroom 12 (14.80m x 9.0m)."
    },
    # ---------- NW WING (Lower section y ~ 160-180) ----------
    {
        "id": "JIT-1F-ROOM-217",
        "name": "Faculty Room 217",
        "label": "Faculty 217",
        "number": "217",
        "category": "OFFICE",
        "block": "NW-WING",
        "x": 136, "y": 160, "w": 22, "h": 18,
        "door": {"x": 136, "y": 141}, "on": "NW-137",
        "priority": 2, "description": "Faculty Room (3.6m x 10.0m)."
    },
    {
        "id": "JIT-1F-ROOM-216A",
        "name": "Faculty Room 216A",
        "label": "Faculty 216A",
        "number": "216A",
        "category": "OFFICE",
        "block": "NW-WING",
        "x": 124, "y": 178, "w": 18, "h": 14,
        "door": {"x": 148, "y": 178}, "on": "W-167",
        "priority": 1, "description": "Faculty cabin (3.6m x 4.0m)."
    },
    {
        "id": "JIT-1F-ROOM-225",
        "name": "UG LAB-18 (10.2 x 10.4)",
        "label": "UG LAB-18",
        "number": "225",
        "category": "LAB",
        "block": "NW-WING",
        "x": 188, "y": 160, "w": 30, "h": 22,
        "door": {"x": 188, "y": 141}, "on": "NW-184",
        "priority": 3, "description": "Undergraduate laboratory 18 (10.2m x 10.4m)."
    },
    {
        "id": "JIT-1F-ROOM-226",
        "name": "UG CLASS-13 (14.80 x 10.40)",
        "label": "UG Class-13",
        "number": "226",
        "category": "CLASSROOM",
        "block": "NW-WING",
        "x": 242, "y": 160, "w": 32, "h": 22,
        "door": {"x": 242, "y": 141}, "on": "NW-235",
        "priority": 2, "description": "Classroom 13 (14.80m x 10.40m)."
    },
    # ---------- BLOCK 1: WEST VERTICAL WING (Labs 211-216) ----------
    {
        "id": "JIT-1F-ROOM-216",
        "name": "PG LAB-2 (10.0 x 8.0)",
        "label": "PG LAB-2",
        "number": "216",
        "category": "LAB",
        "block": "BLOCK-1",
        "x": 122, "y": 196, "w": 32, "h": 24,
        "door": {"x": 143, "y": 196}, "on": "W-193",
        "priority": 3, "description": "Postgraduate laboratory 2 (10.0m x 8.0m)."
    },
    {
        "id": "JIT-1F-ROOM-215",
        "name": "UG LAB-16 (10.0 x 8.0)",
        "label": "UG LAB-16",
        "number": "215",
        "category": "LAB",
        "block": "BLOCK-1",
        "x": 122, "y": 227, "w": 32, "h": 24,
        "door": {"x": 143, "y": 227}, "on": "W-223",
        "priority": 3, "description": "Undergraduate laboratory 16 (10.0m x 8.0m)."
    },
    {
        "id": "JIT-1F-ROOM-214",
        "name": "UG LAB-15 (10.0 x 8.0)",
        "label": "UG LAB-15",
        "number": "214",
        "category": "LAB",
        "block": "BLOCK-1",
        "x": 122, "y": 260, "w": 32, "h": 24,
        "door": {"x": 143, "y": 260}, "on": "W-258",
        "priority": 3, "description": "Undergraduate laboratory 15 (10.0m x 8.0m)."
    },
    {
        "id": "JIT-1F-ROOM-214A",
        "name": "Faculty Room 214A",
        "label": "Faculty 214A",
        "number": "214A",
        "category": "OFFICE",
        "block": "BLOCK-1",
        "x": 122, "y": 286, "w": 18, "h": 14,
        "door": {"x": 143, "y": 286}, "on": "W-292",
        "priority": 1, "description": "Faculty office (5.0m x 3.0m)."
    },
    {
        "id": "JIT-1F-ROOM-213A",
        "name": "Faculty Room 213A",
        "label": "Faculty 213A",
        "number": "213A",
        "category": "OFFICE",
        "block": "BLOCK-1",
        "x": 142, "y": 286, "w": 16, "h": 14,
        "door": {"x": 143, "y": 286}, "on": "W-292",
        "priority": 1, "description": "Faculty office (5.0m x 3.0m)."
    },
    {
        "id": "JIT-1F-ROOM-213",
        "name": "UG LAB-14 (10.0 x 8.0)",
        "label": "UG LAB-14",
        "number": "213",
        "category": "LAB",
        "block": "BLOCK-1",
        "x": 122, "y": 308, "w": 32, "h": 24,
        "door": {"x": 143, "y": 308}, "on": "W-302",
        "priority": 3, "description": "Undergraduate laboratory 14 (10.0m x 8.0m)."
    },
    {
        "id": "JIT-1F-ROOM-212",
        "name": "UG LAB-13 (10.0 x 8.0)",
        "label": "UG LAB-13",
        "number": "212",
        "category": "LAB",
        "block": "BLOCK-1",
        "x": 122, "y": 338, "w": 32, "h": 22,
        "door": {"x": 143, "y": 338}, "on": "W-332",
        "priority": 3, "description": "Undergraduate laboratory 13 (10.0m x 8.0m)."
    },
    {
        "id": "JIT-1F-ROOM-211",
        "name": "UG LAB-12 (10.0 x 8.0)",
        "label": "UG LAB-12",
        "number": "211",
        "category": "LAB",
        "block": "BLOCK-1",
        "x": 122, "y": 372, "w": 32, "h": 22,
        "door": {"x": 143, "y": 372}, "on": "W-363",
        "priority": 3, "description": "Undergraduate laboratory 12 (10.0m x 8.0m)."
    },
    # ---------- BLOCK 1: EAST SIDE CLASSROOMS ----------
    {
        "id": "JIT-1F-ROOM-227",
        "name": "UG C.R.-14 (10.0 x 6.70)",
        "label": "UG CR-14",
        "number": "227",
        "category": "CLASSROOM",
        "block": "BLOCK-1",
        "x": 182, "y": 262, "w": 28, "h": 22,
        "door": {"x": 182, "y": 272}, "on": "M-177",
        "priority": 2, "description": "Undergraduate classroom 14 (10.0m x 6.70m)."
    },
    {
        "id": "JIT-1F-ROOM-228",
        "name": "DIP CR-1 (10.0 x 6.70)",
        "label": "DIP CR-1",
        "number": "228",
        "category": "CLASSROOM",
        "block": "BLOCK-1",
        "x": 238, "y": 262, "w": 28, "h": 22,
        "door": {"x": 238, "y": 272}, "on": "M-234",
        "priority": 2, "description": "Diploma classroom 1 (10.0m x 6.70m)."
    },
    {
        "id": "JIT-1F-ROOM-210",
        "name": "UG C.R.-7 (10.0 x 6.70)",
        "label": "UG CR-7",
        "number": "210",
        "category": "CLASSROOM",
        "block": "BLOCK-1",
        "x": 196, "y": 305, "w": 28, "h": 20,
        "door": {"x": 196, "y": 289}, "on": "M-193",
        "priority": 2, "description": "Undergraduate classroom 7 (10.0m x 6.70m)."
    },
    {
        "id": "JIT-1F-ROOM-209",
        "name": "UG C.R.-8 (10.0 x 6.70)",
        "label": "UG CR-8",
        "number": "209",
        "category": "CLASSROOM",
        "block": "BLOCK-1",
        "x": 238, "y": 305, "w": 28, "h": 20,
        "door": {"x": 238, "y": 289}, "on": "M-234",
        "priority": 2, "description": "Undergraduate classroom 8 (10.0m x 6.70m)."
    },
    # ---------- BLOCK 2: COURTYARD SECTION ----------
    {
        "id": "JIT-1F-ROOM-230",
        "name": "DIPLOMA LAB-2 (6.0 x 12.45)",
        "label": "Diploma Lab-2",
        "number": "230",
        "category": "LAB",
        "block": "BLOCK-2",
        "x": 272, "y": 240, "w": 20, "h": 32,
        "door": {"x": 272, "y": 268}, "on": "M-264",
        "priority": 3, "description": "Diploma laboratory 2 (6.0m x 12.45m)."
    },
    {
        "id": "JIT-1F-ROOM-231",
        "name": "UG TR-04 (12.40 x 4.0)",
        "label": "UG TR-04",
        "number": "231",
        "category": "CLASSROOM",
        "block": "BLOCK-2",
        "x": 312, "y": 224, "w": 34, "h": 14,
        "door": {"x": 312, "y": 232}, "on": "B2N-319",
        "priority": 2, "description": "Undergraduate tutorial room 4 (12.40m x 4.0m)."
    },
    {
        "id": "JIT-1F-ROOM-232",
        "name": "UG LAB-19 (7.20 x 9.40)",
        "label": "UG LAB-19",
        "number": "232",
        "category": "LAB",
        "block": "BLOCK-2",
        "x": 354, "y": 236, "w": 22, "h": 28,
        "door": {"x": 354, "y": 268}, "on": "M-356",
        "priority": 3, "description": "Undergraduate laboratory 19 (7.20m x 9.40m)."
    },
    {
        "id": "JIT-1F-ROOM-233",
        "name": "UG LAB-20 (11.0 x 6.0)",
        "label": "UG LAB-20",
        "number": "233",
        "category": "LAB",
        "block": "BLOCK-2",
        "x": 372, "y": 258, "w": 24, "h": 16,
        "door": {"x": 372, "y": 270}, "on": "M-365",
        "priority": 2, "description": "Undergraduate laboratory 20 (11.0m x 6.0m)."
    },
    {
        "id": "JIT-1F-ROOM-233A",
        "name": "UG TR-5 (6.60 x 6.0)",
        "label": "UG TR-5",
        "number": "233A",
        "category": "CLASSROOM",
        "block": "BLOCK-2",
        "x": 396, "y": 258, "w": 20, "h": 16,
        "door": {"x": 396, "y": 270}, "on": "M-396",
        "priority": 2, "description": "Tutorial room 5 (6.60m x 6.0m)."
    },
    {
        "id": "JIT-1F-ROOM-207",
        "name": "UG LAB-11 (6.0 x 12.45)",
        "label": "UG LAB-11",
        "number": "207",
        "category": "LAB",
        "block": "BLOCK-2",
        "x": 272, "y": 324, "w": 20, "h": 30,
        "door": {"x": 272, "y": 292}, "on": "M-264",
        "priority": 3, "description": "Undergraduate laboratory 11 (6.0m x 12.45m)."
    },
    {
        "id": "JIT-1F-ROOM-208",
        "name": "Toilets Block 2",
        "label": "Toilets 208",
        "number": "208",
        "category": "TOILET",
        "block": "BLOCK-2",
        "x": 276, "y": 296, "w": 16, "h": 14,
        "door": {"x": 276, "y": 290}, "on": "M-276",
        "priority": 1, "description": "Boy's and Girl's toilet (4.5m x 3.15m)."
    },
    {
        "id": "JIT-1F-ROOM-206",
        "name": "HOD Office (12.40 x 4.0)",
        "label": "HOD Office",
        "number": "206",
        "category": "CABIN",
        "block": "BLOCK-2",
        "x": 312, "y": 344, "w": 34, "h": 14,
        "door": {"x": 312, "y": 329}, "on": "B2S-301",
        "priority": 2, "description": "Head of Department Office (12.40m x 4.0m)."
    },
    {
        "id": "JIT-1F-ROOM-205",
        "name": "UG CR-6 (7.30 x 9.40)",
        "label": "UG CR-6",
        "number": "205",
        "category": "CLASSROOM",
        "block": "BLOCK-2",
        "x": 354, "y": 332, "w": 22, "h": 26,
        "door": {"x": 354, "y": 292}, "on": "M-356",
        "priority": 2, "description": "Undergraduate classroom 6 (7.30m x 9.40m)."
    },
    {
        "id": "JIT-1F-ROOM-204",
        "name": "UG LAB-10 (11.0 x 6.0)",
        "label": "UG LAB-10",
        "number": "204",
        "category": "LAB",
        "block": "BLOCK-2",
        "x": 368, "y": 306, "w": 22, "h": 16,
        "door": {"x": 368, "y": 292}, "on": "M-365",
        "priority": 2, "description": "Undergraduate laboratory 10 (11.0m x 6.0m)."
    },
    {
        "id": "JIT-1F-ROOM-203",
        "name": "Strong Room (4.0 x 2.8)",
        "label": "Strong Room",
        "number": "203",
        "category": "FACILITY",
        "block": "BLOCK-2",
        "x": 388, "y": 306, "w": 16, "h": 14,
        "door": {"x": 388, "y": 292}, "on": "M-380",
        "priority": 2, "description": "Confidential repository (4.0m x 2.8m)."
    },
    {
        "id": "JIT-1F-ROOM-202",
        "name": "Exam Control Room (7.20 x 3.0)",
        "label": "Exam Control",
        "number": "202",
        "category": "OFFICE",
        "block": "BLOCK-3",
        "x": 408, "y": 308, "w": 20, "h": 16,
        "door": {"x": 408, "y": 292}, "on": "M-409",
        "priority": 3, "description": "Examination Control Room (7.20m x 3.0m)."
    },
    # ---------- BLOCK 3: CENTRAL ROTUNDA & ADMINISTRATION ----------
    {
        "id": "JIT-1F-ROOM-234",
        "name": "Computer Center-2 (150.10 sqm)",
        "label": "Computer Center",
        "number": "234",
        "category": "LAB",
        "block": "BLOCK-3",
        "x": 460, "y": 236, "w": 44, "h": 22,
        "door": {"x": 460, "y": 260}, "on": "ROTUNDA",
        "priority": 3, "description": "Central Campus Computer Center 2 (150.10 sqm)."
    },
    {
        "id": "JIT-1F-ROTUNDA",
        "name": "Central Rotunda Open Atrium",
        "label": "Rotunda Atrium",
        "number": "ATRIUM",
        "category": "ATRIUM",
        "block": "BLOCK-3",
        "x": 460, "y": 281, "w": 0, "h": 0,
        "door": {"x": 460, "y": 281}, "on": "ROTUNDA",
        "priority": 3, "description": "Circular central gallery overlooking Ground Floor Enatrium."
    },
    {
        "id": "JIT-1F-ROOM-201",
        "name": "Director's Office",
        "label": "Director Office",
        "number": "201",
        "category": "CABIN",
        "block": "BLOCK-3",
        "x": 432, "y": 312, "w": 22, "h": 16,
        "door": {"x": 432, "y": 294}, "on": "M-425",
        "priority": 3, "description": "Executive Office of the College Director."
    },
    {
        "id": "JIT-1F-ROOM-258",
        "name": "Chairman's Office",
        "label": "Chairman Office",
        "number": "258",
        "category": "CABIN",
        "block": "BLOCK-3",
        "x": 496, "y": 312, "w": 22, "h": 16,
        "door": {"x": 496, "y": 294}, "on": "ME-499",
        "priority": 3, "description": "Executive Office of the Chairman."
    },
    {
        "id": "JIT-1F-ROOM-258A",
        "name": "Chairman's Secretariat",
        "label": "Secretariat",
        "number": "258A",
        "category": "OFFICE",
        "block": "BLOCK-3",
        "x": 516, "y": 304, "w": 16, "h": 14,
        "door": {"x": 516, "y": 292}, "on": "ME-512",
        "priority": 2, "description": "Chairman's executive staff & secretariat."
    },
    {
        "id": "JIT-1F-ROOM-259",
        "name": "Board Room (66.44 sqm)",
        "label": "Board Room",
        "number": "259",
        "category": "OFFICE",
        "block": "BLOCK-3",
        "x": 462, "y": 332, "w": 40, "h": 18,
        "door": {"x": 462, "y": 312}, "on": "ROTUNDA",
        "priority": 3, "description": "College Governing Body Executive Board Room (8.0m wide, 66.44 sqm)."
    },
    {
        "id": "JIT-1F-ROOM-257",
        "name": "First Aid & Restroom 257",
        "label": "First Aid 257",
        "number": "257",
        "category": "FACILITY",
        "block": "BLOCK-3",
        "x": 526, "y": 296, "w": 18, "h": 14,
        "door": {"x": 526, "y": 290}, "on": "ME-523",
        "priority": 2, "description": "First aid room & female restroom facility."
    },
    # ---------- BLOCK 4: AUDITORIUM WING ----------
    {
        "id": "JIT-1F-ROOM-235",
        "name": "UG LAB-21 (11.40 x 6.0)",
        "label": "UG LAB-21",
        "number": "235",
        "category": "LAB",
        "block": "BLOCK-4",
        "x": 556, "y": 260, "w": 24, "h": 16,
        "door": {"x": 556, "y": 272}, "on": "ME-550",
        "priority": 2, "description": "Undergraduate laboratory 21 (11.40m x 6.0m)."
    },
    {
        "id": "JIT-1F-ROOM-236",
        "name": "UG LAB-22 (6.0 x 11.40)",
        "label": "UG LAB-22",
        "number": "236",
        "category": "LAB",
        "block": "BLOCK-4",
        "x": 586, "y": 246, "w": 20, "h": 30,
        "door": {"x": 586, "y": 272}, "on": "ME-585",
        "priority": 3, "description": "Undergraduate laboratory 22 (6.0m x 11.40m)."
    },
    {
        "id": "JIT-1F-ROOM-237",
        "name": "UG LAB-23 (9.35 x 9.10)",
        "label": "UG LAB-23",
        "number": "237",
        "category": "LAB",
        "block": "BLOCK-4",
        "x": 594, "y": 216, "w": 28, "h": 22,
        "door": {"x": 594, "y": 234}, "on": "B4CW-279",
        "priority": 3, "description": "Undergraduate laboratory 23 (9.35m x 9.10m)."
    },
    {
        "id": "JIT-1F-ROOM-238",
        "name": "UG LAB-24 (7.30 x 9.10)",
        "label": "UG LAB-24",
        "number": "238",
        "category": "LAB",
        "block": "BLOCK-4",
        "x": 626, "y": 216, "w": 24, "h": 22,
        "door": {"x": 626, "y": 234}, "on": "ME-623",
        "priority": 2, "description": "Undergraduate laboratory 24 (7.30m x 9.10m)."
    },
    {
        "id": "JIT-1F-ROOM-239",
        "name": "UG LAB-25 (9.45 x 9.10)",
        "label": "UG LAB-25",
        "number": "239",
        "category": "LAB",
        "block": "BLOCK-4",
        "x": 656, "y": 216, "w": 26, "h": 22,
        "door": {"x": 656, "y": 234}, "on": "B4CE-279",
        "priority": 3, "description": "Undergraduate laboratory 25 (9.45m x 9.10m)."
    },
    {
        "id": "JIT-1F-ROOM-240",
        "name": "UG TR-6 (6.0 x 8.25)",
        "label": "UG TR-6",
        "number": "240",
        "category": "CLASSROOM",
        "block": "BLOCK-4",
        "x": 662, "y": 254, "w": 20, "h": 24,
        "door": {"x": 662, "y": 272}, "on": "ME-660",
        "priority": 2, "description": "Tutorial room 6 (6.0m x 8.25m)."
    },
    {
        "id": "JIT-1F-ROOM-241",
        "name": "Girl's Toilet Block 4",
        "label": "Toilets 241",
        "number": "241",
        "category": "TOILET",
        "block": "BLOCK-4",
        "x": 660, "y": 276, "w": 16, "h": 14,
        "door": {"x": 660, "y": 288}, "on": "ME-660",
        "priority": 1, "description": "Restroom facility (4.5m x 3.15m)."
    },
    {
        "id": "JIT-1F-ROOM-251",
        "name": "Boy's Toilet Block 4",
        "label": "Toilets 251",
        "number": "251",
        "category": "TOILET",
        "block": "BLOCK-4",
        "x": 660, "y": 300, "w": 16, "h": 14,
        "door": {"x": 660, "y": 292}, "on": "ME-660",
        "priority": 1, "description": "Restroom facility (4.5m x 3.15m)."
    },
    {
        "id": "JIT-1F-ROOM-252",
        "name": "UG LAB-30 (6.0 x 12.45)",
        "label": "UG LAB-30",
        "number": "252",
        "category": "LAB",
        "block": "BLOCK-4",
        "x": 665, "y": 330, "w": 20, "h": 32,
        "door": {"x": 665, "y": 320}, "on": "L4-660",
        "priority": 3, "description": "Undergraduate laboratory 30 (6.0m x 12.45m)."
    },
    {
        "id": "JIT-1F-ROOM-253",
        "name": "Faculty Room 253 (12.40 x 4.0)",
        "label": "Faculty 253",
        "number": "253",
        "category": "OFFICE",
        "block": "BLOCK-4",
        "x": 628, "y": 344, "w": 34, "h": 14,
        "door": {"x": 628, "y": 331}, "on": "L4-637",
        "priority": 2, "description": "Faculty Room (12.40m x 4.0m)."
    },
    {
        "id": "JIT-1F-ROOM-254",
        "name": "HOD Cabin Block 4",
        "label": "HOD Cabin",
        "number": "254",
        "category": "CABIN",
        "block": "BLOCK-4",
        "x": 588, "y": 344, "w": 24, "h": 14,
        "door": {"x": 588, "y": 331}, "on": "L4-595",
        "priority": 2, "description": "Head of Department (7.30m x 9.40m)."
    },
    {
        "id": "JIT-1F-ROOM-255",
        "name": "UG TR-8 (7.30 x 9.20)",
        "label": "UG TR-8",
        "number": "255",
        "category": "CLASSROOM",
        "block": "BLOCK-4",
        "x": 586, "y": 310, "w": 24, "h": 22,
        "door": {"x": 586, "y": 292}, "on": "ME-585",
        "priority": 2, "description": "Tutorial room 8 (7.30m x 9.20m)."
    },
    {
        "id": "JIT-1F-ROOM-256",
        "name": "UG LAB-31 (11.40 x 6.0)",
        "label": "UG LAB-31",
        "number": "256",
        "category": "LAB",
        "block": "BLOCK-4",
        "x": 556, "y": 308, "w": 24, "h": 18,
        "door": {"x": 556, "y": 292}, "on": "ME-550",
        "priority": 2, "description": "Undergraduate laboratory 31 (11.40m x 6.0m)."
    },
    # ---------- BLOCK 5: EAST WING ----------
    {
        "id": "JIT-1F-ROOM-242",
        "name": "UG CR-16 (10.00 x 8.00)",
        "label": "UG CR-16",
        "number": "242",
        "category": "CLASSROOM",
        "block": "BLOCK-5",
        "x": 698, "y": 260, "w": 26, "h": 22,
        "door": {"x": 698, "y": 272}, "on": "ME-696",
        "priority": 3, "description": "Classroom 16 (10.00m x 8.00m)."
    },
    {
        "id": "JIT-1F-ROOM-243",
        "name": "UG CR-15 (10.00 x 8.00)",
        "label": "UG CR-15",
        "number": "243",
        "category": "CLASSROOM",
        "block": "BLOCK-5",
        "x": 744, "y": 260, "w": 26, "h": 22,
        "door": {"x": 744, "y": 272}, "on": "ME-748",
        "priority": 2, "description": "Classroom 15 (10.00m x 8.00m)."
    },
    {
        "id": "JIT-1F-ROOM-250",
        "name": "UG CR-19 (10.00 x 6.70)",
        "label": "UG CR-19",
        "number": "250",
        "category": "CLASSROOM",
        "block": "BLOCK-5",
        "x": 696, "y": 304, "w": 26, "h": 20,
        "door": {"x": 696, "y": 290}, "on": "ME-696",
        "priority": 2, "description": "Classroom 19 (10.00m x 6.70m)."
    },
    {
        "id": "JIT-1F-ROOM-249",
        "name": "UG CR-18 (10.00 x 6.70)",
        "label": "UG CR-18",
        "number": "249",
        "category": "CLASSROOM",
        "block": "BLOCK-5",
        "x": 740, "y": 304, "w": 26, "h": 20,
        "door": {"x": 740, "y": 290}, "on": "ME-733",
        "priority": 2, "description": "Classroom 18 (10.00m x 6.70m)."
    },
    # East Vertical wing (x ~ 800)
    {
        "id": "JIT-1F-ROOM-244A",
        "name": "UG TR-7 (10.0 x 4.0)",
        "label": "UG TR-7",
        "number": "244A",
        "category": "CLASSROOM",
        "block": "EAST-WING",
        "x": 800, "y": 196, "w": 24, "h": 16,
        "door": {"x": 782, "y": 196}, "on": "E-198",
        "priority": 2, "description": "Tutorial room 7 (10.0m x 4.0m)."
    },
    {
        "id": "JIT-1F-ROOM-244",
        "name": "UG LAB-26 (10.0 x 8.0)",
        "label": "UG LAB-26",
        "number": "244",
        "category": "LAB",
        "block": "EAST-WING",
        "x": 800, "y": 222, "w": 24, "h": 24,
        "door": {"x": 782, "y": 222}, "on": "E-244",
        "priority": 3, "description": "Undergraduate laboratory 26 (10.0m x 8.0m)."
    },
    {
        "id": "JIT-1F-ROOM-245A",
        "name": "PG TR.3 (10.0 x 4.0)",
        "label": "PG TR-3",
        "number": "245A",
        "category": "CLASSROOM",
        "block": "EAST-WING",
        "x": 800, "y": 248, "w": 24, "h": 16,
        "door": {"x": 782, "y": 248}, "on": "E-244",
        "priority": 2, "description": "Postgraduate tutorial room 3 (10.0m x 4.0m)."
    },
    {
        "id": "JIT-1F-ROOM-245",
        "name": "UG LAB-27 (10.0 x 8.0)",
        "label": "UG LAB-27",
        "number": "245",
        "category": "LAB",
        "block": "EAST-WING",
        "x": 800, "y": 272, "w": 24, "h": 22,
        "door": {"x": 782, "y": 272}, "on": "E-279",
        "priority": 3, "description": "Undergraduate laboratory 27 (10.0m x 8.0m)."
    },
    {
        "id": "JIT-1F-ROOM-246A",
        "name": "Faculty Seating 246A",
        "label": "Faculty 246A",
        "number": "246A",
        "category": "OFFICE",
        "block": "EAST-WING",
        "x": 790, "y": 296, "w": 14, "h": 14,
        "door": {"x": 782, "y": 296}, "on": "E-279",
        "priority": 1, "description": "Faculty cabin (2.0m x 5.0m)."
    },
    {
        "id": "JIT-1F-ROOM-246",
        "name": "UG LAB-28 (10.0 x 8.0)",
        "label": "UG LAB-28",
        "number": "246",
        "category": "LAB",
        "block": "EAST-WING",
        "x": 800, "y": 314, "w": 24, "h": 22,
        "door": {"x": 782, "y": 314}, "on": "E-311",
        "priority": 3, "description": "Undergraduate laboratory 28 (10.0m x 8.0m)."
    },
    {
        "id": "JIT-1F-ROOM-247",
        "name": "UG LAB-29 (10.0 x 8.0)",
        "label": "UG LAB-29",
        "number": "247",
        "category": "LAB",
        "block": "EAST-WING",
        "x": 800, "y": 344, "w": 24, "h": 24,
        "door": {"x": 782, "y": 344}, "on": "E-367",
        "priority": 3, "description": "Undergraduate laboratory 29 (10.0m x 8.0m)."
    },
    {
        "id": "JIT-1F-ROOM-248",
        "name": "UG CR-17 (10.00 x 8.0)",
        "label": "UG CR-17",
        "number": "248",
        "category": "CLASSROOM",
        "block": "EAST-WING",
        "x": 800, "y": 372, "w": 24, "h": 24,
        "door": {"x": 782, "y": 372}, "on": "E-380",
        "priority": 2, "description": "Classroom 17 (10.00m x 8.00m)."
    },
]

print(f"Total rooms configured: {len(ROOMS_DATA)}")

# Generate jitFirstFloorPlan.js content
plan_code = f"""/**
 * JIT College Building — First Floor Plan Geometry & Corridor Navigation Graph
 *
 * Authoritative source: Drawing JIT/P/3 (Lawkesh Tiwari Architects), page 2 of
 * docs/JIT_BUILDING_PLAN.pdf. Coordinates match display-space points (842 x 595).
 */

export const PLAN = {{
  buildingId: 'jit-college-main',
  buildingName: 'J.I.T. (College Building)',
  drawingNo: 'JIT/P/3',
  floorId: 'JIT-1F',
  floorNumber: 1,
  floorName: 'First Floor',
  viewBox: '0 80 842 308',
  width: 842,
  height: 308,
  minX: 0,
  minY: 80,
  unitsPerMeter: 3.3,
  defaultStartNode: 'NODE_1F_STAIR_B3_W',
}};

export const PLAN_BOUNDS = {{ x: 4, y: 84, width: 833, height: 300 }};

const MAIN_Y = 279;
const NW_Y = 131;
const EAST_X = 782;
const LOWER_B4_Y = 326;
const LOWER_B2_Y = 326;
const NORTH_B2_Y = 235;

export const CORRIDORS = [
  {{ id: 'spine-west', points: [[150, MAIN_Y], [436, MAIN_Y]], width: 10 }},
  {{ id: 'spine-rotunda', points: [[436, MAIN_Y], [484, MAIN_Y]], width: 10 }},
  {{ id: 'spine-east', points: [[484, MAIN_Y], [790, MAIN_Y]], width: 10 }},
  {{ id: 'nw-wing', points: [[14, NW_Y], [248, NW_Y]], width: 11 }},
  {{ id: 'west-vertical', points: [[162, NW_Y], [162, 378]], width: 10 }},
  {{ id: 'block2-west', points: [[276, NORTH_B2_Y], [276, LOWER_B2_Y]], width: 7 }},
  {{ id: 'block2-east', points: [[360, NORTH_B2_Y], [360, LOWER_B2_Y]], width: 7 }},
  {{ id: 'block2-north', points: [[276, NORTH_B2_Y], [360, NORTH_B2_Y]], width: 7 }},
  {{ id: 'block2-south', points: [[276, LOWER_B2_Y], [360, LOWER_B2_Y]], width: 7 }},
  {{ id: 'block4-lower', points: [[540, LOWER_B4_Y], [660, LOWER_B4_Y]], width: 7 }},
  {{ id: 'block4-west', points: [[540, MAIN_Y], [540, LOWER_B4_Y]], width: 7 }},
  {{ id: 'block4-east', points: [[660, MAIN_Y], [660, LOWER_B4_Y]], width: 7 }},
  {{ id: 'block4-court-w', points: [[604, MAIN_Y], [604, LOWER_B4_Y]], width: 7 }},
  {{ id: 'block4-court-e', points: [[647, MAIN_Y], [647, LOWER_B4_Y]], width: 7 }},
  {{ id: 'east-wing', points: [[EAST_X, 180], [EAST_X, 380]], width: 10 }},
];

const ns = {{}};
const corridorEdges = [];

function addNode(id, x, y, name, type = 'corridor') {{
  ns[id] = {{ id, x, y, name, type, floor: 1 }};
  return id;
}}

function link(a, b) {{
  if (!ns[a] || !ns[b]) return;
  const dist = Math.hypot(ns[a].x - ns[b].x, ns[a].y - ns[b].y) / PLAN.unitsPerMeter;
  corridorEdges.push([a, b, Math.max(Math.round(dist * 10) / 10, 0.4)]);
}}

function runX(prefix, y, xs, name) {{
  const ids = xs.map((x) => addNode(`${{prefix}}-${{x}}`, x, y, name));
  for (let i = 1; i < ids.length; i += 1) link(ids[i - 1], ids[i]);
  return ids;
}}

function runY(prefix, x, ys, name) {{
  const ids = ys.map((y) => addNode(`${{prefix}}-${{y}}`, x, y, name));
  for (let i = 1; i < ids.length; i += 1) link(ids[i - 1], ids[i]);
  return ids;
}}

/* Main spine, split around the Rotunda. */
runX('M', MAIN_Y, [150, 162, 177, 193, 218, 234, 245, 264, 276, 290, 301, 316, 326, 338, 341, 356, 365, 380, 396, 409, 425, 436], 'Main corridor');
runX('ME', MAIN_Y, [484, 499, 512, 523, 534, 550, 564, 585, 604, 612, 623, 645, 647, 660, 683, 692, 696, 700, 727, 733, 748, 770, 782, 790], 'Main corridor');

/* North-west wing. */
runX('NW', NW_Y, [14, 28, 50, 70, 97, 120, 137, 162, 184, 192, 221, 235, 248], 'North-west wing corridor');

/* West vertical corridor (Block 1). */
runY('W', 162, [131, 141, 167, 193, 223, 258, 279, 292, 302, 332, 363, 378], 'West corridor');
link('NW-162', 'W-131');

/* Block 2 courtyard loop. */
runY('B2W', 276, [235, 279, 326], 'Block 2 corridor');
runY('B2E', 360, [235, 279, 326], 'Block 2 corridor');
runX('B2N', NORTH_B2_Y, [276, 288, 301, 319, 336, 353, 360], 'Block 2 corridor');
runX('B2S', LOWER_B2_Y, [276, 301, 326, 338, 356, 360], 'Block 2 south corridor');

/* Block 4 lower corridor and courtyard corridors. */
runX('L4', LOWER_B4_Y, [540, 578, 595, 613, 637, 660], 'Block 4 lower corridor');
runY('B4W', 540, [279, 326], 'Block 4 corridor');
runY('B4E', 660, [279, 326], 'Block 4 corridor');
runY('B4CW', 604, [279, 326], 'Block 4 courtyard corridor');
runY('B4CE', 647, [279, 326], 'Block 4 courtyard corridor');

/* East wing. */
runY('E', EAST_X, [180, 198, 244, 279, 311, 367, 380], 'East wing corridor');

/* Junction links */
link('M-162', 'W-279');
link('M-264', 'B2W-279');
link('M-276', 'B2W-279');
link('M-356', 'B2E-279');
link('M-365', 'B2E-279');
link('ME-540', 'B4W-279');
link('ME-550', 'B4CW-279');
link('ME-623', 'B4CW-279');
link('ME-647', 'B4CE-279');
link('ME-660', 'B4E-279');
link('ME-782', 'E-279');
link('ME-790', 'E-279');
link('B2N-276', 'B2W-235');
link('B2N-360', 'B2E-235');
link('B2S-276', 'B2W-326');
link('B2S-360', 'B2E-326');
link('L4-540', 'B4W-326');
link('L4-660', 'B4E-326');
link('B4CW-326', 'L4-613');
link('B4CE-326', 'L4-647');

/* Central Rotunda Node */
addNode('ROTUNDA', 460, 281, 'Central Gallery / Rotunda', 'junction');
link('M-436', 'ROTUNDA');
link('ROTUNDA', 'ME-484');

/* Connecting Staircases to Ground Floor */
addNode('NODE_1F_STAIR_B3_W', 416, 275, 'West Staircase (UP/DN)', 'stairs');
addNode('NODE_1F_STAIR_B3_E', 522, 275, 'East Staircase (UP/DN)', 'stairs');
addNode('NODE_1F_STAIR_NW', 158, 175, 'NW Wing Staircase (UP/DN)', 'stairs');
addNode('NODE_1F_STAIR_B1', 178, 295, 'Block 1 Staircase (UP/DN)', 'stairs');
addNode('NODE_1F_STAIR_B5', 763, 295, 'Block 5 Staircase (UP/DN)', 'stairs');

link('M-409', 'NODE_1F_STAIR_B3_W');
link('M-425', 'NODE_1F_STAIR_B3_W');
link('ME-523', 'NODE_1F_STAIR_B3_E');
link('W-167', 'NODE_1F_STAIR_NW');
link('W-279', 'NODE_1F_STAIR_B1');
link('ME-748', 'NODE_1F_STAIR_B5');

export const ROOMS = {json.dumps(ROOMS_DATA, indent=2)};

export const NAVIGATION_NODES = {{ ...ns }};
export const NAVIGATION_EDGES = [...corridorEdges];

for (const room of ROOMS) {{
  const doorId = `DOOR_${{room.id}}`;
  NAVIGATION_NODES[doorId] = {{
    id: doorId,
    x: room.door.x,
    y: room.door.y,
    name: room.name,
    type: 'door',
    floor: 1,
    roomId: room.id,
  }};
  const anchor = NAVIGATION_NODES[room.on];
  if (anchor) {{
    const dist = Math.max(Math.round((Math.hypot(room.door.x - anchor.x, room.door.y - anchor.y) / PLAN.unitsPerMeter) * 10) / 10, 0.4);
    NAVIGATION_EDGES.push([room.on, doorId, dist]);
  }}
  room.doorNode = doorId;
}}

export const LANDMARKS = {{
  rotunda: {{ x: 460, y: 281, r: 18.5, label: 'Central Rotunda Gallery' }},
  computerCenter: {{ x: 460, y: 236, label: 'Computer Center-2' }},
  boardRoom: {{ x: 462, y: 332, label: 'Board Room' }},
  courtyards: [
    {{ x: 299, y: 254, w: 26, h: 26, label: 'Open Courtyard' }},
    {{ x: 298, y: 303, w: 26, h: 26, label: 'Open Courtyard' }},
    {{ x: 618, y: 256, w: 26, h: 26, label: 'Open Courtyard' }},
    {{ x: 618, y: 303, w: 26, h: 26, label: 'Open Courtyard' }},
  ],
}};

export const ENTRANCES = [
  {{ id: 'NODE_1F_STAIR_B3_W', name: 'West Staircase', x: 416, y: 275, description: 'Access from Ground Floor West' }},
  {{ id: 'NODE_1F_STAIR_B3_E', name: 'East Staircase', x: 522, y: 275, description: 'Access from Ground Floor East' }},
  {{ id: 'NODE_1F_STAIR_B1', name: 'Block 1 Staircase', x: 178, y: 295, description: 'Block 1 central staircase' }},
  {{ id: 'NODE_1F_STAIR_B5', name: 'Block 5 Staircase', x: 763, y: 295, description: 'Block 5 central staircase' }},
  {{ id: 'NODE_1F_STAIR_NW', name: 'NW Wing Staircase', x: 158, y: 175, description: 'NW Wing staircase' }},
];

export function roomByIdOrNumber(value) {{
  if (!value) return null;
  const q = String(value).toLowerCase().trim();
  return (
    ROOMS.find(
      (r) =>
        r.id.toLowerCase() === q ||
        r.doorNode.toLowerCase() === q ||
        r.number.toLowerCase() === q ||
        r.name.toLowerCase() === q ||
        r.label.toLowerCase() === q
    ) || null
  );
}}
"""

with open(PLAN_OUT, "w", encoding="utf-8") as f:
    f.write(plan_code)
print(f"Generated {PLAN_OUT}")

# Generate jitFirstFloorData.js content
data_code = """/**
 * JIT College Building - First Floor Structured Dataset & Navigation Graph
 * Authoritative Source: Drawing No. JIT/P/3, Lawkesh Tiwari Architects
 * Coordinate System: PDF display space, viewBox="0 80 842 308".
 */

import {
  PLAN,
  ROOMS,
  NAVIGATION_NODES,
  NAVIGATION_EDGES,
  CORRIDORS,
  LANDMARKS,
  ENTRANCES,
  roomByIdOrNumber,
} from './jitFirstFloorPlan';

export const JIT_FIRST_FLOOR_META = {
  ...PLAN,
  buildingName: 'J.I.T. (COLLEGE BUILDING)',
  builtUpAreaSqm: 6131.50,
};

export const JIT_FIRST_FLOOR_ROOMS = ROOMS.map((room) => ({
  ...room,
  building_id: PLAN.buildingId,
  floor: 1,
  room_number: room.number,
  needs_verification: false,
  department: room.department || '',
}));

export const JIT_1F_NAVIGATION_NODES = NAVIGATION_NODES;
export const JIT_1F_NAVIGATION_EDGES = NAVIGATION_EDGES;
export const JIT_1F_CORRIDORS = CORRIDORS;
export const JIT_1F_LANDMARKS = LANDMARKS;
export const JIT_1F_ENTRANCES = ENTRANCES;

export class GraphRouter1F {
  constructor() {
    this.nodes = JIT_1F_NAVIGATION_NODES;
    this.adjacency = {};

    for (const key of Object.keys(this.nodes)) {
      this.adjacency[key] = [];
    }

    for (const [from, to, dist] of JIT_1F_NAVIGATION_EDGES) {
      if (this.nodes[from] && this.nodes[to]) {
        this.adjacency[from].push({ node: to, weight: dist });
        this.adjacency[to].push({ node: from, weight: dist });
      }
    }
  }

  findShortestPath(startId, targetId) {
    if (!this.nodes[startId] || !this.nodes[targetId]) {
      console.warn(`Node not found: start=${startId}, target=${targetId}`);
      return null;
    }

    if (startId === targetId) {
      return {
        path_nodes: [this.nodes[startId]],
        distance_meters: 0,
        estimated_seconds: 0,
        instructions: [`You are already at ${this.nodes[startId].name}`],
      };
    }

    const distances = {};
    const previous = {};
    const visited = new Set();
    const queue = [];

    for (const nodeId of Object.keys(this.nodes)) {
      distances[nodeId] = Infinity;
      previous[nodeId] = null;
    }

    distances[startId] = 0;
    queue.push({ id: startId, dist: 0 });

    while (queue.length > 0) {
      queue.sort((a, b) => a.dist - b.dist);
      const { id: currId, dist: currDist } = queue.shift();
      if (visited.has(currId)) continue;
      visited.add(currId);
      if (currId === targetId) break;

      for (const { node: neighborId, weight } of this.adjacency[currId] || []) {
        if (!visited.has(neighborId)) {
          const newDist = currDist + weight;
          if (newDist < distances[neighborId]) {
            distances[neighborId] = newDist;
            previous[neighborId] = currId;
            queue.push({ id: neighborId, dist: newDist });
          }
        }
      }
    }

    if (distances[targetId] === Infinity) {
      console.warn(`No path found between ${startId} and ${targetId}`);
      return null;
    }

    const pathNodeIds = [];
    let curr = targetId;
    while (curr) {
      pathNodeIds.unshift(curr);
      curr = previous[curr];
    }

    const pathNodes = pathNodeIds.map((id) => this.nodes[id]);
    const distanceMeters = Math.round(distances[targetId] * 10) / 10;
    const estimatedSeconds = Math.max(Math.round(distanceMeters / 1.2), 10);

    const instructions = [`Start from ${this.nodes[startId].name}`];
    for (let i = 1; i < pathNodes.length - 1; i += 1) {
      const node = pathNodes[i];
      if (node.type === 'junction' || node.type === 'stairs') {
        instructions.push(`Follow corridor via ${node.name}`);
      }
    }
    instructions.push(`Arrive at ${this.nodes[targetId].name}`);

    return {
      from_node: startId,
      to_node: targetId,
      start_name: this.nodes[startId].name,
      destination_name: this.nodes[targetId].name,
      destination_floor: 1,
      distance_meters: distanceMeters,
      estimated_seconds: estimatedSeconds,
      floor_changes: 0,
      instructions,
      path_nodes: pathNodes,
    };
  }
}

export const router1F = new GraphRouter1F();

export function searchJIT1FRooms(query = '') {
  const cleanQ = query.trim().toLowerCase();
  if (!cleanQ) return JIT_FIRST_FLOOR_ROOMS;

  return JIT_FIRST_FLOOR_ROOMS.filter((room) => {
    const matchName = room.name.toLowerCase().includes(cleanQ);
    const matchLabel = room.label.toLowerCase().includes(cleanQ);
    const matchNum = room.room_number.toLowerCase().includes(cleanQ);
    const matchCat = room.category.toLowerCase().includes(cleanQ);
    const matchBlock = room.block ? room.block.toLowerCase().includes(cleanQ) : false;
    return matchName || matchLabel || matchNum || matchCat || matchBlock;
  });
}

export function getJIT1FRoomById(id) {
  return roomByIdOrNumber(id) || null;
}

export function getJIT1FNodeById(nodeId) {
  return JIT_1F_NAVIGATION_NODES[nodeId] || null;
}
"""

with open(DATA_OUT, "w", encoding="utf-8") as f:
    f.write(data_code)
print(f"Generated {DATA_OUT}")

