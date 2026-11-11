import json
import os

BASE = r"c:\Users\falgu\Documents\InsideNav_pr\InsideNav"
PLAN_JS = os.path.join(BASE, "frontend", "src", "data", "jitSecondFloorPlan.js")
DATA_JS = os.path.join(BASE, "frontend", "src", "data", "jitSecondFloorData.js")

# Authoritative rooms definition for Second Floor (Drawing JIT/P/4)
ROOMS = [
  # Central Rotunda & Administration / Library (Block 3)
  {
    "id": "JIT-2F-ROOM-301",
    "room_number": "301",
    "name": "Central Library (8.0 M. Wide)",
    "category": "library",
    "department": "Central Facilities",
    "x": 469,
    "y": 286,
    "w": 76,
    "h": 74,
    "doorNode": "DOOR_JIT-2F-ROOM-301",
    "priority": 3,
    "description": "Central College Library with circular reading gallery and extensive book repository."
  },
  {
    "id": "JIT-2F-ROOM-301A",
    "room_number": "301A",
    "name": "Librarian Room",
    "category": "office",
    "department": "Library Administration",
    "x": 424,
    "y": 308,
    "w": 28,
    "h": 22,
    "doorNode": "DOOR_JIT-2F-ROOM-301A",
    "priority": 1,
    "description": "Chief Librarian office and catalog control."
  },
  {
    "id": "JIT-2F-ROOM-302",
    "room_number": "302",
    "name": "Male Toilet (West Rotunda)",
    "category": "toilet",
    "department": "Facilities",
    "x": 420,
    "y": 272,
    "w": 22,
    "h": 20,
    "doorNode": "DOOR_JIT-2F-ROOM-302",
    "priority": 1,
    "description": "Male washroom and service shaft."
  },
  {
    "id": "JIT-2F-ROOM-353",
    "room_number": "353",
    "name": "Female Toilet (East Rotunda)",
    "category": "toilet",
    "department": "Facilities",
    "x": 516,
    "y": 272,
    "w": 22,
    "h": 20,
    "doorNode": "DOOR_JIT-2F-ROOM-353",
    "priority": 1,
    "description": "Female washroom and service shaft."
  },
  {
    "id": "JIT-2F-ROOM-331",
    "room_number": "331",
    "name": "Girls Room",
    "category": "facility",
    "department": "Student Amenities",
    "x": 372,
    "y": 268,
    "w": 36,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-331",
    "priority": 2,
    "description": "Dedicated Girls Common Room with study and rest space."
  },
  {
    "id": "JIT-2F-ROOM-331A",
    "room_number": "331A",
    "name": "DIP TR-3 (Tutorial Room)",
    "category": "classroom",
    "department": "Diploma Studies",
    "x": 412,
    "y": 268,
    "w": 28,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-331A",
    "priority": 1,
    "description": "Diploma Tutorial Room 3 (6.60 x 6.00 m)."
  },
  {
    "id": "JIT-2F-ROOM-303",
    "room_number": "303",
    "name": "Boys' Common Room (102.7 Sqm)",
    "category": "facility",
    "department": "Student Amenities",
    "x": 372,
    "y": 300,
    "w": 40,
    "h": 28,
    "doorNode": "DOOR_JIT-2F-ROOM-303",
    "priority": 2,
    "description": "Large Boys Common Room with indoor amenities and recreational space."
  },
  {
    "id": "JIT-2F-ROOM-304",
    "room_number": "304",
    "name": "Faculty Room",
    "category": "cabin",
    "department": "Academic Faculty",
    "x": 350,
    "y": 326,
    "w": 34,
    "h": 26,
    "doorNode": "DOOR_JIT-2F-ROOM-304",
    "priority": 1,
    "description": "Faculty workstations and discussion area (7.20 x 9.40 m)."
  },

  # Block 1 - North-West Wing Classrooms & Laboratories
  {
    "id": "JIT-2F-ROOM-316",
    "room_number": "316",
    "name": "NW Staircase & Service Lobby",
    "category": "facility",
    "department": "Circulation",
    "x": 16,
    "y": 120,
    "w": 18,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-316",
    "priority": 1,
    "description": "West wing fire exit and staircase lobby."
  },
  {
    "id": "JIT-2F-ROOM-317",
    "room_number": "317",
    "name": "Girl's & Boy's Toilets (NW Wing)",
    "category": "toilet",
    "department": "Facilities",
    "x": 22,
    "y": 104,
    "w": 26,
    "h": 22,
    "doorNode": "DOOR_JIT-2F-ROOM-317",
    "priority": 1,
    "description": "North-west student washrooms."
  },
  {
    "id": "JIT-2F-ROOM-318A",
    "room_number": "318A",
    "name": "Faculty Room (NW)",
    "category": "cabin",
    "department": "Academic Faculty",
    "x": 42,
    "y": 114,
    "w": 18,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-318A",
    "priority": 1,
    "description": "Faculty Room (3.7 x 9.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-318",
    "room_number": "318",
    "name": "UG CLASS-21",
    "category": "classroom",
    "department": "Undergraduate Studies",
    "x": 68,
    "y": 114,
    "w": 32,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-318",
    "priority": 2,
    "description": "Undergraduate Classroom 21 (11.0 x 9.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-319A",
    "room_number": "319A",
    "name": "PG TR-4 (Tutorial Room)",
    "category": "classroom",
    "department": "Postgraduate Studies",
    "x": 84,
    "y": 114,
    "w": 18,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-319A",
    "priority": 1,
    "description": "Postgraduate Tutorial Room 4 (3.7 x 9.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-319",
    "room_number": "319",
    "name": "PG LAB-4",
    "category": "lab",
    "department": "Postgraduate Engineering",
    "x": 108,
    "y": 114,
    "w": 28,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-319",
    "priority": 2,
    "description": "Postgraduate Engineering Laboratory 4 (7.40 x 9.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-320",
    "room_number": "320",
    "name": "UG CLASS-22",
    "category": "classroom",
    "department": "Undergraduate Studies",
    "x": 144,
    "y": 114,
    "w": 32,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-320",
    "priority": 2,
    "description": "Undergraduate Classroom 22 (11.0 x 9.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-321",
    "room_number": "321",
    "name": "UG LAB-34",
    "category": "lab",
    "department": "Undergraduate Engineering",
    "x": 186,
    "y": 114,
    "w": 34,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-321",
    "priority": 2,
    "description": "Undergraduate Laboratory 34 (11.0 x 9.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-322",
    "room_number": "322",
    "name": "UG CLASS-23",
    "category": "classroom",
    "department": "Undergraduate Studies",
    "x": 236,
    "y": 114,
    "w": 36,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-322",
    "priority": 2,
    "description": "Undergraduate Classroom 23 (14.0 x 9.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-323",
    "room_number": "323",
    "name": "UG CLASS-24",
    "category": "classroom",
    "department": "Undergraduate Studies",
    "x": 242,
    "y": 168,
    "w": 36,
    "h": 26,
    "doorNode": "DOOR_JIT-2F-ROOM-323",
    "priority": 2,
    "description": "Undergraduate Classroom 24 (14.0 x 10.4 m)."
  },
  {
    "id": "JIT-2F-ROOM-324",
    "room_number": "324",
    "name": "UG CLASS-25",
    "category": "classroom",
    "department": "Undergraduate Studies",
    "x": 190,
    "y": 168,
    "w": 32,
    "h": 26,
    "doorNode": "DOOR_JIT-2F-ROOM-324",
    "priority": 2,
    "description": "Undergraduate Classroom 25 (10.4 x 10.4 m)."
  },
  {
    "id": "JIT-2F-ROOM-315",
    "room_number": "315",
    "name": "Staff Room (NW)",
    "category": "cabin",
    "department": "Academic Faculty",
    "x": 136,
    "y": 166,
    "w": 30,
    "h": 22,
    "doorNode": "DOOR_JIT-2F-ROOM-315",
    "priority": 1,
    "description": "Faculty staff room (10.0 x 4.0 m)."
  },

  # Block 1 - West Wing Labs & Classrooms
  {
    "id": "JIT-2F-ROOM-314",
    "room_number": "314",
    "name": "UG CLASS-20",
    "category": "classroom",
    "department": "Undergraduate Studies",
    "x": 136,
    "y": 215,
    "w": 34,
    "h": 26,
    "doorNode": "DOOR_JIT-2F-ROOM-314",
    "priority": 2,
    "description": "Undergraduate Classroom 20 (10.0 x 11.2 m)."
  },
  {
    "id": "JIT-2F-ROOM-313",
    "room_number": "313",
    "name": "UG TR-9 (Tutorial Room)",
    "category": "classroom",
    "department": "Undergraduate Studies",
    "x": 136,
    "y": 236,
    "w": 34,
    "h": 20,
    "doorNode": "DOOR_JIT-2F-ROOM-313",
    "priority": 1,
    "description": "Undergraduate Tutorial Room 9 (10.0 x 4.9 m)."
  },
  {
    "id": "JIT-2F-ROOM-312",
    "room_number": "312",
    "name": "UG LAB-33",
    "category": "lab",
    "department": "Undergraduate Engineering",
    "x": 134,
    "y": 278,
    "w": 34,
    "h": 26,
    "doorNode": "DOOR_JIT-2F-ROOM-312",
    "priority": 2,
    "description": "Undergraduate Laboratory 33 (10.0 x 10.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-311A",
    "room_number": "311A",
    "name": "Faculty Seating (West)",
    "category": "cabin",
    "department": "Academic Faculty",
    "x": 134,
    "y": 302,
    "w": 34,
    "h": 16,
    "doorNode": "DOOR_JIT-2F-ROOM-311A",
    "priority": 1,
    "description": "Faculty Seating (5.20 x 2.50 m)."
  },
  {
    "id": "JIT-2F-ROOM-311",
    "room_number": "311",
    "name": "UG LAB-32",
    "category": "lab",
    "department": "Undergraduate Engineering",
    "x": 134,
    "y": 328,
    "w": 34,
    "h": 26,
    "doorNode": "DOOR_JIT-2F-ROOM-311",
    "priority": 2,
    "description": "Undergraduate Laboratory 32 (10.0 x 12.8 m)."
  },
  {
    "id": "JIT-2F-ROOM-310",
    "room_number": "310",
    "name": "DIPLOMA D.H. (Drawing Hall)",
    "category": "lab",
    "department": "Diploma Studies",
    "x": 134,
    "y": 372,
    "w": 34,
    "h": 32,
    "doorNode": "DOOR_JIT-2F-ROOM-310",
    "priority": 2,
    "description": "Diploma Drawing Hall (10.0 x 12.8 m)."
  },

  # Block 1 - Main Spine Labs
  {
    "id": "JIT-2F-ROOM-325",
    "room_number": "325",
    "name": "DIP LAB-3 (North Spine)",
    "category": "lab",
    "department": "Diploma Studies",
    "x": 192,
    "y": 272,
    "w": 30,
    "h": 22,
    "doorNode": "DOOR_JIT-2F-ROOM-325",
    "priority": 2,
    "description": "Diploma Laboratory 3 (10.0 x 6.70 m)."
  },
  {
    "id": "JIT-2F-ROOM-326",
    "room_number": "326",
    "name": "UG LAB-35 (North Spine)",
    "category": "lab",
    "department": "Undergraduate Engineering",
    "x": 240,
    "y": 272,
    "w": 30,
    "h": 22,
    "doorNode": "DOOR_JIT-2F-ROOM-326",
    "priority": 2,
    "description": "Undergraduate Laboratory 35 (10.0 x 6.70 m)."
  },
  {
    "id": "JIT-2F-ROOM-309",
    "room_number": "309",
    "name": "DIP LAB-4 (South Spine)",
    "category": "lab",
    "department": "Diploma Studies",
    "x": 202,
    "y": 310,
    "w": 30,
    "h": 22,
    "doorNode": "DOOR_JIT-2F-ROOM-309",
    "priority": 2,
    "description": "Diploma Laboratory 4 (10.0 x 6.70 m)."
  },
  {
    "id": "JIT-2F-ROOM-308",
    "room_number": "308",
    "name": "DIP LAB-3B (South Spine)",
    "category": "lab",
    "department": "Diploma Studies",
    "x": 240,
    "y": 310,
    "w": 30,
    "h": 22,
    "doorNode": "DOOR_JIT-2F-ROOM-308",
    "priority": 2,
    "description": "Diploma Laboratory 3B (10.0 x 6.70 m)."
  },

  # Block 2 - Courtyard Wing West
  {
    "id": "JIT-2F-ROOM-327",
    "room_number": "327",
    "name": "Faculty Seating (B2-W)",
    "category": "cabin",
    "department": "Academic Faculty",
    "x": 282,
    "y": 275,
    "w": 20,
    "h": 16,
    "doorNode": "DOOR_JIT-2F-ROOM-327",
    "priority": 1,
    "description": "Faculty desk (3.0 x 2.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-328",
    "room_number": "328",
    "name": "UG LAB-36",
    "category": "lab",
    "department": "Undergraduate Engineering",
    "x": 274,
    "y": 252,
    "w": 26,
    "h": 32,
    "doorNode": "DOOR_JIT-2F-ROOM-328",
    "priority": 2,
    "description": "Undergraduate Laboratory 36 (6.0 x 12.45 m)."
  },
  {
    "id": "JIT-2F-ROOM-329",
    "room_number": "329",
    "name": "PG TR-5 (Tutorial Room)",
    "category": "classroom",
    "department": "Postgraduate Studies",
    "x": 308,
    "y": 234,
    "w": 34,
    "h": 20,
    "doorNode": "DOOR_JIT-2F-ROOM-329",
    "priority": 1,
    "description": "Postgraduate Tutorial Room 5 (12.40 x 4.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-330",
    "room_number": "330",
    "name": "DIP CLASS-2",
    "category": "classroom",
    "department": "Diploma Studies",
    "x": 352,
    "y": 240,
    "w": 30,
    "h": 26,
    "doorNode": "DOOR_JIT-2F-ROOM-330",
    "priority": 2,
    "description": "Diploma Classroom 2 (7.20 x 9.40 m)."
  },
  {
    "id": "JIT-2F-ROOM-307",
    "room_number": "307",
    "name": "Faculty Seating (B2-S)",
    "category": "cabin",
    "department": "Academic Faculty",
    "x": 276,
    "y": 298,
    "w": 20,
    "h": 16,
    "doorNode": "DOOR_JIT-2F-ROOM-307",
    "priority": 1,
    "description": "Faculty Seating (3.0 x 2.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-306",
    "room_number": "306",
    "name": "PG LAB-3",
    "category": "lab",
    "department": "Postgraduate Engineering",
    "x": 274,
    "y": 334,
    "w": 26,
    "h": 32,
    "doorNode": "DOOR_JIT-2F-ROOM-306",
    "priority": 2,
    "description": "Postgraduate Laboratory 3 (6.0 x 12.45 m)."
  },
  {
    "id": "JIT-2F-ROOM-305A",
    "room_number": "305A",
    "name": "HOD Room & Dept Office",
    "category": "office",
    "department": "Department Administration",
    "x": 296,
    "y": 352,
    "w": 28,
    "h": 20,
    "doorNode": "DOOR_JIT-2F-ROOM-305A",
    "priority": 2,
    "description": "Head of Department office & departmental administration (6.10 x 4.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-305B",
    "room_number": "305B",
    "name": "Faculty Room (B2-SE)",
    "category": "cabin",
    "department": "Academic Faculty",
    "x": 322,
    "y": 352,
    "w": 24,
    "h": 20,
    "doorNode": "DOOR_JIT-2F-ROOM-305B",
    "priority": 1,
    "description": "Faculty room workstations (7.20 x 9.40 m)."
  },

  # Block 4 - Courtyard Wing East
  {
    "id": "JIT-2F-ROOM-332",
    "room_number": "332",
    "name": "DIPLOMA CR-3",
    "category": "classroom",
    "department": "Diploma Studies",
    "x": 554,
    "y": 274,
    "w": 34,
    "h": 22,
    "doorNode": "DOOR_JIT-2F-ROOM-332",
    "priority": 2,
    "description": "Diploma Classroom 3 (12.50 x 6.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-333",
    "room_number": "333",
    "name": "DIPLOMA CR-4",
    "category": "classroom",
    "department": "Diploma Studies",
    "x": 588,
    "y": 272,
    "w": 26,
    "h": 32,
    "doorNode": "DOOR_JIT-2F-ROOM-333",
    "priority": 2,
    "description": "Diploma Classroom 4 (6.10 x 12.50 m)."
  },
  {
    "id": "JIT-2F-ROOM-334",
    "room_number": "334",
    "name": "DIP CR-5",
    "category": "classroom",
    "department": "Diploma Studies",
    "x": 594,
    "y": 216,
    "w": 32,
    "h": 26,
    "doorNode": "DOOR_JIT-2F-ROOM-334",
    "priority": 2,
    "description": "Diploma Classroom 5 (9.35 x 9.10 m)."
  },
  {
    "id": "JIT-2F-ROOM-335",
    "room_number": "335",
    "name": "UG LAB-27",
    "category": "lab",
    "department": "Undergraduate Engineering",
    "x": 628,
    "y": 216,
    "w": 30,
    "h": 26,
    "doorNode": "DOOR_JIT-2F-ROOM-335",
    "priority": 2,
    "description": "Undergraduate Laboratory 27 (8.20 x 9.10 m)."
  },
  {
    "id": "JIT-2F-ROOM-336",
    "room_number": "336",
    "name": "DIP CR-6",
    "category": "classroom",
    "department": "Diploma Studies",
    "x": 660,
    "y": 216,
    "w": 32,
    "h": 26,
    "doorNode": "DOOR_JIT-2F-ROOM-336",
    "priority": 2,
    "description": "Diploma Classroom 6 (9.45 x 9.10 m)."
  },
  {
    "id": "JIT-2F-ROOM-337",
    "room_number": "337",
    "name": "Girls Common Room (East)",
    "category": "facility",
    "department": "Student Amenities",
    "x": 666,
    "y": 258,
    "w": 26,
    "h": 28,
    "doorNode": "DOOR_JIT-2F-ROOM-337",
    "priority": 1,
    "description": "Girls Common Room (6.00 x 8.25 m)."
  },
  {
    "id": "JIT-2F-ROOM-338",
    "room_number": "338",
    "name": "Student Toilets (East Courtyard)",
    "category": "toilet",
    "department": "Facilities",
    "x": 658,
    "y": 276,
    "w": 24,
    "h": 16,
    "doorNode": "DOOR_JIT-2F-ROOM-338",
    "priority": 1,
    "description": "Boy's and Girl's toilet facilities."
  },
  {
    "id": "JIT-2F-ROOM-348",
    "room_number": "348",
    "name": "DIPLOMA LAB-11",
    "category": "lab",
    "department": "Diploma Studies",
    "x": 664,
    "y": 334,
    "w": 26,
    "h": 32,
    "doorNode": "DOOR_JIT-2F-ROOM-348",
    "priority": 2,
    "description": "Diploma Laboratory 11 (6.0 x 12.45 m)."
  },
  {
    "id": "JIT-2F-ROOM-349",
    "room_number": "349",
    "name": "Staff Room (East Courtyard)",
    "category": "cabin",
    "department": "Academic Faculty",
    "x": 626,
    "y": 352,
    "w": 34,
    "h": 20,
    "doorNode": "DOOR_JIT-2F-ROOM-349",
    "priority": 1,
    "description": "Faculty staff workstations (12.40 x 4.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-350",
    "room_number": "350",
    "name": "HOD Cabin (East Courtyard)",
    "category": "office",
    "department": "Department Administration",
    "x": 588,
    "y": 352,
    "w": 28,
    "h": 20,
    "doorNode": "DOOR_JIT-2F-ROOM-350",
    "priority": 2,
    "description": "Head of Department Cabin (7.30 x 6.20 m)."
  },
  {
    "id": "JIT-2F-ROOM-351",
    "room_number": "351",
    "name": "DIPLOMA LAB-12",
    "category": "lab",
    "department": "Diploma Studies",
    "x": 588,
    "y": 316,
    "w": 28,
    "h": 28,
    "doorNode": "DOOR_JIT-2F-ROOM-351",
    "priority": 2,
    "description": "Diploma Laboratory 12 (7.30 x 10.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-352",
    "room_number": "352",
    "name": "DIPLOMA LAB-13",
    "category": "lab",
    "department": "Diploma Studies",
    "x": 552,
    "y": 314,
    "w": 34,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-352",
    "priority": 2,
    "description": "Diploma Laboratory 13 (12.50 x 6.0 m)."
  },

  # Block 5 - East Spine Classrooms & Laboratories
  {
    "id": "JIT-2F-ROOM-339",
    "room_number": "339",
    "name": "DIPLOMA CR-7",
    "category": "classroom",
    "department": "Diploma Studies",
    "x": 698,
    "y": 272,
    "w": 30,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-339",
    "priority": 2,
    "description": "Diploma Classroom 7 (10.0 x 8.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-340",
    "room_number": "340",
    "name": "DIPLOMA LAB-4",
    "category": "lab",
    "department": "Diploma Studies",
    "x": 748,
    "y": 272,
    "w": 30,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-340",
    "priority": 2,
    "description": "Diploma Laboratory 4 (10.0 x 8.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-346",
    "room_number": "346",
    "name": "DIPLOMA CR-9",
    "category": "classroom",
    "department": "Diploma Studies",
    "x": 698,
    "y": 312,
    "w": 30,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-346",
    "priority": 2,
    "description": "Diploma Classroom 9 (10.0 x 6.70 m)."
  },
  {
    "id": "JIT-2F-ROOM-345",
    "room_number": "345",
    "name": "DIPLOMA CR-8",
    "category": "classroom",
    "department": "Diploma Studies",
    "x": 740,
    "y": 312,
    "w": 30,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-345",
    "priority": 2,
    "description": "Diploma Classroom 8 (10.0 x 6.70 m)."
  },

  # Far East Wing (Block 5 Wing)
  {
    "id": "JIT-2F-ROOM-341",
    "room_number": "341",
    "name": "DIP SEMINAR (Seminar Hall)",
    "category": "auditorium",
    "department": "Diploma Studies",
    "x": 802,
    "y": 222,
    "w": 34,
    "h": 34,
    "doorNode": "DOOR_JIT-2F-ROOM-341",
    "priority": 3,
    "description": "Diploma Seminar Hall (10.0 x 13.30 m)."
  },
  {
    "id": "JIT-2F-ROOM-342",
    "room_number": "342",
    "name": "DIPLOMA LAB-5",
    "category": "lab",
    "department": "Diploma Studies",
    "x": 802,
    "y": 252,
    "w": 34,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-342",
    "priority": 2,
    "description": "Diploma Laboratory 5 (10.0 x 6.80 m)."
  },
  {
    "id": "JIT-2F-ROOM-342A",
    "room_number": "342A",
    "name": "First Aid Medical Room",
    "category": "facility",
    "department": "Campus Health",
    "x": 804,
    "y": 268,
    "w": 28,
    "h": 16,
    "doorNode": "DOOR_JIT-2F-ROOM-342A",
    "priority": 2,
    "description": "Campus first aid station and emergency medical care (5.0 x 3.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-342B",
    "room_number": "342B",
    "name": "General Store",
    "category": "facility",
    "department": "Campus Facilities",
    "x": 812,
    "y": 286,
    "w": 22,
    "h": 16,
    "doorNode": "DOOR_JIT-2F-ROOM-342B",
    "priority": 1,
    "description": "Supplies and equipment storage (5.0 x 3.0 m)."
  },
  {
    "id": "JIT-2F-ROOM-343A",
    "room_number": "343A",
    "name": "DIPLOMA LAB-6",
    "category": "lab",
    "department": "Diploma Studies",
    "x": 802,
    "y": 312,
    "w": 34,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-343A",
    "priority": 2,
    "description": "Diploma Laboratory 6 (10.0 x 6.80 m)."
  },
  {
    "id": "JIT-2F-ROOM-343B",
    "room_number": "343B",
    "name": "DIPLOMA LAB-7",
    "category": "lab",
    "department": "Diploma Studies",
    "x": 802,
    "y": 336,
    "w": 34,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-343B",
    "priority": 2,
    "description": "Diploma Laboratory 7 (10.0 x 6.80 m)."
  },
  {
    "id": "JIT-2F-ROOM-344A",
    "room_number": "344A",
    "name": "DIPLOMA LAB-8",
    "category": "lab",
    "department": "Diploma Studies",
    "x": 802,
    "y": 360,
    "w": 34,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-344A",
    "priority": 2,
    "description": "Diploma Laboratory 8 (10.0 x 6.80 m)."
  },
  {
    "id": "JIT-2F-ROOM-344B",
    "room_number": "344B",
    "name": "DIPLOMA LAB-9 / LAB-10",
    "category": "lab",
    "department": "Diploma Studies",
    "x": 802,
    "y": 384,
    "w": 34,
    "h": 24,
    "doorNode": "DOOR_JIT-2F-ROOM-344B",
    "priority": 2,
    "description": "Diploma Laboratory 9 & 10 (10.0 x 6.80 m)."
  }
]

# Generate nodes and corridor network
MAIN_Y = 279
NW_Y = 131
EAST_X = 782
LOWER_B4_Y = 326
LOWER_B2_Y = 326

NAVIGATION_NODES = {
  # Main Spine corridor nodes along y=279
  "NODE_2F_SPINE_01": {"id": "NODE_2F_SPINE_01", "x": 152, "y": MAIN_Y, "label": "West Wing Junction (Block 1)", "type": "corridor"},
  "NODE_2F_SPINE_02": {"id": "NODE_2F_SPINE_02", "x": 216, "y": MAIN_Y, "label": "Block 1 Corridor Spine", "type": "corridor"},
  "NODE_2F_SPINE_03": {"id": "NODE_2F_SPINE_03", "x": 268, "y": MAIN_Y, "label": "Block 2 West Entrance", "type": "corridor"},
  "NODE_2F_SPINE_04": {"id": "NODE_2F_SPINE_04", "x": 338, "y": MAIN_Y, "label": "Block 2 Corridor Spine", "type": "corridor"},
  "NODE_2F_SPINE_05": {"id": "NODE_2F_SPINE_05", "x": 395, "y": MAIN_Y, "label": "West Rotunda Approach", "type": "corridor"},
  "NODE_2F_SPINE_06": {"id": "NODE_2F_SPINE_06", "x": 469, "y": MAIN_Y, "label": "Central Library Rotunda", "type": "corridor"},
  "NODE_2F_SPINE_07": {"id": "NODE_2F_SPINE_07", "x": 542, "y": MAIN_Y, "label": "East Rotunda Approach", "type": "corridor"},
  "NODE_2F_SPINE_08": {"id": "NODE_2F_SPINE_08", "x": 612, "y": MAIN_Y, "label": "Block 4 Corridor Spine", "type": "corridor"},
  "NODE_2F_SPINE_09": {"id": "NODE_2F_SPINE_09", "x": 678, "y": MAIN_Y, "label": "Block 4 East Entrance", "type": "corridor"},
  "NODE_2F_SPINE_10": {"id": "NODE_2F_SPINE_10", "x": 724, "y": MAIN_Y, "label": "Block 5 Corridor Spine", "type": "corridor"},
  "NODE_2F_SPINE_11": {"id": "NODE_2F_SPINE_11", "x": EAST_X, "y": MAIN_Y, "label": "East Wing Junction (Block 5)", "type": "corridor"},

  # North-West wing corridor
  "NODE_2F_NW_CORNER": {"id": "NODE_2F_NW_CORNER", "x": 152, "y": NW_Y, "label": "NW Corridor Turn", "type": "corridor"},
  "NODE_2F_NW_MID_W": {"id": "NODE_2F_NW_MID_W", "x": 92, "y": NW_Y, "label": "NW Corridor Mid-West", "type": "corridor"},
  "NODE_2F_NW_END_W": {"id": "NODE_2F_NW_END_W", "x": 32, "y": NW_Y, "label": "NW Wing End", "type": "corridor"},
  "NODE_2F_NW_MID_E": {"id": "NODE_2F_NW_MID_E", "x": 212, "y": NW_Y, "label": "NW Corridor Mid-East", "type": "corridor"},
  "NODE_2F_NW_END_E": {"id": "NODE_2F_NW_END_E", "x": 270, "y": NW_Y, "label": "NW Wing East", "type": "corridor"},

  # West wing vertical spine (labs 310-315)
  "NODE_2F_W_VERT_01": {"id": "NODE_2F_W_VERT_01", "x": 152, "y": 180, "label": "West Wing Upper Spine", "type": "corridor"},
  "NODE_2F_W_VERT_02": {"id": "NODE_2F_W_VERT_02", "x": 152, "y": 230, "label": "West Wing Mid Spine", "type": "corridor"},
  "NODE_2F_W_VERT_03": {"id": "NODE_2F_W_VERT_03", "x": 152, "y": 326, "label": "West Wing Lower Spine", "type": "corridor"},
  "NODE_2F_W_VERT_04": {"id": "NODE_2F_W_VERT_04", "x": 152, "y": 372, "label": "West Wing Drawing Hall Lobby", "type": "corridor"},

  # Block 2 courtyard loop
  "NODE_2F_B2_NW": {"id": "NODE_2F_B2_NW", "x": 296, "y": 252, "label": "Block 2 NW Courtyard", "type": "corridor"},
  "NODE_2F_B2_NE": {"id": "NODE_2F_B2_NE", "x": 378, "y": 252, "label": "Block 2 NE Courtyard", "type": "corridor"},
  "NODE_2F_B2_SW": {"id": "NODE_2F_B2_SW", "x": 296, "y": LOWER_B2_Y, "label": "Block 2 SW Courtyard", "type": "corridor"},
  "NODE_2F_B2_SE": {"id": "NODE_2F_B2_SE", "x": 378, "y": LOWER_B2_Y, "label": "Block 2 SE Courtyard", "type": "corridor"},

  # Block 4 courtyard loop
  "NODE_2F_B4_NW": {"id": "NODE_2F_B4_NW", "x": 570, "y": 252, "label": "Block 4 NW Courtyard", "type": "corridor"},
  "NODE_2F_B4_NE": {"id": "NODE_2F_B4_NE", "x": 640, "y": 252, "label": "Block 4 NE Courtyard", "type": "corridor"},
  "NODE_2F_B4_SW": {"id": "NODE_2F_B4_SW", "x": 570, "y": LOWER_B4_Y, "label": "Block 4 SW Courtyard", "type": "corridor"},
  "NODE_2F_B4_SE": {"id": "NODE_2F_B4_SE", "x": 640, "y": LOWER_B4_Y, "label": "Block 4 SE Courtyard", "type": "corridor"},

  # East Wing vertical spine (rooms 341-344)
  "NODE_2F_EAST_N1": {"id": "NODE_2F_EAST_N1", "x": EAST_X, "y": 222, "label": "East Wing Seminar Lobby", "type": "corridor"},
  "NODE_2F_EAST_N2": {"id": "NODE_2F_EAST_N2", "x": EAST_X, "y": 252, "label": "East Wing Upper Spine", "type": "corridor"},
  "NODE_2F_EAST_S1": {"id": "NODE_2F_EAST_S1", "x": EAST_X, "y": 312, "label": "East Wing Mid Spine", "type": "corridor"},
  "NODE_2F_EAST_S2": {"id": "NODE_2F_EAST_S2", "x": EAST_X, "y": 348, "label": "East Wing Lower Spine", "type": "corridor"},
  "NODE_2F_EAST_S3": {"id": "NODE_2F_EAST_S3", "x": EAST_X, "y": 384, "label": "East Wing End", "type": "corridor"},

  # Key Staircase vertical connection nodes
  "NODE_2F_STAIR_B3_W": {"id": "NODE_2F_STAIR_B3_W", "x": 416, "y": 275, "label": "West Rotunda Staircase", "type": "staircase"},
  "NODE_2F_STAIR_B3_E": {"id": "NODE_2F_STAIR_B3_E", "x": 522, "y": 275, "label": "East Rotunda Staircase", "type": "staircase"},
  "NODE_2F_STAIR_B1_NW": {"id": "NODE_2F_STAIR_B1_NW", "x": 16, "y": 120, "label": "NW Wing Staircase", "type": "staircase"},
  "NODE_2F_STAIR_B5": {"id": "NODE_2F_STAIR_B5", "x": 768, "y": 312, "label": "Block 5 Staircase", "type": "staircase"}
}

# Add door nodes for all rooms
for r in ROOMS:
    dn = r["doorNode"]
    # Position door node on nearest corridor
    rx, ry = r["x"], r["y"]
    if ry < 150: # NW wing
        dx, dy = rx, NW_Y
    elif rx < 170: # West wing vertical
        dx, dy = 152, ry
    elif rx > 760: # East wing vertical
        dx, dy = EAST_X, ry
    elif 270 <= rx <= 390 and ry < 270: # Block 2 upper
        dx, dy = rx, 252
    elif 270 <= rx <= 390 and ry > 290: # Block 2 lower
        dx, dy = rx, LOWER_B2_Y
    elif 540 <= rx <= 670 and ry < 270: # Block 4 upper
        dx, dy = rx, 252
    elif 540 <= rx <= 670 and ry > 290: # Block 4 lower
        dx, dy = rx, LOWER_B4_Y
    else: # Near main spine
        dx, dy = rx, MAIN_Y

    NAVIGATION_NODES[dn] = {
        "id": dn,
        "x": round(dx, 1),
        "y": round(dy, 1),
        "label": f"Door to {r['name']}",
        "type": "door",
        "roomId": r["id"]
    }

# Corridor segments for 2D visualization
CORRIDORS = [
  {"id": "corr-2f-spine-main", "d": f"M 152 {MAIN_Y} L {EAST_X} {MAIN_Y}", "width": 8.0, "name": "Main Corridor Spine (3.0M)"},
  {"id": "corr-2f-w-vert", "d": f"M 152 {NW_Y} L 152 380", "width": 8.0, "name": "West Wing Corridor Spine"},
  {"id": "corr-2f-nw-wing", "d": f"M 16 {NW_Y} L 270 {NW_Y}", "width": 8.0, "name": "North-West Wing Corridor"},
  {"id": "corr-2f-east-vert", "d": f"M {EAST_X} 205 L {EAST_X} 390", "width": 8.0, "name": "East Wing Corridor Spine"},
  {"id": "corr-2f-b2-loop", "d": f"M 268 {MAIN_Y} L 296 252 L 378 252 L 395 {MAIN_Y} L 378 {LOWER_B2_Y} L 296 {LOWER_B2_Y} Z", "width": 6.5, "name": "Block 2 Courtyard Corridor"},
  {"id": "corr-2f-b4-loop", "d": f"M 542 {MAIN_Y} L 570 252 L 640 252 L 678 {MAIN_Y} L 640 {LOWER_B4_Y} L 570 {LOWER_B4_Y} Z", "width": 6.5, "name": "Block 4 Courtyard Corridor"}
]

print(f"Total 2F rooms: {len(ROOMS)}")
print(f"Total 2F navigation nodes: {len(NAVIGATION_NODES)}")

# Write jitSecondFloorPlan.js
plan_code = f"""/**
 * JIT College Building — Second Floor Plan Geometry & Corridor Navigation Graph
 *
 * Authoritative source: Drawing JIT/P/4 (Lawkesh Tiwari Architects), page 3 of
 * docs/JIT_BUILDING_PLAN.pdf. Coordinates match display-space points (842 x 595).
 */

export const PLAN = {{
  buildingId: 'jit-college-main',
  buildingName: 'J.I.T. (College Building)',
  drawingNo: 'JIT/P/4',
  floorId: 'JIT-2F',
  floorNumber: 2,
  floorName: 'Second Floor',
  viewBox: '0 70 842 335',
  width: 842,
  height: 335,
  minX: 0,
  minY: 70,
  unitsPerMeter: 3.3,
  defaultStartNode: 'NODE_2F_STAIR_B3_W',
}};

export const PLAN_BOUNDS = {{ x: 4, y: 75, width: 833, height: 325 }};

export const JIT_SECOND_FLOOR_ROOMS = {json.dumps(ROOMS, indent=2)};

export const JIT_2F_NAVIGATION_NODES = {json.dumps(NAVIGATION_NODES, indent=2)};

export const JIT_2F_CORRIDORS = {json.dumps(CORRIDORS, indent=2)};
"""

with open(PLAN_JS, "w", encoding="utf-8") as f:
    f.write(plan_code)
print(f"Wrote {PLAN_JS}")

# Write jitSecondFloorData.js with Dijkstra Graph Router
data_code = """import {
  PLAN,
  PLAN_BOUNDS,
  JIT_SECOND_FLOOR_ROOMS,
  JIT_2F_NAVIGATION_NODES,
  JIT_2F_CORRIDORS,
} from './jitSecondFloorPlan';

export { PLAN, PLAN_BOUNDS, JIT_SECOND_FLOOR_ROOMS, JIT_2F_NAVIGATION_NODES, JIT_2F_CORRIDORS };

function distance(n1, n2) {
  const dx = n1.x - n2.x;
  const dy = n1.y - n2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export class GraphRouter2F {
  constructor(nodes) {
    this.nodes = nodes;
    this.graph = {};
    this.buildGraph();
  }

  buildGraph() {
    Object.keys(this.nodes).forEach((id) => {
      this.graph[id] = [];
    });

    const addEdge = (a, b) => {
      if (!this.nodes[a] || !this.nodes[b]) return;
      const d = distance(this.nodes[a], this.nodes[b]);
      if (!this.graph[a].some((edge) => edge.node === b)) {
        this.graph[a].push({ node: b, weight: d });
      }
      if (!this.graph[b].some((edge) => edge.node === a)) {
        this.graph[b].push({ node: a, weight: d });
      }
    };

    // Main spine sequence
    for (let i = 1; i <= 10; i++) {
      const a = `NODE_2F_SPINE_${String(i).padStart(2, '0')}`;
      const b = `NODE_2F_SPINE_${String(i + 1).padStart(2, '0')}`;
      addEdge(a, b);
    }

    // West wing vertical spine
    addEdge('NODE_2F_SPINE_01', 'NODE_2F_NW_CORNER');
    addEdge('NODE_2F_NW_CORNER', 'NODE_2F_W_VERT_01');
    addEdge('NODE_2F_W_VERT_01', 'NODE_2F_W_VERT_02');
    addEdge('NODE_2F_W_VERT_02', 'NODE_2F_SPINE_01');
    addEdge('NODE_2F_SPINE_01', 'NODE_2F_W_VERT_03');
    addEdge('NODE_2F_W_VERT_03', 'NODE_2F_W_VERT_04');

    // North-West wing horizontal
    addEdge('NODE_2F_NW_CORNER', 'NODE_2F_NW_MID_W');
    addEdge('NODE_2F_NW_MID_W', 'NODE_2F_NW_END_W');
    addEdge('NODE_2F_NW_CORNER', 'NODE_2F_NW_MID_E');
    addEdge('NODE_2F_NW_MID_E', 'NODE_2F_NW_END_E');
    addEdge('NODE_2F_NW_END_W', 'NODE_2F_STAIR_B1_NW');

    // Block 2 courtyard loop
    addEdge('NODE_2F_SPINE_03', 'NODE_2F_B2_NW');
    addEdge('NODE_2F_B2_NW', 'NODE_2F_B2_NE');
    addEdge('NODE_2F_B2_NE', 'NODE_2F_SPINE_05');
    addEdge('NODE_2F_SPINE_05', 'NODE_2F_B2_SE');
    addEdge('NODE_2F_B2_SE', 'NODE_2F_B2_SW');
    addEdge('NODE_2F_B2_SW', 'NODE_2F_SPINE_03');
    addEdge('NODE_2F_SPINE_04', 'NODE_2F_B2_NW');
    addEdge('NODE_2F_SPINE_04', 'NODE_2F_B2_SW');

    // Block 4 courtyard loop
    addEdge('NODE_2F_SPINE_07', 'NODE_2F_B4_NW');
    addEdge('NODE_2F_B4_NW', 'NODE_2F_B4_NE');
    addEdge('NODE_2F_B4_NE', 'NODE_2F_SPINE_09');
    addEdge('NODE_2F_SPINE_09', 'NODE_2F_B4_SE');
    addEdge('NODE_2F_B4_SE', 'NODE_2F_B4_SW');
    addEdge('NODE_2F_B4_SW', 'NODE_2F_SPINE_07');
    addEdge('NODE_2F_SPINE_08', 'NODE_2F_B4_NW');
    addEdge('NODE_2F_SPINE_08', 'NODE_2F_B4_SW');

    // East wing vertical spine
    addEdge('NODE_2F_SPINE_11', 'NODE_2F_EAST_N2');
    addEdge('NODE_2F_EAST_N2', 'NODE_2F_EAST_N1');
    addEdge('NODE_2F_SPINE_11', 'NODE_2F_EAST_S1');
    addEdge('NODE_2F_EAST_S1', 'NODE_2F_EAST_S2');
    addEdge('NODE_2F_EAST_S2', 'NODE_2F_EAST_S3');
    addEdge('NODE_2F_SPINE_10', 'NODE_2F_STAIR_B5');
    addEdge('NODE_2F_STAIR_B5', 'NODE_2F_SPINE_11');

    // Staircase connections
    addEdge('NODE_2F_SPINE_05', 'NODE_2F_STAIR_B3_W');
    addEdge('NODE_2F_SPINE_07', 'NODE_2F_STAIR_B3_E');

    // Connect door nodes to nearest corridor node
    const corridorNodes = Object.keys(this.nodes).filter(
      (id) => !id.startsWith('DOOR_')
    );

    Object.keys(this.nodes)
      .filter((id) => id.startsWith('DOOR_'))
      .forEach((doorId) => {
        const door = this.nodes[doorId];
        let bestNode = null;
        let bestDist = Infinity;

        corridorNodes.forEach((cId) => {
          const c = this.nodes[cId];
          const d = distance(door, c);
          if (d < bestDist) {
            bestDist = d;
            bestNode = cId;
          }
        });

        if (bestNode) {
          addEdge(doorId, bestNode);
        }
      });
  }

  findShortestPath(startId, endId) {
    if (!this.graph[startId] || !this.graph[endId]) {
      return null;
    }

    const distances = {};
    const previous = {};
    const unvisited = new Set(Object.keys(this.graph));

    Object.keys(this.graph).forEach((id) => {
      distances[id] = Infinity;
      previous[id] = null;
    });
    distances[startId] = 0;

    while (unvisited.size > 0) {
      let current = null;
      let minDistance = Infinity;

      unvisited.forEach((id) => {
        if (distances[id] < minDistance) {
          minDistance = distances[id];
          current = id;
        }
      });

      if (!current || distances[current] === Infinity) break;
      if (current === endId) break;

      unvisited.delete(current);

      this.graph[current].forEach((edge) => {
        if (unvisited.has(edge.node)) {
          const alt = distances[current] + edge.weight;
          if (alt < distances[edge.node]) {
            distances[edge.node] = alt;
            previous[edge.node] = current;
          }
        }
      });
    }

    if (distances[endId] === Infinity) return null;

    const path = [];
    let curr = endId;
    while (curr) {
      path.unshift(curr);
      curr = previous[curr];
    }

    return {
      path,
      distance: Math.round(distances[endId]),
      points: path.map((id) => ({
        id,
        x: this.nodes[id].x,
        y: this.nodes[id].y,
        name: this.nodes[id].label,
      })),
    };
  }
}

export const router2F = new GraphRouter2F(JIT_2F_NAVIGATION_NODES);

export function getJIT2FRoomById(roomId) {
  return JIT_SECOND_FLOOR_ROOMS.find((r) => r.id === roomId) || null;
}

export function searchJIT2FRooms(query) {
  if (!query || !query.trim()) return JIT_SECOND_FLOOR_ROOMS;
  const q = query.toLowerCase().trim();
  return JIT_SECOND_FLOOR_ROOMS.filter(
    (r) =>
      r.room_number.toLowerCase().includes(q) ||
      r.name.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      (r.department && r.department.toLowerCase().includes(q))
  );
}
"""

with open(DATA_JS, "w", encoding="utf-8") as f:
    f.write(data_code)
print(f"Wrote {DATA_JS}")

