-- =========================================================
-- InsideNav: Database Schema & Seed Data (Supabase / PostgreSQL)
-- Building: ABC College Main Building
-- =========================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. BUILDINGS TABLE
CREATE TABLE IF NOT EXISTS buildings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT,
    total_floors INT DEFAULT 1,
    default_floor INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. FLOORS TABLE
CREATE TABLE IF NOT EXISTS floors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    floor_number INT NOT NULL,
    floor_name VARCHAR(50) NOT NULL,
    map_svg_url TEXT,
    width INT DEFAULT 1000,
    height INT DEFAULT 1000,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(building_id, floor_number)
);

-- 3. NAVIGATION NODES TABLE
CREATE TABLE IF NOT EXISTS navigation_nodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    floor_id UUID NOT NULL REFERENCES floors(id) ON DELETE CASCADE,
    node_code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    x FLOAT NOT NULL,
    y FLOAT NOT NULL,
    node_type VARCHAR(50) NOT NULL, -- 'entrance', 'room', 'waypoint', 'stairs', 'elevator', 'emergency', 'first_aid', 'security'
    is_accessible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ROOMS & FACILITIES TABLE
CREATE TABLE IF NOT EXISTS rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    floor_id UUID NOT NULL REFERENCES floors(id) ON DELETE CASCADE,
    node_id UUID REFERENCES navigation_nodes(id) ON DELETE SET NULL,
    room_number VARCHAR(30) NOT NULL,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'office', 'lab', 'classroom', 'facility', 'emergency', 'first_aid', 'security', 'entrance'
    department VARCHAR(100),
    description TEXT,
    x FLOAT NOT NULL,
    y FLOAT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. NAVIGATION EDGES TABLE (Paths)
CREATE TABLE IF NOT EXISTS navigation_edges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    floor_id UUID NOT NULL REFERENCES floors(id) ON DELETE CASCADE,
    from_node_id UUID NOT NULL REFERENCES navigation_nodes(id) ON DELETE CASCADE,
    to_node_id UUID NOT NULL REFERENCES navigation_nodes(id) ON DELETE CASCADE,
    distance_meters FLOAT NOT NULL,
    wheelchair_accessible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. FLOOR CONNECTIONS TABLE (Stairs & Elevators between floors)
CREATE TABLE IF NOT EXISTS floor_connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    from_node_id UUID NOT NULL REFERENCES navigation_nodes(id) ON DELETE CASCADE,
    to_node_id UUID NOT NULL REFERENCES navigation_nodes(id) ON DELETE CASCADE,
    connection_type VARCHAR(30) NOT NULL, -- 'stairs', 'elevator'
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_floors_building ON floors(building_id);
CREATE INDEX IF NOT EXISTS idx_nodes_floor ON navigation_nodes(floor_id);
CREATE INDEX IF NOT EXISTS idx_rooms_building ON rooms(building_id);
CREATE INDEX IF NOT EXISTS idx_rooms_floor ON rooms(floor_id);
CREATE INDEX IF NOT EXISTS idx_rooms_category ON rooms(category);
CREATE INDEX IF NOT EXISTS idx_rooms_department ON rooms(department);
CREATE INDEX IF NOT EXISTS idx_rooms_search ON rooms USING gin(to_tsvector('english', name || ' ' || room_number || ' ' || COALESCE(department, '')));
CREATE INDEX IF NOT EXISTS idx_edges_floor ON navigation_edges(floor_id);

-- =========================================================
-- SAMPLE SEED DATA: ABC College Main Building
-- =========================================================

-- Clear existing sample data for clean re-run
TRUNCATE buildings CASCADE;

-- Insert Building
-- Insert Building: J.I.T. (COLLEGE BUILDING)
INSERT INTO buildings (id, name, code, description, total_floors, default_floor)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'J.I.T. (COLLEGE BUILDING)',
    'jit-college-main',
    'J.N.C.I.T. Khargone - Ground Floor Academic & Administrative Blueprint (Drawing No. JIT/P/2)',
    1,
    0
);

-- Insert Ground Floor (DRG. JIT/P/2, viewBox: 0 0 1800 1000)
INSERT INTO floors (id, building_id, floor_number, floor_name, width, height) VALUES
('22222222-2222-2222-2222-222222222200', '11111111-1111-1111-1111-111111111111', 0, 'Ground Floor', 1800, 1000);

-- Insert Navigation Nodes (Ground Floor Walkable Corridors)
INSERT INTO navigation_nodes (id, floor_id, node_code, name, x, y, node_type) VALUES
('node-main-entrance', '22222222-2222-2222-2222-222222222200', 'NODE_MAIN_ENTRANCE', 'Main Entrance Gate & Porch', 900, 920, 'entrance'),
('node-porch', '22222222-2222-2222-2222-222222222200', 'NODE_PORCH', 'Entrance Porch', 900, 865, 'junction'),
('node-ent-foyer', '22222222-2222-2222-2222-222222222200', 'NODE_ENT_FOYER', 'Entrance Foyer Junction', 900, 775, 'junction'),
('node-reception', '22222222-2222-2222-2222-222222222200', 'NODE_RECEPTION', 'Reception Counter', 860, 775, 'facility'),
('node-principal', '22222222-2222-2222-2222-222222222200', 'NODE_PRINCIPAL', 'Principal Cabin Door', 815, 715, 'office'),
('node-sbi-bank', '22222222-2222-2222-2222-222222222200', 'NODE_SBI_BANK', 'S.B.I. Bank Door', 985, 715, 'facility'),
('node-atrium', '22222222-2222-2222-2222-222222222200', 'NODE_ATRIUM', 'Central Enatrium Atrium', 900, 560, 'junction'),
('node-main-office', '22222222-2222-2222-2222-222222222200', 'NODE_MAIN_OFFICE', 'Main Office Entrance', 900, 460, 'office'),
('node-ug-lab-2', '22222222-2222-2222-2222-222222222200', 'NODE_UG_LAB_2', 'UG LAB-2 Door', 180, 745, 'lab');

-- Insert Rooms (Ground Floor)
INSERT INTO rooms (id, building_id, floor_id, node_id, room_number, name, category, department, description, x, y) VALUES
('r-101', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222200', 'node-main-entrance', 'PORCH', 'Main Entrance Porch', 'entrance', 'Administration', 'Main Entrance Porch (5.90M Wide)', 900, 890),
('r-102', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222200', 'node-principal', '102', 'Principal Cabin', 'cabin', 'Principal', 'Principal Cabin (6.43 x 5.1)', 815, 675),
('r-167', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222200', 'node-sbi-bank', '101', 'S.B.I. Bank', 'bank', 'Administration', 'S.B.I. Bank Branch (6.43 x 5.1)', 985, 675),
('r-141', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222200', 'node-main-office', '141', 'Main Office', 'office', 'Administration', 'Main Central Administrative Office (209 Sqm)', 900, 410),
('r-115', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222200', 'node-ug-lab-2', '115', 'UG LAB-2', 'lab', 'Engineering', 'Undergraduate Laboratory 2 (10.0 x 8.0)', 125, 745);
