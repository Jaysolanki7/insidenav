# InsideNav — Map, Corridors, Nodes & Routing Q&A

---

### Q1. Map SVG kahan stored hai aur uski lines kaise customize hoti hain?
- Architectural floor plan SVG **`frontend/public/map/jit-ground-floor-plan-v6.svg`** me stored hai.
- Isko **`frontend/src/components/maps/JITGroundFloorMap.jsx`** me `PLAN_IMAGE` ke through `<image>` layer ke roop me render kiya jata hai.
- Wall lines ka color `#64748B` (slate) aur `stroke-width="0.75"` rakha gaya hai taaki map clean aur readable dikhe.
- Corridor highlight aur active navigation route `<svg>` ke andar `<path>` aur `<polyline>` se dynamically draw hote hain.

---

### Q2. Map par Dijkstra algorithm kahan aur kaise use ho raha hai?
- Backend me **`backend/app/services/routing_engine.py`** (`IndoorGraphRouter.find_shortest_path`) Dijkstra algorithm (`heapq` priority queue) run karta hai.
- **Step 1:** `navigationnodes` aur `navigationedges` MongoDB Atlas se load hote hain.
- **Step 2:** `from_node` (starting point) aur `to_node` (destination room/node) ko graph node IDs me resolve kiya jata hai.
- **Step 3:** Dijkstra minimum `distance_meters` ke basis par shortest corridor path calculate karta hai (agar `accessible_only=true` ho to sirf wheelchair-accessible edges/nodes allow hote hain).
- **Step 4:** Response me `path` / `path_nodes` (x, y coordinates list), `distance_meters`, `estimated_seconds`, aur turn-by-turn `instructions` return hote hain.

---

### Q3. Route galat / loop ya room ke andar se kyun jata hai, aur ise kaise sahi rakhein?
Route tabhi galat hota hai jab:
1. Intersecting corridors (X ya T crossings) par **junction node** split na hua ho.
2. Kisi room ka `door_node` (`navigationnodes`) nearest corridor ke galat segment se juda ho.

**Solution:**
- `floors` collection me `corridors` array update karne ke baad, corridor segments ko **segment-segment intersection** par split karke `navigationnodes` aur `navigationedges` ko sync karna zaroori hai.
- Har preserved door/entrance node ko uske nearest corridor segment par perpendicular projection se connect kiya jata hai.

---

### Q4. Kisi room (jaise Audi. Hall) ka gate / door position kaise update karein?
1. **MongoDB Atlas (`insidenav` database):**
   - `rooms` collection me us room ka `node_id` dekhein.
   - `navigationnodes` collection me us `_id` wale node ke **`x`** aur **`y`** coordinates ko naye gate ki exact position par update karein.
   - `navigationedges` me us door node se connected corridor edge ko update/re-sync karein.
2. **Admin Panel UI:**
   - Admin page par login karke **Navigation Nodes** tab se node ke `x` / `y` edit kar sakte hain (`PUT /api/v1/admin/nodes/{node_id}`).

---

### Q5. Mobile par map slow slide hone aur text bada dikhne ko kaise fix kiya gaya?
- **Smooth Touch Panning:** `JITGroundFloorMap.jsx` me `<svg>` par `touch-none` (`style={{ touchAction: 'none' }}`) lagaya gaya hai, jisse mobile browser page scroll/overscroll intercept nahi karta aur 1:1 smooth panning milti hai.
- **Responsive Mobile Text:** `size.w < 640` par `labelFontSize()` automatically chhote font sizes (`5.8px – 9.5px` room labels aur `3.6px – 6px` block badges) use karta hai.

---

### Q6. Map data MongoDB Atlas me kis structure me saved hai?
- **`buildings`:** Building metadata (`jit-college-main`).
- **`floors`:** Floor metadata, `status` (`live` / `upcoming`), `corridors` (`[{ id, points: [[x,y], ...], width }]`), `units_per_meter` (`3.3`).
- **`rooms`:** Room details (`room_number`, `name`, `category`, `x`, `y`, `node_id`, `door_node`).
- **`navigationnodes`:** Graph vertices (`_id`, `floor_id`, `node_code`, `x`, `y`, `node_type`, `is_accessible`).
- **`navigationedges`:** Graph edges (`from_node_id`, `to_node_id`, `distance_meters`, `wheelchair_accessible`).
