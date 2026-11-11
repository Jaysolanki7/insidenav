"""
=============================================================================
InsideNav — JIT College Ground Floor 3D Architectural Model Generator
Script: build_jit_ground_floor.py
Blender Version: 5.2.2 LTS
Author: InsideNav 3D Technical Artist & Automation Pipeline
=============================================================================
This script programmatically generates the complete, architecturally accurate
3D building model of JIT College Main Building (Ground Floor), derived from
Drawing JIT/P/2 (Lawkesh Tiwari Architects).

Outputs:
  - JIT_Ground_Floor.blend
  - JIT_Ground_Floor.glb
  - Renders: top_view.png, isometric_view.png, atrium_perspective.png
  - Coordinate & Scale Manifest
=============================================================================
"""

import bpy
import bmesh
import math
import json
import os
from mathutils import Vector, Euler, Matrix

# ---------------------------------------------------------------------------
# 1. SETUP & UTILITIES
# ---------------------------------------------------------------------------

def clear_scene():
    """Removes all default objects, meshes, materials, lights, and cameras."""
    # Deselect all
    if bpy.context.object:
        bpy.ops.object.select_all(action='SELECT')
        bpy.ops.object.delete(use_global=False)
    
    for collection in list(bpy.data.collections):
        bpy.data.collections.remove(collection)
        
    for mesh in list(bpy.data.meshes):
        bpy.data.meshes.remove(mesh)
        
    for mat in list(bpy.data.materials):
        bpy.data.materials.remove(mat)
        
    for light in list(bpy.data.lights):
        bpy.data.lights.remove(light)
        
    for cam in list(bpy.data.cameras):
        bpy.data.cameras.remove(cam)


def get_or_create_collection(name, parent_col=None):
    """Creates a named collection or retrieves it."""
    if name in bpy.data.collections:
        col = bpy.data.collections[name]
    else:
        col = bpy.data.collections.new(name)
        if parent_col:
            parent_col.children.link(col)
        else:
            bpy.context.scene.collection.children.link(col)
    return col


def create_pbr_material(name, base_color, roughness=0.5, metallic=0.0, transmission=0.0, ior=1.45, alpha=1.0):
    """Creates a modern Principled BSDF PBR material."""
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    nodes.clear()
    
    node_out = nodes.new(type='ShaderNodeOutputMaterial')
    node_bsdf = nodes.new(type='ShaderNodeBsdfPrincipled')
    
    node_bsdf.inputs['Base Color'].default_value = base_color
    node_bsdf.inputs['Roughness'].default_value = roughness
    node_bsdf.inputs['Metallic'].default_value = metallic
    
    # Transmission for glass
    if transmission > 0:
        if 'Transmission Weight' in node_bsdf.inputs:
            node_bsdf.inputs['Transmission Weight'].default_value = transmission
        elif 'Transmission' in node_bsdf.inputs:
            node_bsdf.inputs['Transmission'].default_value = transmission
        if 'IOR' in node_bsdf.inputs:
            node_bsdf.inputs['IOR'].default_value = ior
            
    if alpha < 1.0:
        if 'Alpha' in node_bsdf.inputs:
            node_bsdf.inputs['Alpha'].default_value = alpha
        mat.blend_method = 'BLEND'
        
    mat.node_tree.links.new(node_bsdf.outputs['BSDF'], node_out.inputs['Surface'])
    return mat


# ---------------------------------------------------------------------------
# 2. MAIN GENERATION ROUTINE
# ---------------------------------------------------------------------------

def build_model(json_path, output_dir):
    print(f"Loading geometry dataset from: {json_path}")
    with open(json_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    # 1. Setup Scene
    clear_scene()
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = 1.0
    scene.unit_settings.length_unit = 'METERS'
    
    # Render settings: EEVEE
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = False

    # 2. Collections Architecture
    root_col = get_or_create_collection("JIT_Ground_Floor")
    col_slabs = get_or_create_collection("01_SLABS", root_col)
    col_ext_walls = get_or_create_collection("02_EXTERIOR_WALLS", root_col)
    col_int_walls = get_or_create_collection("03_INTERIOR_WALLS", root_col)
    col_columns = get_or_create_collection("04_COLUMNS", root_col)
    col_stairs = get_or_create_collection("05_STAIRS", root_col)
    col_doors = get_or_create_collection("06_DOORS_ENTRANCES", root_col)
    col_atrium = get_or_create_collection("07_ROOF_ATRIUM", root_col)
    col_nav = get_or_create_collection("08_NAVIGATION_GRAPH", root_col)

    # 3. Create Architectural PBR Materials
    mat_slab = create_pbr_material("Mat_FloorSlab", (0.85, 0.88, 0.92, 1.0), roughness=0.35)
    mat_ext_wall = create_pbr_material("Mat_ExteriorWall", (0.94, 0.95, 0.97, 1.0), roughness=0.65)
    mat_int_wall = create_pbr_material("Mat_InteriorWall", (0.88, 0.91, 0.94, 1.0), roughness=0.60)
    mat_column = create_pbr_material("Mat_Column", (0.22, 0.28, 0.36, 1.0), roughness=0.45)
    mat_stairs = create_pbr_material("Mat_Stairs", (0.55, 0.60, 0.68, 1.0), roughness=0.50)
    mat_glass = create_pbr_material("Mat_Atrium_Glass", (0.22, 0.74, 0.97, 1.0), roughness=0.05, transmission=0.92, ior=1.45)
    mat_door = create_pbr_material("Mat_DoorFrame", (0.15, 0.18, 0.24, 1.0), roughness=0.30, metallic=0.7)
    mat_porch = create_pbr_material("Mat_EntranceCanopy", (0.18, 0.24, 0.32, 1.0), roughness=0.35, metallic=0.5)
    mat_courtyard = create_pbr_material("Mat_CourtyardPaving", (0.72, 0.78, 0.74, 1.0), roughness=0.75)
    mat_nav_pin = create_pbr_material("Mat_NavAnchor", (0.22, 0.83, 0.75, 1.0), roughness=0.2, metallic=0.1)

    wall_h = data['dimensions']['wall_height_m']
    slab_th = data['dimensions']['slab_thickness_m']
    ext_thick = data['dimensions']['exterior_wall_thick_m']
    int_thick = data['dimensions']['interior_wall_thick_m']
    door_h = data['dimensions']['door_height_m']

    # -----------------------------------------------------------------------
    # A. FLOOR SLAB & PLINTH (01_SLABS)
    # -----------------------------------------------------------------------
    print("Building Floor Slabs and Foundations...")
    # Main spine and blocks foundation slab
    # Building spans from X ≈ -137m to +115m, Y ≈ -30m to +60m
    slab_bm = bmesh.new()
    
    # We create clean block-by-block slabs so they match the actual building wings
    # Block 1 slab: West wing (Labs, Classrooms)
    # Block 2 slab: Civil Engineering & courtyard
    # Block 3 slab: Central admin & Enatrium
    # Block 4 slab: Audi & placement wing
    # Block 5 slab: East vertical classrooms
    # NW Wing slab: PG Lab & Seminar halls
    
    block_slabs = [
        {"name": "Slab_NW_Wing", "x_min": -137.0, "x_max": -64.0, "y_min": 35.0, "y_max": 59.7},
        {"name": "Slab_NW_Link", "x_min": -92.0, "x_max": -64.0, "y_min": 18.0, "y_max": 35.0},
        {"name": "Slab_Block_1", "x_min": -101.5, "x_max": -24.2, "y_min": -30.0, "y_max": 18.0},
        {"name": "Slab_Block_2", "x_min": -24.2, "x_max": 9.0, "y_min": -20.0, "y_max": 20.0},
        {"name": "Slab_Block_3", "x_min": 9.0, "x_max": 30.0, "y_min": -22.0, "y_max": 22.0},
        {"name": "Slab_Block_4", "x_min": 30.0, "x_max": 80.0, "y_min": -22.0, "y_max": 28.0},
        {"name": "Slab_Block_5", "x_min": 80.0, "x_max": 115.0, "y_min": -30.0, "y_max": 30.0},
        {"name": "Slab_Main_Porch", "x_min": -2.0, "x_max": 6.0, "y_min": -22.0, "y_max": -14.8}
    ]

    for b in block_slabs:
        me = bpy.data.meshes.new(b["name"])
        obj = bpy.data.objects.new(b["name"], me)
        col_slabs.objects.link(obj)
        
        bm = bmesh.new()
        # Create slab box: z from -slab_th to 0.0
        x0, x1 = b["x_min"], b["x_max"]
        y0, y1 = b["y_min"], b["y_max"]
        
        verts = [
            bm.verts.new((x0, y0, -slab_th)),
            bm.verts.new((x1, y0, -slab_th)),
            bm.verts.new((x1, y1, -slab_th)),
            bm.verts.new((x0, y1, -slab_th)),
            bm.verts.new((x0, y0, 0.0)),
            bm.verts.new((x1, y0, 0.0)),
            bm.verts.new((x1, y1, 0.0)),
            bm.verts.new((x0, y1, 0.0)),
        ]
        # Faces
        bm.faces.new((verts[0], verts[1], verts[2], verts[3])) # Bottom
        bm.faces.new((verts[4], verts[7], verts[6], verts[5])) # Top
        bm.faces.new((verts[0], verts[4], verts[5], verts[1])) # Front
        bm.faces.new((verts[1], verts[5], verts[6], verts[2])) # Right
        bm.faces.new((verts[2], verts[6], verts[7], verts[3])) # Back
        bm.faces.new((verts[3], verts[7], verts[4], verts[0])) # Left
        
        bm.to_mesh(me)
        bm.free()
        obj.data.materials.append(mat_slab)

    # Courtyard inlays (open-to-sky ground surfaces)
    for cy in data['features']['courtyards']:
        me = bpy.data.meshes.new(f"Ground_{cy['id']}")
        obj = bpy.data.objects.new(f"Ground_{cy['id']}", me)
        col_slabs.objects.link(obj)
        
        bm = bmesh.new()
        cx, cy_pos = cy['center']['x'], cy['center']['y']
        hw, hd = cy['width']/2.0, cy['depth']/2.0
        
        v1 = bm.verts.new((cx - hw, cy_pos - hd, 0.01))
        v2 = bm.verts.new((cx + hw, cy_pos - hd, 0.01))
        v3 = bm.verts.new((cx + hw, cy_pos + hd, 0.01))
        v4 = bm.verts.new((cx - hw, cy_pos + hd, 0.01))
        bm.faces.new((v1, v2, v3, v4))
        bm.to_mesh(me)
        bm.free()
        obj.data.materials.append(mat_courtyard)

    # -----------------------------------------------------------------------
    # B. STRUCTURAL COLUMNS (04_COLUMNS)
    # -----------------------------------------------------------------------
    print(f"Instantiating {len(data['columns'])} Structural Columns...")
    col_bm = bmesh.new()
    col_me = bpy.data.meshes.new("Structural_Columns_Mesh")
    col_obj = bpy.data.objects.new("Structural_Columns", col_me)
    col_columns.objects.link(col_obj)
    
    for c in data['columns']:
        cx, cy_pos = c['center']['x'], c['center']['y']
        cw, cd = max(0.25, c['size']['width']), max(0.25, c['size']['depth'])
        hw, hd = cw/2.0, cd/2.0
        
        bmesh.ops.create_cube(
            col_bm,
            size=1.0,
            matrix=Matrix.Translation(Vector((cx, cy_pos, wall_h / 2.0))) @ Matrix.Diagonal(Vector((cw, cd, wall_h, 1.0)))
        )
        
    col_bm.to_mesh(col_me)
    col_bm.free()
    col_obj.data.materials.append(mat_column)

    # -----------------------------------------------------------------------
    # C. ENATRIUM ROTUNDA (02_EXTERIOR_WALLS & 07_ROOF_ATRIUM)
    # -----------------------------------------------------------------------
    print("Constructing Circular Enatrium Rotunda...")
    # Rotunda curved walls with 11.20m diameter (5.60m radius)
    radius = data['features']['enatrium']['radius']
    rot_bm = bmesh.new()
    rot_me = bpy.data.meshes.new("Enatrium_Rotunda_Walls")
    rot_obj = bpy.data.objects.new("Enatrium_Rotunda_Walls", rot_me)
    col_ext_walls.objects.link(rot_obj)
    
    segments = 48
    thick = ext_thick
    for i in range(segments):
        # Leave openings on East and West for the 3.0m main corridor
        angle1 = 2 * math.pi * i / segments
        angle2 = 2 * math.pi * (i + 1) / segments
        mid_angle = (angle1 + angle2) / 2.0
        
        # Check if segment is in East or West corridor passage (near 0 and pi)
        if abs(math.sin(mid_angle)) < 0.28:
            continue # Opening for main corridor spine
            
        r_in = radius
        r_out = radius + thick
        
        p1_in = Vector((r_in * math.cos(angle1), r_in * math.sin(angle1), 0.0))
        p2_in = Vector((r_in * math.cos(angle2), r_in * math.sin(angle2), 0.0))
        p1_out = Vector((r_out * math.cos(angle1), r_out * math.sin(angle1), 0.0))
        p2_out = Vector((r_out * math.cos(angle2), r_out * math.sin(angle2), 0.0))
        
        v1_in = rot_bm.verts.new(p1_in)
        v2_in = rot_bm.verts.new(p2_in)
        v1_out = rot_bm.verts.new(p1_out)
        v2_out = rot_bm.verts.new(p2_out)
        
        v1_in_top = rot_bm.verts.new(p1_in + Vector((0, 0, wall_h)))
        v2_in_top = rot_bm.verts.new(p2_in + Vector((0, 0, wall_h)))
        v1_out_top = rot_bm.verts.new(p1_out + Vector((0, 0, wall_h)))
        v2_out_top = rot_bm.verts.new(p2_out + Vector((0, 0, wall_h)))
        
        rot_bm.faces.new((v1_in, v2_in, v2_in_top, v1_in_top)) # Inner
        rot_bm.faces.new((v2_out, v1_out, v1_out_top, v2_out_top)) # Outer
        rot_bm.faces.new((v1_in_top, v2_in_top, v2_out_top, v1_out_top)) # Top
        
    rot_bm.to_mesh(rot_me)
    rot_bm.free()
    rot_obj.data.materials.append(mat_ext_wall)

    # Rotunda Glass Drum / Skylight Feature (Z = 3.6m to 5.4m)
    glass_bm = bmesh.new()
    glass_me = bpy.data.meshes.new("Enatrium_Glass_Skylight")
    glass_obj = bpy.data.objects.new("Enatrium_Glass_Skylight", glass_me)
    col_atrium.objects.link(glass_obj)
    
    drum_h = 1.8
    r_drum = radius + 0.1
    for i in range(segments):
        a1 = 2 * math.pi * i / segments
        a2 = 2 * math.pi * (i + 1) / segments
        
        v1 = glass_bm.verts.new((r_drum * math.cos(a1), r_drum * math.sin(a1), wall_h))
        v2 = glass_bm.verts.new((r_drum * math.cos(a2), r_drum * math.sin(a2), wall_h))
        v3 = glass_bm.verts.new((r_drum * math.cos(a2), r_drum * math.sin(a2), wall_h + drum_h))
        v4 = glass_bm.verts.new((r_drum * math.cos(a1), r_drum * math.sin(a1), wall_h + drum_h))
        glass_bm.faces.new((v1, v2, v3, v4))
        
    glass_bm.to_mesh(glass_me)
    glass_bm.free()
    glass_obj.data.materials.append(mat_glass)

    # -----------------------------------------------------------------------
    # D. ROOM WALLS & PARTITIONS (03_INTERIOR_WALLS)
    # -----------------------------------------------------------------------
    print(f"Constructing Room Partitions for {len(data['rooms'])} Rooms...")
    room_bm = bmesh.new()
    room_me = bpy.data.meshes.new("Interior_Partition_Walls")
    room_obj = bpy.data.objects.new("Interior_Partition_Walls", room_me)
    col_int_walls.objects.link(room_obj)
    
    for r in data['rooms']:
        # Skip rotunda itself since we modeled it with true curved geometry
        if r['id'] == 'JIT-GF-ATRIUM':
            continue
            
        cx, cy_pos = r['center']['x'], r['center']['y']
        rw = max(1.5, r['size']['width'])
        rd = max(1.5, r['size']['depth'])
        hw, hd = rw / 2.0, rd / 2.0
        
        # 4 perimeter walls of each room
        # We model hollow walls (or wall outlines)
        w_t = int_thick
        
        # Wall North
        bmesh.ops.create_cube(
            room_bm, size=1.0,
            matrix=Matrix.Translation(Vector((cx, cy_pos + hd, wall_h / 2.0))) @ Matrix.Diagonal(Vector((rw, w_t, wall_h, 1.0)))
        )
        # Wall South
        bmesh.ops.create_cube(
            room_bm, size=1.0,
            matrix=Matrix.Translation(Vector((cx, cy_pos - hd, wall_h / 2.0))) @ Matrix.Diagonal(Vector((rw, w_t, wall_h, 1.0)))
        )
        # Wall West
        bmesh.ops.create_cube(
            room_bm, size=1.0,
            matrix=Matrix.Translation(Vector((cx - hw, cy_pos, wall_h / 2.0))) @ Matrix.Diagonal(Vector((w_t, rd, wall_h, 1.0)))
        )
        # Wall East
        bmesh.ops.create_cube(
            room_bm, size=1.0,
            matrix=Matrix.Translation(Vector((cx + hw, cy_pos, wall_h / 2.0))) @ Matrix.Diagonal(Vector((w_t, rd, wall_h, 1.0)))
        )
        
    room_bm.to_mesh(room_me)
    room_bm.free()
    room_obj.data.materials.append(mat_int_wall)

    # -----------------------------------------------------------------------
    # E. VERTICAL CIRCULATION / STAIRS (05_STAIRS)
    # -----------------------------------------------------------------------
    print(f"Modeling {len(data['features']['stairs'])} Staircase Cores...")
    stairs_bm = bmesh.new()
    stairs_me = bpy.data.meshes.new("Staircase_Cores_Mesh")
    stairs_obj = bpy.data.objects.new("Staircase_Cores", stairs_me)
    col_stairs.objects.link(stairs_obj)
    
    num_steps = 18
    riser = wall_h / num_steps  # 0.20m per step
    for st in data['features']['stairs']:
        scx, scy = st['center']['x'], st['center']['y']
        sw = st['width']
        sd = st['depth']
        
        # Build stepped flight
        step_depth = sd / (num_steps / 2.0)
        flight_w = sw / 2.2
        
        # Flight 1 (UP)
        for s in range(num_steps // 2):
            sz = (s + 1) * riser
            sy = scy - sd/2.0 + (s + 0.5) * step_depth
            bmesh.ops.create_cube(
                stairs_bm, size=1.0,
                matrix=Matrix.Translation(Vector((scx - flight_w/2.0 - 0.1, sy, sz / 2.0))) @ Matrix.Diagonal(Vector((flight_w, step_depth, sz, 1.0)))
            )
            
        # Mid Landing
        landing_d = 1.5
        mid_z = (num_steps // 2) * riser
        bmesh.ops.create_cube(
            stairs_bm, size=1.0,
            matrix=Matrix.Translation(Vector((scx, scy + sd/2.0 - landing_d/2.0, mid_z / 2.0))) @ Matrix.Diagonal(Vector((sw, landing_d, mid_z, 1.0)))
        )
        
    stairs_bm.to_mesh(stairs_me)
    stairs_bm.free()
    stairs_obj.data.materials.append(mat_stairs)

    # -----------------------------------------------------------------------
    # F. ENTRANCE CANOPY & PORTICO (06_DOORS_ENTRANCES)
    # -----------------------------------------------------------------------
    print("Modeling Entrance Porticos & Canopies...")
    p_info = data['features']['main_porch']
    px, py = p_info['center']['x'], p_info['center']['y']
    pw, pd = p_info['width'], p_info['depth']
    
    canopy_me = bpy.data.meshes.new("Main_Entrance_Canopy")
    canopy_obj = bpy.data.objects.new("Main_Entrance_Canopy", canopy_me)
    col_doors.objects.link(canopy_obj)
    
    c_bm = bmesh.new()
    # Canopy slab at Z = 3.8m
    bmesh.ops.create_cube(
        c_bm, size=1.0,
        matrix=Matrix.Translation(Vector((px, py, 3.8))) @ Matrix.Diagonal(Vector((pw + 1.0, pd + 1.0, 0.25, 1.0)))
    )
    # Portico supporting pillars (2 front pillars)
    bmesh.ops.create_cube(
        c_bm, size=1.0,
        matrix=Matrix.Translation(Vector((px - pw/2.2, py - pd/2.2, 1.9))) @ Matrix.Diagonal(Vector((0.5, 0.5, 3.8, 1.0)))
    )
    bmesh.ops.create_cube(
        c_bm, size=1.0,
        matrix=Matrix.Translation(Vector((px + pw/2.2, py - pd/2.2, 1.9))) @ Matrix.Diagonal(Vector((0.5, 0.5, 3.8, 1.0)))
    )
    c_bm.to_mesh(canopy_me)
    c_bm.free()
    canopy_obj.data.materials.append(mat_porch)

    # -----------------------------------------------------------------------
    # G. NAVIGATION GRAPH BEACONS (08_NAVIGATION_GRAPH)
    # -----------------------------------------------------------------------
    print("Placing Wayfinding Landmark Anchors...")
    landmarks = [
        {"name": "NAV_Enatrium", "x": 0.0, "y": 0.0, "label": "Central Enatrium"},
        {"name": "NAV_Principal", "x": (425 - 460)/3.3, "y": -(304 - 281)/3.3, "label": "Principal Cabin"},
        {"name": "NAV_MainOffice", "x": (459 - 460)/3.3, "y": -(236 - 281)/3.3, "label": "Main Office"},
        {"name": "NAV_SBI_Bank", "x": (499 - 460)/3.3, "y": -(306 - 281)/3.3, "label": "SBI Bank"},
        {"name": "NAV_AudiHall", "x": (612 - 460)/3.3, "y": -(245 - 281)/3.3, "label": "Auditorium"}
    ]
    
    for lm in landmarks:
        pin_me = bpy.data.meshes.new(lm["name"])
        pin_obj = bpy.data.objects.new(lm["name"], pin_me)
        col_nav.objects.link(pin_obj)
        
        p_bm = bmesh.new()
        # Create beacon pin (inverted cone + sphere)
        bmesh.ops.create_cone(
            p_bm, cap_ends=True, cap_tris=False,
            segments=16, radius1=0.35, radius2=0.05, depth=0.8,
            matrix=Matrix.Translation(Vector((lm["x"], lm["y"], 1.6)))
        )
        bmesh.ops.create_uvsphere(
            p_bm, u_segments=16, v_segments=8, radius=0.3,
            matrix=Matrix.Translation(Vector((lm["x"], lm["y"], 2.2)))
        )
        p_bm.to_mesh(pin_me)
        p_bm.free()
        pin_obj.data.materials.append(mat_nav_pin)

    # -----------------------------------------------------------------------
    # H. LIGHTING SETUP
    # -----------------------------------------------------------------------
    print("Setting up Architectural Lighting Rig...")
    col_lighting = get_or_create_collection("LIGHTING")
    
    # Sun Light (Warm key light)
    sun_data = bpy.data.lights.new(name="Sun_KeyLight", type='SUN')
    sun_data.energy = 4.5
    sun_data.angle = math.radians(15.0)
    sun_data.color = (1.0, 0.98, 0.93)
    sun_obj = bpy.data.objects.new("Sun_KeyLight", sun_data)
    col_lighting.objects.link(sun_obj)
    sun_obj.location = (-40.0, -60.0, 50.0)
    sun_obj.rotation_euler = Euler((math.radians(50.0), math.radians(15.0), math.radians(-35.0)), 'XYZ')

    # Sky World Background
    world = scene.world
    if not world:
        world = bpy.data.worlds.new("Architectural_Sky")
        scene.world = world
    world.use_nodes = True
    bg_node = world.node_tree.nodes.get('Background')
    if bg_node:
        bg_node.inputs['Color'].default_value = (0.92, 0.95, 1.0, 1.0) # Soft daylight blue
        bg_node.inputs['Strength'].default_value = 0.85

    # -----------------------------------------------------------------------
    # I. CAMERAS
    # -----------------------------------------------------------------------
    print("Positioning Professional Visualization Cameras...")
    col_cameras = get_or_create_collection("CAMERAS")
    
    # 1. Cam_TopView: Orthographic top-down view (1:1 floor plan validation)
    cam_top_data = bpy.data.cameras.new("Cam_TopView")
    cam_top_data.type = 'ORTHO'
    cam_top_data.ortho_scale = 265.0  # Fits all 250m length
    cam_top_obj = bpy.data.objects.new("Cam_TopView", cam_top_data)
    col_cameras.objects.link(cam_top_obj)
    cam_top_obj.location = (-10.0, 15.0, 120.0)
    cam_top_obj.rotation_euler = Euler((0.0, 0.0, 0.0), 'XYZ')

    # 2. Cam_Isometric: Sweeping architectural isometric overview
    cam_iso_data = bpy.data.cameras.new("Cam_Isometric")
    cam_iso_data.type = 'PERSP'
    cam_iso_data.lens = 45.0
    cam_iso_obj = bpy.data.objects.new("Cam_Isometric", cam_iso_data)
    col_cameras.objects.link(cam_iso_obj)
    cam_iso_obj.location = (50.0, -140.0, 95.0)
    cam_iso_obj.rotation_euler = Euler((math.radians(60.0), 0.0, math.radians(18.0)), 'XYZ')

    # 3. Cam_Atrium: Eye-level / elevation view of the central rotunda
    cam_atrium_data = bpy.data.cameras.new("Cam_Atrium")
    cam_atrium_data.type = 'PERSP'
    cam_atrium_data.lens = 28.0 # Wide angle for entrance portico
    cam_atrium_obj = bpy.data.objects.new("Cam_Atrium", cam_atrium_data)
    col_cameras.objects.link(cam_atrium_obj)
    cam_atrium_obj.location = (2.0, -42.0, 7.5)
    cam_atrium_obj.rotation_euler = Euler((math.radians(82.0), 0.0, math.radians(0.0)), 'XYZ')

    # Set default camera
    scene.camera = cam_iso_obj

    # -----------------------------------------------------------------------
    # J. EXPORT DELIVERABLES
    # -----------------------------------------------------------------------
    # 1. Save .blend file
    blend_path = os.path.join(output_dir, "JIT_Ground_Floor.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print(f"Saved Blender Project: {blend_path}")

    # 2. Export .glb (glTF binary)
    glb_path = os.path.join(output_dir, "JIT_Ground_Floor.glb")
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format='GLB',
        use_selection=False,
        export_materials='EXPORT',
        export_cameras=True,
        export_lights=True
    )
    print(f"Exported glTF Model: {glb_path}")

    # 3. Render Previews
    renders_dir = os.path.join(output_dir, "renders")
    os.makedirs(renders_dir, exist_ok=True)

    # Top View Render
    scene.camera = cam_top_obj
    scene.render.filepath = os.path.join(renders_dir, "top_view.png")
    bpy.ops.render.render(write_still=True)
    print("Rendered: top_view.png")

    # Isometric View Render
    scene.camera = cam_iso_obj
    scene.render.filepath = os.path.join(renders_dir, "isometric_view.png")
    bpy.ops.render.render(write_still=True)
    print("Rendered: isometric_view.png")

    # Atrium View Render
    scene.camera = cam_atrium_obj
    scene.render.filepath = os.path.join(renders_dir, "atrium_perspective.png")
    bpy.ops.render.render(write_still=True)
    print("Rendered: atrium_perspective.png")

    print("\nAll deliverables generated successfully!")


if __name__ == "__main__":
    # Resolve relative paths
    base_dir = os.path.dirname(os.path.abspath(__file__))
    json_path = os.path.join(base_dir, "jit_ground_floor_geometry.json")
    build_model(json_path, base_dir)
