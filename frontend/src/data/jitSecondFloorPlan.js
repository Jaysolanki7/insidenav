/**
 * JIT College Building — Second Floor Plan Geometry & Corridor Navigation Graph
 *
 * Authoritative source: Drawing JIT/P/4 (Lawkesh Tiwari Architects), page 3 of
 * docs/JIT_BUILDING_PLAN.pdf. Coordinates match display-space points (842 x 595).
 */

export const PLAN = {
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
};

export const PLAN_BOUNDS = { x: 4, y: 75, width: 833, height: 325 };

export const JIT_SECOND_FLOOR_ROOMS = [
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
];

export const JIT_2F_NAVIGATION_NODES = {
  "NODE_2F_SPINE_01": {
    "id": "NODE_2F_SPINE_01",
    "x": 152,
    "y": 279,
    "label": "West Wing Junction (Block 1)",
    "type": "corridor"
  },
  "NODE_2F_SPINE_02": {
    "id": "NODE_2F_SPINE_02",
    "x": 216,
    "y": 279,
    "label": "Block 1 Corridor Spine",
    "type": "corridor"
  },
  "NODE_2F_SPINE_03": {
    "id": "NODE_2F_SPINE_03",
    "x": 268,
    "y": 279,
    "label": "Block 2 West Entrance",
    "type": "corridor"
  },
  "NODE_2F_SPINE_04": {
    "id": "NODE_2F_SPINE_04",
    "x": 338,
    "y": 279,
    "label": "Block 2 Corridor Spine",
    "type": "corridor"
  },
  "NODE_2F_SPINE_05": {
    "id": "NODE_2F_SPINE_05",
    "x": 395,
    "y": 279,
    "label": "West Rotunda Approach",
    "type": "corridor"
  },
  "NODE_2F_SPINE_06": {
    "id": "NODE_2F_SPINE_06",
    "x": 469,
    "y": 279,
    "label": "Central Library Rotunda",
    "type": "corridor"
  },
  "NODE_2F_SPINE_07": {
    "id": "NODE_2F_SPINE_07",
    "x": 542,
    "y": 279,
    "label": "East Rotunda Approach",
    "type": "corridor"
  },
  "NODE_2F_SPINE_08": {
    "id": "NODE_2F_SPINE_08",
    "x": 612,
    "y": 279,
    "label": "Block 4 Corridor Spine",
    "type": "corridor"
  },
  "NODE_2F_SPINE_09": {
    "id": "NODE_2F_SPINE_09",
    "x": 678,
    "y": 279,
    "label": "Block 4 East Entrance",
    "type": "corridor"
  },
  "NODE_2F_SPINE_10": {
    "id": "NODE_2F_SPINE_10",
    "x": 724,
    "y": 279,
    "label": "Block 5 Corridor Spine",
    "type": "corridor"
  },
  "NODE_2F_SPINE_11": {
    "id": "NODE_2F_SPINE_11",
    "x": 782,
    "y": 279,
    "label": "East Wing Junction (Block 5)",
    "type": "corridor"
  },
  "NODE_2F_NW_CORNER": {
    "id": "NODE_2F_NW_CORNER",
    "x": 152,
    "y": 131,
    "label": "NW Corridor Turn",
    "type": "corridor"
  },
  "NODE_2F_NW_MID_W": {
    "id": "NODE_2F_NW_MID_W",
    "x": 92,
    "y": 131,
    "label": "NW Corridor Mid-West",
    "type": "corridor"
  },
  "NODE_2F_NW_END_W": {
    "id": "NODE_2F_NW_END_W",
    "x": 32,
    "y": 131,
    "label": "NW Wing End",
    "type": "corridor"
  },
  "NODE_2F_NW_MID_E": {
    "id": "NODE_2F_NW_MID_E",
    "x": 212,
    "y": 131,
    "label": "NW Corridor Mid-East",
    "type": "corridor"
  },
  "NODE_2F_NW_END_E": {
    "id": "NODE_2F_NW_END_E",
    "x": 270,
    "y": 131,
    "label": "NW Wing East",
    "type": "corridor"
  },
  "NODE_2F_W_VERT_01": {
    "id": "NODE_2F_W_VERT_01",
    "x": 152,
    "y": 180,
    "label": "West Wing Upper Spine",
    "type": "corridor"
  },
  "NODE_2F_W_VERT_02": {
    "id": "NODE_2F_W_VERT_02",
    "x": 152,
    "y": 230,
    "label": "West Wing Mid Spine",
    "type": "corridor"
  },
  "NODE_2F_W_VERT_03": {
    "id": "NODE_2F_W_VERT_03",
    "x": 152,
    "y": 326,
    "label": "West Wing Lower Spine",
    "type": "corridor"
  },
  "NODE_2F_W_VERT_04": {
    "id": "NODE_2F_W_VERT_04",
    "x": 152,
    "y": 372,
    "label": "West Wing Drawing Hall Lobby",
    "type": "corridor"
  },
  "NODE_2F_B2_NW": {
    "id": "NODE_2F_B2_NW",
    "x": 296,
    "y": 252,
    "label": "Block 2 NW Courtyard",
    "type": "corridor"
  },
  "NODE_2F_B2_NE": {
    "id": "NODE_2F_B2_NE",
    "x": 378,
    "y": 252,
    "label": "Block 2 NE Courtyard",
    "type": "corridor"
  },
  "NODE_2F_B2_SW": {
    "id": "NODE_2F_B2_SW",
    "x": 296,
    "y": 326,
    "label": "Block 2 SW Courtyard",
    "type": "corridor"
  },
  "NODE_2F_B2_SE": {
    "id": "NODE_2F_B2_SE",
    "x": 378,
    "y": 326,
    "label": "Block 2 SE Courtyard",
    "type": "corridor"
  },
  "NODE_2F_B4_NW": {
    "id": "NODE_2F_B4_NW",
    "x": 570,
    "y": 252,
    "label": "Block 4 NW Courtyard",
    "type": "corridor"
  },
  "NODE_2F_B4_NE": {
    "id": "NODE_2F_B4_NE",
    "x": 640,
    "y": 252,
    "label": "Block 4 NE Courtyard",
    "type": "corridor"
  },
  "NODE_2F_B4_SW": {
    "id": "NODE_2F_B4_SW",
    "x": 570,
    "y": 326,
    "label": "Block 4 SW Courtyard",
    "type": "corridor"
  },
  "NODE_2F_B4_SE": {
    "id": "NODE_2F_B4_SE",
    "x": 640,
    "y": 326,
    "label": "Block 4 SE Courtyard",
    "type": "corridor"
  },
  "NODE_2F_EAST_N1": {
    "id": "NODE_2F_EAST_N1",
    "x": 782,
    "y": 222,
    "label": "East Wing Seminar Lobby",
    "type": "corridor"
  },
  "NODE_2F_EAST_N2": {
    "id": "NODE_2F_EAST_N2",
    "x": 782,
    "y": 252,
    "label": "East Wing Upper Spine",
    "type": "corridor"
  },
  "NODE_2F_EAST_S1": {
    "id": "NODE_2F_EAST_S1",
    "x": 782,
    "y": 312,
    "label": "East Wing Mid Spine",
    "type": "corridor"
  },
  "NODE_2F_EAST_S2": {
    "id": "NODE_2F_EAST_S2",
    "x": 782,
    "y": 348,
    "label": "East Wing Lower Spine",
    "type": "corridor"
  },
  "NODE_2F_EAST_S3": {
    "id": "NODE_2F_EAST_S3",
    "x": 782,
    "y": 384,
    "label": "East Wing End",
    "type": "corridor"
  },
  "NODE_2F_STAIR_B3_W": {
    "id": "NODE_2F_STAIR_B3_W",
    "x": 416,
    "y": 275,
    "label": "West Rotunda Staircase",
    "type": "staircase"
  },
  "NODE_2F_STAIR_B3_E": {
    "id": "NODE_2F_STAIR_B3_E",
    "x": 522,
    "y": 275,
    "label": "East Rotunda Staircase",
    "type": "staircase"
  },
  "NODE_2F_STAIR_B1_NW": {
    "id": "NODE_2F_STAIR_B1_NW",
    "x": 16,
    "y": 120,
    "label": "NW Wing Staircase",
    "type": "staircase"
  },
  "NODE_2F_STAIR_B5": {
    "id": "NODE_2F_STAIR_B5",
    "x": 768,
    "y": 312,
    "label": "Block 5 Staircase",
    "type": "staircase"
  },
  "DOOR_JIT-2F-ROOM-301": {
    "id": "DOOR_JIT-2F-ROOM-301",
    "x": 469,
    "y": 279,
    "label": "Door to Central Library (8.0 M. Wide)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-301"
  },
  "DOOR_JIT-2F-ROOM-301A": {
    "id": "DOOR_JIT-2F-ROOM-301A",
    "x": 424,
    "y": 279,
    "label": "Door to Librarian Room",
    "type": "door",
    "roomId": "JIT-2F-ROOM-301A"
  },
  "DOOR_JIT-2F-ROOM-302": {
    "id": "DOOR_JIT-2F-ROOM-302",
    "x": 420,
    "y": 279,
    "label": "Door to Male Toilet (West Rotunda)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-302"
  },
  "DOOR_JIT-2F-ROOM-353": {
    "id": "DOOR_JIT-2F-ROOM-353",
    "x": 516,
    "y": 279,
    "label": "Door to Female Toilet (East Rotunda)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-353"
  },
  "DOOR_JIT-2F-ROOM-331": {
    "id": "DOOR_JIT-2F-ROOM-331",
    "x": 372,
    "y": 252,
    "label": "Door to Girls Room",
    "type": "door",
    "roomId": "JIT-2F-ROOM-331"
  },
  "DOOR_JIT-2F-ROOM-331A": {
    "id": "DOOR_JIT-2F-ROOM-331A",
    "x": 412,
    "y": 279,
    "label": "Door to DIP TR-3 (Tutorial Room)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-331A"
  },
  "DOOR_JIT-2F-ROOM-303": {
    "id": "DOOR_JIT-2F-ROOM-303",
    "x": 372,
    "y": 326,
    "label": "Door to Boys' Common Room (102.7 Sqm)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-303"
  },
  "DOOR_JIT-2F-ROOM-304": {
    "id": "DOOR_JIT-2F-ROOM-304",
    "x": 350,
    "y": 326,
    "label": "Door to Faculty Room",
    "type": "door",
    "roomId": "JIT-2F-ROOM-304"
  },
  "DOOR_JIT-2F-ROOM-316": {
    "id": "DOOR_JIT-2F-ROOM-316",
    "x": 16,
    "y": 131,
    "label": "Door to NW Staircase & Service Lobby",
    "type": "door",
    "roomId": "JIT-2F-ROOM-316"
  },
  "DOOR_JIT-2F-ROOM-317": {
    "id": "DOOR_JIT-2F-ROOM-317",
    "x": 22,
    "y": 131,
    "label": "Door to Girl's & Boy's Toilets (NW Wing)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-317"
  },
  "DOOR_JIT-2F-ROOM-318A": {
    "id": "DOOR_JIT-2F-ROOM-318A",
    "x": 42,
    "y": 131,
    "label": "Door to Faculty Room (NW)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-318A"
  },
  "DOOR_JIT-2F-ROOM-318": {
    "id": "DOOR_JIT-2F-ROOM-318",
    "x": 68,
    "y": 131,
    "label": "Door to UG CLASS-21",
    "type": "door",
    "roomId": "JIT-2F-ROOM-318"
  },
  "DOOR_JIT-2F-ROOM-319A": {
    "id": "DOOR_JIT-2F-ROOM-319A",
    "x": 84,
    "y": 131,
    "label": "Door to PG TR-4 (Tutorial Room)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-319A"
  },
  "DOOR_JIT-2F-ROOM-319": {
    "id": "DOOR_JIT-2F-ROOM-319",
    "x": 108,
    "y": 131,
    "label": "Door to PG LAB-4",
    "type": "door",
    "roomId": "JIT-2F-ROOM-319"
  },
  "DOOR_JIT-2F-ROOM-320": {
    "id": "DOOR_JIT-2F-ROOM-320",
    "x": 144,
    "y": 131,
    "label": "Door to UG CLASS-22",
    "type": "door",
    "roomId": "JIT-2F-ROOM-320"
  },
  "DOOR_JIT-2F-ROOM-321": {
    "id": "DOOR_JIT-2F-ROOM-321",
    "x": 186,
    "y": 131,
    "label": "Door to UG LAB-34",
    "type": "door",
    "roomId": "JIT-2F-ROOM-321"
  },
  "DOOR_JIT-2F-ROOM-322": {
    "id": "DOOR_JIT-2F-ROOM-322",
    "x": 236,
    "y": 131,
    "label": "Door to UG CLASS-23",
    "type": "door",
    "roomId": "JIT-2F-ROOM-322"
  },
  "DOOR_JIT-2F-ROOM-323": {
    "id": "DOOR_JIT-2F-ROOM-323",
    "x": 242,
    "y": 279,
    "label": "Door to UG CLASS-24",
    "type": "door",
    "roomId": "JIT-2F-ROOM-323"
  },
  "DOOR_JIT-2F-ROOM-324": {
    "id": "DOOR_JIT-2F-ROOM-324",
    "x": 190,
    "y": 279,
    "label": "Door to UG CLASS-25",
    "type": "door",
    "roomId": "JIT-2F-ROOM-324"
  },
  "DOOR_JIT-2F-ROOM-315": {
    "id": "DOOR_JIT-2F-ROOM-315",
    "x": 152,
    "y": 166,
    "label": "Door to Staff Room (NW)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-315"
  },
  "DOOR_JIT-2F-ROOM-314": {
    "id": "DOOR_JIT-2F-ROOM-314",
    "x": 152,
    "y": 215,
    "label": "Door to UG CLASS-20",
    "type": "door",
    "roomId": "JIT-2F-ROOM-314"
  },
  "DOOR_JIT-2F-ROOM-313": {
    "id": "DOOR_JIT-2F-ROOM-313",
    "x": 152,
    "y": 236,
    "label": "Door to UG TR-9 (Tutorial Room)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-313"
  },
  "DOOR_JIT-2F-ROOM-312": {
    "id": "DOOR_JIT-2F-ROOM-312",
    "x": 152,
    "y": 278,
    "label": "Door to UG LAB-33",
    "type": "door",
    "roomId": "JIT-2F-ROOM-312"
  },
  "DOOR_JIT-2F-ROOM-311A": {
    "id": "DOOR_JIT-2F-ROOM-311A",
    "x": 152,
    "y": 302,
    "label": "Door to Faculty Seating (West)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-311A"
  },
  "DOOR_JIT-2F-ROOM-311": {
    "id": "DOOR_JIT-2F-ROOM-311",
    "x": 152,
    "y": 328,
    "label": "Door to UG LAB-32",
    "type": "door",
    "roomId": "JIT-2F-ROOM-311"
  },
  "DOOR_JIT-2F-ROOM-310": {
    "id": "DOOR_JIT-2F-ROOM-310",
    "x": 152,
    "y": 372,
    "label": "Door to DIPLOMA D.H. (Drawing Hall)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-310"
  },
  "DOOR_JIT-2F-ROOM-325": {
    "id": "DOOR_JIT-2F-ROOM-325",
    "x": 192,
    "y": 279,
    "label": "Door to DIP LAB-3 (North Spine)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-325"
  },
  "DOOR_JIT-2F-ROOM-326": {
    "id": "DOOR_JIT-2F-ROOM-326",
    "x": 240,
    "y": 279,
    "label": "Door to UG LAB-35 (North Spine)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-326"
  },
  "DOOR_JIT-2F-ROOM-309": {
    "id": "DOOR_JIT-2F-ROOM-309",
    "x": 202,
    "y": 279,
    "label": "Door to DIP LAB-4 (South Spine)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-309"
  },
  "DOOR_JIT-2F-ROOM-308": {
    "id": "DOOR_JIT-2F-ROOM-308",
    "x": 240,
    "y": 279,
    "label": "Door to DIP LAB-3B (South Spine)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-308"
  },
  "DOOR_JIT-2F-ROOM-327": {
    "id": "DOOR_JIT-2F-ROOM-327",
    "x": 282,
    "y": 279,
    "label": "Door to Faculty Seating (B2-W)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-327"
  },
  "DOOR_JIT-2F-ROOM-328": {
    "id": "DOOR_JIT-2F-ROOM-328",
    "x": 274,
    "y": 252,
    "label": "Door to UG LAB-36",
    "type": "door",
    "roomId": "JIT-2F-ROOM-328"
  },
  "DOOR_JIT-2F-ROOM-329": {
    "id": "DOOR_JIT-2F-ROOM-329",
    "x": 308,
    "y": 252,
    "label": "Door to PG TR-5 (Tutorial Room)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-329"
  },
  "DOOR_JIT-2F-ROOM-330": {
    "id": "DOOR_JIT-2F-ROOM-330",
    "x": 352,
    "y": 252,
    "label": "Door to DIP CLASS-2",
    "type": "door",
    "roomId": "JIT-2F-ROOM-330"
  },
  "DOOR_JIT-2F-ROOM-307": {
    "id": "DOOR_JIT-2F-ROOM-307",
    "x": 276,
    "y": 326,
    "label": "Door to Faculty Seating (B2-S)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-307"
  },
  "DOOR_JIT-2F-ROOM-306": {
    "id": "DOOR_JIT-2F-ROOM-306",
    "x": 274,
    "y": 326,
    "label": "Door to PG LAB-3",
    "type": "door",
    "roomId": "JIT-2F-ROOM-306"
  },
  "DOOR_JIT-2F-ROOM-305A": {
    "id": "DOOR_JIT-2F-ROOM-305A",
    "x": 296,
    "y": 326,
    "label": "Door to HOD Room & Dept Office",
    "type": "door",
    "roomId": "JIT-2F-ROOM-305A"
  },
  "DOOR_JIT-2F-ROOM-305B": {
    "id": "DOOR_JIT-2F-ROOM-305B",
    "x": 322,
    "y": 326,
    "label": "Door to Faculty Room (B2-SE)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-305B"
  },
  "DOOR_JIT-2F-ROOM-332": {
    "id": "DOOR_JIT-2F-ROOM-332",
    "x": 554,
    "y": 279,
    "label": "Door to DIPLOMA CR-3",
    "type": "door",
    "roomId": "JIT-2F-ROOM-332"
  },
  "DOOR_JIT-2F-ROOM-333": {
    "id": "DOOR_JIT-2F-ROOM-333",
    "x": 588,
    "y": 279,
    "label": "Door to DIPLOMA CR-4",
    "type": "door",
    "roomId": "JIT-2F-ROOM-333"
  },
  "DOOR_JIT-2F-ROOM-334": {
    "id": "DOOR_JIT-2F-ROOM-334",
    "x": 594,
    "y": 252,
    "label": "Door to DIP CR-5",
    "type": "door",
    "roomId": "JIT-2F-ROOM-334"
  },
  "DOOR_JIT-2F-ROOM-335": {
    "id": "DOOR_JIT-2F-ROOM-335",
    "x": 628,
    "y": 252,
    "label": "Door to UG LAB-27",
    "type": "door",
    "roomId": "JIT-2F-ROOM-335"
  },
  "DOOR_JIT-2F-ROOM-336": {
    "id": "DOOR_JIT-2F-ROOM-336",
    "x": 660,
    "y": 252,
    "label": "Door to DIP CR-6",
    "type": "door",
    "roomId": "JIT-2F-ROOM-336"
  },
  "DOOR_JIT-2F-ROOM-337": {
    "id": "DOOR_JIT-2F-ROOM-337",
    "x": 666,
    "y": 252,
    "label": "Door to Girls Common Room (East)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-337"
  },
  "DOOR_JIT-2F-ROOM-338": {
    "id": "DOOR_JIT-2F-ROOM-338",
    "x": 658,
    "y": 279,
    "label": "Door to Student Toilets (East Courtyard)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-338"
  },
  "DOOR_JIT-2F-ROOM-348": {
    "id": "DOOR_JIT-2F-ROOM-348",
    "x": 664,
    "y": 326,
    "label": "Door to DIPLOMA LAB-11",
    "type": "door",
    "roomId": "JIT-2F-ROOM-348"
  },
  "DOOR_JIT-2F-ROOM-349": {
    "id": "DOOR_JIT-2F-ROOM-349",
    "x": 626,
    "y": 326,
    "label": "Door to Staff Room (East Courtyard)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-349"
  },
  "DOOR_JIT-2F-ROOM-350": {
    "id": "DOOR_JIT-2F-ROOM-350",
    "x": 588,
    "y": 326,
    "label": "Door to HOD Cabin (East Courtyard)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-350"
  },
  "DOOR_JIT-2F-ROOM-351": {
    "id": "DOOR_JIT-2F-ROOM-351",
    "x": 588,
    "y": 326,
    "label": "Door to DIPLOMA LAB-12",
    "type": "door",
    "roomId": "JIT-2F-ROOM-351"
  },
  "DOOR_JIT-2F-ROOM-352": {
    "id": "DOOR_JIT-2F-ROOM-352",
    "x": 552,
    "y": 326,
    "label": "Door to DIPLOMA LAB-13",
    "type": "door",
    "roomId": "JIT-2F-ROOM-352"
  },
  "DOOR_JIT-2F-ROOM-339": {
    "id": "DOOR_JIT-2F-ROOM-339",
    "x": 698,
    "y": 279,
    "label": "Door to DIPLOMA CR-7",
    "type": "door",
    "roomId": "JIT-2F-ROOM-339"
  },
  "DOOR_JIT-2F-ROOM-340": {
    "id": "DOOR_JIT-2F-ROOM-340",
    "x": 748,
    "y": 279,
    "label": "Door to DIPLOMA LAB-4",
    "type": "door",
    "roomId": "JIT-2F-ROOM-340"
  },
  "DOOR_JIT-2F-ROOM-346": {
    "id": "DOOR_JIT-2F-ROOM-346",
    "x": 698,
    "y": 279,
    "label": "Door to DIPLOMA CR-9",
    "type": "door",
    "roomId": "JIT-2F-ROOM-346"
  },
  "DOOR_JIT-2F-ROOM-345": {
    "id": "DOOR_JIT-2F-ROOM-345",
    "x": 740,
    "y": 279,
    "label": "Door to DIPLOMA CR-8",
    "type": "door",
    "roomId": "JIT-2F-ROOM-345"
  },
  "DOOR_JIT-2F-ROOM-341": {
    "id": "DOOR_JIT-2F-ROOM-341",
    "x": 782,
    "y": 222,
    "label": "Door to DIP SEMINAR (Seminar Hall)",
    "type": "door",
    "roomId": "JIT-2F-ROOM-341"
  },
  "DOOR_JIT-2F-ROOM-342": {
    "id": "DOOR_JIT-2F-ROOM-342",
    "x": 782,
    "y": 252,
    "label": "Door to DIPLOMA LAB-5",
    "type": "door",
    "roomId": "JIT-2F-ROOM-342"
  },
  "DOOR_JIT-2F-ROOM-342A": {
    "id": "DOOR_JIT-2F-ROOM-342A",
    "x": 782,
    "y": 268,
    "label": "Door to First Aid Medical Room",
    "type": "door",
    "roomId": "JIT-2F-ROOM-342A"
  },
  "DOOR_JIT-2F-ROOM-342B": {
    "id": "DOOR_JIT-2F-ROOM-342B",
    "x": 782,
    "y": 286,
    "label": "Door to General Store",
    "type": "door",
    "roomId": "JIT-2F-ROOM-342B"
  },
  "DOOR_JIT-2F-ROOM-343A": {
    "id": "DOOR_JIT-2F-ROOM-343A",
    "x": 782,
    "y": 312,
    "label": "Door to DIPLOMA LAB-6",
    "type": "door",
    "roomId": "JIT-2F-ROOM-343A"
  },
  "DOOR_JIT-2F-ROOM-343B": {
    "id": "DOOR_JIT-2F-ROOM-343B",
    "x": 782,
    "y": 336,
    "label": "Door to DIPLOMA LAB-7",
    "type": "door",
    "roomId": "JIT-2F-ROOM-343B"
  },
  "DOOR_JIT-2F-ROOM-344A": {
    "id": "DOOR_JIT-2F-ROOM-344A",
    "x": 782,
    "y": 360,
    "label": "Door to DIPLOMA LAB-8",
    "type": "door",
    "roomId": "JIT-2F-ROOM-344A"
  },
  "DOOR_JIT-2F-ROOM-344B": {
    "id": "DOOR_JIT-2F-ROOM-344B",
    "x": 782,
    "y": 384,
    "label": "Door to DIPLOMA LAB-9 / LAB-10",
    "type": "door",
    "roomId": "JIT-2F-ROOM-344B"
  }
};

export const JIT_2F_CORRIDORS = [
  {
    "id": "corr-2f-spine-main",
    "d": "M 152 279 L 782 279",
    "width": 8.0,
    "name": "Main Corridor Spine (3.0M)"
  },
  {
    "id": "corr-2f-w-vert",
    "d": "M 152 131 L 152 380",
    "width": 8.0,
    "name": "West Wing Corridor Spine"
  },
  {
    "id": "corr-2f-nw-wing",
    "d": "M 16 131 L 270 131",
    "width": 8.0,
    "name": "North-West Wing Corridor"
  },
  {
    "id": "corr-2f-east-vert",
    "d": "M 782 205 L 782 390",
    "width": 8.0,
    "name": "East Wing Corridor Spine"
  },
  {
    "id": "corr-2f-b2-loop",
    "d": "M 268 279 L 296 252 L 378 252 L 395 279 L 378 326 L 296 326 Z",
    "width": 6.5,
    "name": "Block 2 Courtyard Corridor"
  },
  {
    "id": "corr-2f-b4-loop",
    "d": "M 542 279 L 570 252 L 640 252 L 678 279 L 640 326 L 570 326 Z",
    "width": 6.5,
    "name": "Block 4 Courtyard Corridor"
  }
];
