from typing import Any, Dict

STROKE_BY_CATEGORY = {
    "entrance": "#818cf8",
    "lab": "#38bdf8",
    "office": "#c084fc",
    "facility": "#34d399",
    "emergency": "#f87171",
    "security": "#fbbf24",
}

COMPACT_ROOMS = {"135", "136", "137", "138", "106", "107", "108", "164", "165", "165A"}


def compute_room_layout(room_number: str, x: float, y: float, category: str) -> Dict[str, Any]:
    w, h = 65, 50
    r_num = str(room_number or "").upper()

    if "AUDI" in r_num or "145" in r_num or "MAIN OFFICE" in r_num or "141" in r_num:
        w, h = 140, 60
    elif "SEMINAR" in r_num or "128" in r_num or "129" in r_num:
        w, h = 90, 55
    elif "ENTRANCE" in r_num or "101" in r_num or "GATE" in r_num:
        w, h = 130, 45
    elif "LAB" in r_num or r_num in {"111", "134"}:
        w, h = 70, 65
    elif "COMMON" in r_num or "121" in r_num:
        w, h = 85, 45
    elif "ATRIUM" in r_num:
        w, h = 100, 80
    elif r_num in COMPACT_ROOMS:
        w, h = 40, 45

    stroke = STROKE_BY_CATEGORY.get(str(category or "").lower(), "#6366f1")
    return {
        "x": int(x - w / 2),
        "y": int(y - h / 2),
        "width": w,
        "height": h,
        "fill": "#0f172a",
        "stroke": stroke,
    }
