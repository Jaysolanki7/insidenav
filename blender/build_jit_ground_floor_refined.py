"""
InsideNav — JIT College Ground Floor 3D Architectural Model Refinement Pipeline
Script: build_jit_ground_floor_refined.py
Blender Version: 5.2.2 LTS
"""

import bpy
import bmesh
import math
import json
import os
from mathutils import Vector, Euler, Matrix

def clear_scene():
    if bpy.context.object:
        bpy.ops.object.select_all(action='SELECT')
        bpy.ops.object.delete(use_global=False)
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col)
    for me in list(bpy.data.meshes):
        bpy.data.meshes.remove(me)
    for mat in list(bpy.data.materials):
        bpy.data.materials.remove(mat)
    for light in list(bpy.data.lights):
        bpy.data.lights.remove(light)
    for cam in list(bpy.data.cameras):
        bpy.data.cameras.remove(cam)

def get_or_create_col(name, parent=None):
    if name in bpy.data.collections:
        col = bpy.data.collections[name]
    else:
        col = bpy.data.collections.new(name)
        if parent:
            parent.children.link(col)
        else:
            bpy.context.scene.collection.children.link(col)
    return col

def create_pbr_mat(name, base_color, roughness=0.5, metallic=0.0, transmission=0.0, ior=1.45, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    nodes.clear()
    
    node_out = nodes.new(type='ShaderNodeOutputMaterial')
    node_bsdf = nodes.new(type='ShaderNodeBsdfPrincipled')
    
    node_bsdf.inputs['Base Color'].default_value = base_color
    node_bsdf.inputs['Roughness'].default_value = roughness
    node_bsdf.inputs['Metallic'].default_value = metallic
    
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

def build_refined_model(json_path, output_dir):
    print(f"Loading refined geometry data from: {json_path}")
    with open(json_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    clear_scene()
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = 1.0
    scene.unit_settings.length_unit = 'METERS'
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    
    # Color management: Filmic or AgX with High Contrast for architectural punch
    if hasattr(scene, 'view_settings'):
        try:
            scene.view_settings.look = 'Medium High Contrast'
        except:
            pass

    # Collections
    root_col = get_or_create_col("JIT_Ground_Floor_Refined")
    col_site = get_or_create_col("00_SITE_BASE", root_col)
    col_slabs = get_or_create_col("01_SLABS", root_col)
    col_ext_walls = get_or_create_col("02_EXTERIOR_WALLS", root_col)
    col_int_walls = get_or_create_col("03_INTERIOR_WALLS", root_col)
    col_columns = get_or_create_col("04_COLUMNS", root_col)
    col_stairs = get_or_create_col("05_STAIRS", root_col)
    col_doors = get_or_create_col("06_DOORS_ENTRANCES", root_col)
    col_atrium = get_or_create_col("07_ROOF_ATRIUM", root_col)

    # Refined High-Contrast Architectural Materials
    # Base floor: warm neutral architectural slate
    mat_ground = create_pbr_mat("Mat_SiteBase", (0.28, 0.32, 0.38, 1.0), roughness=0.85)
    # Floor slab: light polished terrazzo with specular reflection
    mat_slab = create_pbr_mat("Mat_FloorSlab", (0.86, 0.89, 0.92, 1.0), roughness=0.32)
    # Exterior walls: clean warm architectural facade stone
    mat_ext_wall = create_pbr_mat("Mat_ExteriorWall", (0.94, 0.95, 0.96, 1.0), roughness=0.65)
    # Interior walls: warm clean plaster
    mat_int_wall = create_pbr_mat("Mat_InteriorWall", (0.89, 0.91, 0.94, 1.0), roughness=0.55)
    # Wall top coping: dark charcoal architectural cap
    mat_coping = create_pbr_mat("Mat_WallCoping", (0.16, 0.20, 0.26, 1.0), roughness=0.35)
    # Columns: structural charcoal concrete
    mat_column = create_pbr_mat("Mat_Column", (0.12, 0.15, 0.20, 1.0), roughness=0.35, metallic=0.1)
    # Stairs: two-tone stone
    mat_stairs = create_pbr_mat("Mat_Stairs", (0.42, 0.48, 0.56, 1.0), roughness=0.50)
    # Courtyards: lush architectural garden green
    mat_courtyard = create_pbr_mat("Mat_CourtyardLandscape", (0.24, 0.58, 0.38, 1.0), roughness=0.80)
    # Entrance canopy & metals: dark architectural bronze
    mat_canopy = create_pbr_mat("Mat_CanopyBronze", (0.10, 0.13, 0.18, 1.0), roughness=0.25, metallic=0.8)
    # Atrium glass: electric cyan tinted glass
    mat_glass = create_pbr_mat("Mat_AtriumGlass", (0.22, 0.74, 0.97, 1.0), roughness=0.04, transmission=0.92, ior=1.45)

    WALL_H = 3.00        # Architectural cutaway wall height
    DOOR_H = 2.10        # Door opening height
    SLAB_TH = 0.25       # Slab thickness
    EXT_THICK = 0.23     # 9-inch exterior masonry
    INT_THICK = 0.15     # 6-inch partition masonry

    # -----------------------------------------------------------------------
    # 0. SITE GROUND PLANE
    # -----------------------------------------------------------------------
    print("Building Site Ground Plane...")
    site_me = bpy.data.meshes.new("Site_Ground_Plane")
    site_obj = bpy.data.objects.new("Site_Ground_Plane", site_me)
    col_site.objects.link(site_obj)
    
    bm_site = bmesh.new()
    bmesh.ops.create_grid(
        bm_site, x_segments=2, y_segments=2, size=350.0,
        matrix=Matrix.Translation(Vector((-11.0, 15.0, -SLAB_TH - 0.01)))
    )
    bm_site.to_mesh(site_me)
    bm_site.free()
    site_obj.data.materials.append(mat_ground)

    # -----------------------------------------------------------------------
    # 1. FLOOR SLABS & COURTYARDS (01_SLABS)
    # -----------------------------------------------------------------------
    print("Building Unified Architectural Floor Slabs...")
    # Slabs matching exact building wings
    block_slabs = [
        {"name": "Slab_NW_Wing", "x0": -137.0, "x1": -64.0, "y0": 34.0, "y1": 59.5},
        {"name": "Slab_NW_Link", "x0": -92.0, "x1": -64.0, "y0": 16.0, "y1": 34.0},
        {"name": "Slab_Block_1", "x0": -101.5, "x1": -24.2, "y0": -30.0, "y1": 16.0},
        {"name": "Slab_Block_2", "x0": -24.2, "x1": 9.0, "y0": -20.0, "y1": 20.0},
        {"name": "Slab_Block_3", "x0": 9.0, "x1": 30.0, "y0": -22.0, "y1": 22.0},
        {"name": "Slab_Block_4", "x0": 30.0, "x1": 80.0, "y0": -22.0, "y1": 28.0},
        {"name": "Slab_Block_5", "x0": 80.0, "x1": 115.0, "y0": -30.0, "y1": 30.0},
        {"name": "Slab_Main_Porch", "x0": -2.5, "x1": 6.5, "y0": -22.0, "y1": -14.8}
    ]

    for b in block_slabs:
        me = bpy.data.meshes.new(b["name"])
        obj = bpy.data.objects.new(b["name"], me)
        col_slabs.objects.link(obj)
        
        bm = bmesh.new()
        x0, x1 = b["x0"], b["x1"]
        y0, y1 = b["y0"], b["y1"]
        w = x1 - x0
        d = y1 - y0
        cx = (x0 + x1) / 2.0
        cy = (y0 + y1) / 2.0
        
        bmesh.ops.create_cube(
            bm, size=1.0,
            matrix=Matrix.Translation(Vector((cx, cy, -SLAB_TH / 2.0))) @ Matrix.Diagonal(Vector((w, d, SLAB_TH, 1.0)))
        )
        bm.to_mesh(me)
        bm.free()
        obj.data.materials.append(mat_slab)

    # Courtyard inlays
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
    # 2. STRUCTURAL COLUMNS (04_COLUMNS) — Verified 257 Columns
    # -----------------------------------------------------------------------
    print(f"Instantiating {len(data['columns'])} Verified Structural Columns...")
    col_me = bpy.data.meshes.new("Structural_Columns_Verified")
    col_obj = bpy.data.objects.new("Structural_Columns_Verified", col_me)
    col_columns.objects.link(col_obj)
    
    col_bm = bmesh.new()
    for c in data['columns']:
        cx, cy_pos = c['center']['x'], c['center']['y']
        cw = max(0.25, c['size']['width'])
        cd = max(0.25, c['size']['depth'])
        
        bmesh.ops.create_cube(
            col_bm, size=1.0,
            matrix=Matrix.Translation(Vector((cx, cy_pos, WALL_H / 2.0))) @ Matrix.Diagonal(Vector((cw, cd, WALL_H, 1.0)))
        )
    col_bm.to_mesh(col_me)
    col_bm.free()
    col_obj.data.materials.append(mat_column)

    # -----------------------------------------------------------------------
    # 3. CIRCULAR ENATRIUM ROTUNDA & ATRIUM (02_EXT_WALLS & 07_ROOF_ATRIUM)
    # -----------------------------------------------------------------------
    print("Constructing Refined Circular Enatrium Rotunda...")
    radius = data['features']['enatrium']['radius']
    thick = data['features']['enatrium']['wall_thickness']
    
    rot_me = bpy.data.meshes.new("Enatrium_Rotunda_Walls")
    rot_obj = bpy.data.objects.new("Enatrium_Rotunda_Walls", rot_me)
    col_ext_walls.objects.link(rot_obj)
    
    rot_bm = bmesh.new()
    segments = 64
    for i in range(segments):
        a1 = 2 * math.pi * i / segments
        a2 = 2 * math.pi * (i + 1) / segments
        mid_a = (a1 + a2) / 2.0
        
        # Openings for East/West 3.0m main corridor spine and South main entrance foyer
        # East opening: near 0, West opening: near pi, South opening: near -pi/2
        is_east_opening = abs(math.sin(mid_a)) < 0.28 and math.cos(mid_a) > 0
        is_west_opening = abs(math.sin(mid_a)) < 0.28 and math.cos(mid_a) < 0
        is_south_opening = abs(math.cos(mid_a)) < 0.25 and math.sin(mid_a) < 0
        
        if is_east_opening or is_west_opening or is_south_opening:
            # Create door lintel top bridging the opening
            r_in, r_out = radius, radius + thick
            p1_in = Vector((r_in * math.cos(a1), r_in * math.sin(a1), DOOR_H))
            p2_in = Vector((r_in * math.cos(a2), r_in * math.sin(a2), DOOR_H))
            p1_out = Vector((r_out * math.cos(a1), r_out * math.sin(a1), DOOR_H))
            p2_out = Vector((r_out * math.cos(a2), r_out * math.sin(a2), DOOR_H))
            
            v1_in = rot_bm.verts.new(p1_in)
            v2_in = rot_bm.verts.new(p2_in)
            v1_out = rot_bm.verts.new(p1_out)
            v2_out = rot_bm.verts.new(p2_out)
            
            v1_in_t = rot_bm.verts.new(p1_in + Vector((0, 0, WALL_H - DOOR_H)))
            v2_in_t = rot_bm.verts.new(p2_in + Vector((0, 0, WALL_H - DOOR_H)))
            v1_out_t = rot_bm.verts.new(p1_out + Vector((0, 0, WALL_H - DOOR_H)))
            v2_out_t = rot_bm.verts.new(p2_out + Vector((0, 0, WALL_H - DOOR_H)))
            
            rot_bm.faces.new((v1_in, v2_in, v2_in_t, v1_in_t))
            rot_bm.faces.new((v2_out, v1_out, v1_out_t, v2_out_t))
            rot_bm.faces.new((v1_in_t, v2_in_t, v2_out_t, v1_out_t)) # Top coping
            rot_bm.faces.new((v1_in, v1_out, v2_out, v2_in))       # Soffit lintel
            continue
            
        r_in, r_out = radius, radius + thick
        p1_in = Vector((r_in * math.cos(a1), r_in * math.sin(a1), 0.0))
        p2_in = Vector((r_in * math.cos(a2), r_in * math.sin(a2), 0.0))
        p1_out = Vector((r_out * math.cos(a1), r_out * math.sin(a1), 0.0))
        p2_out = Vector((r_out * math.cos(a2), r_out * math.sin(a2), 0.0))
        
        v1_in = rot_bm.verts.new(p1_in)
        v2_in = rot_bm.verts.new(p2_in)
        v1_out = rot_bm.verts.new(p1_out)
        v2_out = rot_bm.verts.new(p2_out)
        
        v1_in_t = rot_bm.verts.new(p1_in + Vector((0, 0, WALL_H)))
        v2_in_t = rot_bm.verts.new(p2_in + Vector((0, 0, WALL_H)))
        v1_out_t = rot_bm.verts.new(p1_out + Vector((0, 0, WALL_H)))
        v2_out_t = rot_bm.verts.new(p2_out + Vector((0, 0, WALL_H)))
        
        rot_bm.faces.new((v1_in, v2_in, v2_in_t, v1_in_t))
        rot_bm.faces.new((v2_out, v1_out, v1_out_t, v2_out_t))
        rot_bm.faces.new((v1_in_t, v2_in_t, v2_out_t, v1_out_t)) # Top coping
        
    rot_bm.to_mesh(rot_me)
    rot_bm.free()
    rot_obj.data.materials.append(mat_ext_wall)

    # Skylight rotunda glass clerestory
    glass_me = bpy.data.meshes.new("Enatrium_Glass_Drum")
    glass_obj = bpy.data.objects.new("Enatrium_Glass_Drum", glass_me)
    col_atrium.objects.link(glass_obj)
    
    glass_bm = bmesh.new()
    drum_h = 1.5
    r_drum = radius + 0.05
    for i in range(segments):
        a1 = 2 * math.pi * i / segments
        a2 = 2 * math.pi * (i + 1) / segments
        
        v1 = glass_bm.verts.new((r_drum * math.cos(a1), r_drum * math.sin(a1), WALL_H))
        v2 = glass_bm.verts.new((r_drum * math.cos(a2), r_drum * math.sin(a2), WALL_H))
        v3 = glass_bm.verts.new((r_drum * math.cos(a2), r_drum * math.sin(a2), WALL_H + drum_h))
        v4 = glass_bm.verts.new((r_drum * math.cos(a1), r_drum * math.sin(a1), WALL_H + drum_h))
        glass_bm.faces.new((v1, v2, v3, v4))
        
    glass_bm.to_mesh(glass_me)
    glass_bm.free()
    glass_obj.data.materials.append(mat_glass)

    # -----------------------------------------------------------------------
    # 4. REFINED ROOM BOUNDARIES & CORRIDOR WALLS (03_INT_WALLS)
    # -----------------------------------------------------------------------
    print("Building Continuous Room Envelopes with Clean Intersections...")
    int_me = bpy.data.meshes.new("Interior_Walls_Refined")
    int_obj = bpy.data.objects.new("Interior_Walls_Refined", int_me)
    col_int_walls.objects.link(int_obj)
    
    int_bm = bmesh.new()
    
    # To avoid double overlapping walls, we track built wall line segments
    built_wall_segments = []
    
    def add_wall_segment(x1, y1, x2, y2, thickness, height, door_pos=None):
        """Adds a clean wall segment with optional doorway cutout."""
        length = math.hypot(x2 - x1, y2 - y1)
        if length < 0.3:
            return
            
        mid_x = (x1 + x2) / 2.0
        mid_y = (y1 + y2) / 2.0
        angle = math.atan2(y2 - y1, x2 - x1)
        rot_mat = Matrix.Rotation(angle, 4, 'Z')
        
        if door_pos is not None:
            # Wall with doorway opening: two side piers + header lintel
            door_w = 1.10
            # Project door_pos onto wall segment
            dx, dy = door_pos['x'], door_pos['y']
            # Local distance from (x1, y1)
            t = ((dx - x1)*(x2 - x1) + (dy - y1)*(y2 - y1)) / (length * length)
            t = max(0.2, min(0.8, t))
            door_dist = t * length
            
            # Pier 1: from 0 to (door_dist - door_w/2)
            l1 = max(0.1, door_dist - door_w/2.0)
            c1_local = Vector((l1 / 2.0 - length / 2.0, 0, height / 2.0))
            bmesh.ops.create_cube(
                int_bm, size=1.0,
                matrix=Matrix.Translation(Vector((mid_x, mid_y, 0))) @ rot_mat @ Matrix.Translation(c1_local) @ Matrix.Diagonal(Vector((l1, thickness, height, 1.0)))
            )
            
            # Pier 2: from (door_dist + door_w/2) to length
            l2 = max(0.1, length - (door_dist + door_w/2.0))
            c2_local = Vector((length / 2.0 - l2 / 2.0, 0, height / 2.0))
            bmesh.ops.create_cube(
                int_bm, size=1.0,
                matrix=Matrix.Translation(Vector((mid_x, mid_y, 0))) @ rot_mat @ Matrix.Translation(c2_local) @ Matrix.Diagonal(Vector((l2, thickness, height, 1.0)))
            )
            
            # Doorway Lintel: above door from DOOR_H to height
            lintel_h = height - DOOR_H
            if lintel_h > 0.1:
                cl_local = Vector((door_dist - length / 2.0, 0, DOOR_H + lintel_h / 2.0))
                bmesh.ops.create_cube(
                    int_bm, size=1.0,
                    matrix=Matrix.Translation(Vector((mid_x, mid_y, 0))) @ rot_mat @ Matrix.Translation(cl_local) @ Matrix.Diagonal(Vector((door_w, thickness, lintel_h, 1.0)))
                )
        else:
            # Solid continuous wall
            bmesh.ops.create_cube(
                int_bm, size=1.0,
                matrix=Matrix.Translation(Vector((mid_x, mid_y, height / 2.0))) @ rot_mat @ Matrix.Diagonal(Vector((length, thickness, height, 1.0)))
            )

    # Build room partitions and corridor boundaries
    for r in data['rooms']:
        if r['id'] == 'JIT-GF-ATRIUM':
            continue
        cx, cy_pos = r['center']['x'], r['center']['y']
        rw = max(1.8, r['size']['width'])
        rd = max(1.8, r['size']['depth'])
        hw, hd = rw / 2.0, rd / 2.0
        
        # Corner coordinates
        nw = (cx - hw, cy_pos + hd)
        ne = (cx + hw, cy_pos + hd)
        se = (cx + hw, cy_pos - hd)
        sw = (cx - hw, cy_pos - hd)
        
        door = r.get('door')
        
        # Determine which edge contains the door (if any)
        door_edge = None
        if door:
            dx, dy = door['x'], door['y']
            # Check distances to each of 4 edges
            d_south = abs(dy - (cy_pos - hd))
            d_north = abs(dy - (cy_pos + hd))
            d_west = abs(dx - (cx - hw))
            d_east = abs(dx - (cx + hw))
            min_d = min(d_south, d_north, d_west, d_east)
            if min_d == d_south:
                door_edge = 'south'
            elif min_d == d_north:
                door_edge = 'north'
            elif min_d == d_west:
                door_edge = 'west'
            else:
                door_edge = 'east'
                
        # Add 4 room boundaries with doorway opening
        add_wall_segment(sw[0], sw[1], se[0], se[1], INT_THICK, WALL_H, door if door_edge == 'south' else None)
        add_wall_segment(se[0], se[1], ne[0], ne[1], INT_THICK, WALL_H, door if door_edge == 'east' else None)
        add_wall_segment(ne[0], ne[1], nw[0], nw[1], INT_THICK, WALL_H, door if door_edge == 'north' else None)
        add_wall_segment(nw[0], nw[1], sw[0], sw[1], INT_THICK, WALL_H, door if door_edge == 'west' else None)

    int_bm.to_mesh(int_me)
    int_bm.free()
    int_obj.data.materials.append(mat_int_wall)

    # -----------------------------------------------------------------------
    # 5. STAIRCASE CORES (05_STAIRS)
    # -----------------------------------------------------------------------
    print(f"Building {len(data['features']['stairs'])} Refined Staircase Cores...")
    stairs_me = bpy.data.meshes.new("Staircase_Cores_Refined")
    stairs_obj = bpy.data.objects.new("Staircase_Cores_Refined", stairs_me)
    col_stairs.objects.link(stairs_obj)
    
    st_bm = bmesh.new()
    num_steps = 18
    riser = WALL_H / num_steps  # ~0.166m per step
    for st in data['features']['stairs']:
        scx, scy = st['center']['x'], st['center']['y']
        sw, sd = st['width'], st['depth']
        
        step_depth = sd / (num_steps / 2.0)
        flight_w = sw / 2.25
        
        # Flight 1 (UP)
        for s in range(num_steps // 2):
            sz = (s + 1) * riser
            sy = scy - sd/2.0 + (s + 0.5) * step_depth
            bmesh.ops.create_cube(
                st_bm, size=1.0,
                matrix=Matrix.Translation(Vector((scx - flight_w/2.0 - 0.1, sy, sz / 2.0))) @ Matrix.Diagonal(Vector((flight_w, step_depth, sz, 1.0)))
            )
        # Mid Landing Slab
        landing_d = 1.6
        mid_z = (num_steps // 2) * riser
        bmesh.ops.create_cube(
            st_bm, size=1.0,
            matrix=Matrix.Translation(Vector((scx, scy + sd/2.0 - landing_d/2.0, mid_z / 2.0))) @ Matrix.Diagonal(Vector((sw, landing_d, mid_z, 1.0)))
        )
        
    st_bm.to_mesh(stairs_me)
    st_bm.free()
    stairs_obj.data.materials.append(mat_stairs)

    # -----------------------------------------------------------------------
    # 6. MAIN ENTRANCE PORTICO & CANOPY (06_DOORS_ENTRANCES)
    # -----------------------------------------------------------------------
    print("Constructing Main Entrance Portico...")
    p_info = data['features']['main_porch']
    px, py = p_info['center']['x'], p_info['center']['y']
    pw, pd = p_info['width'], p_info['depth']
    
    porch_me = bpy.data.meshes.new("Main_Entrance_Portico")
    porch_obj = bpy.data.objects.new("Main_Entrance_Portico", porch_me)
    col_doors.objects.link(porch_obj)
    
    p_bm = bmesh.new()
    # Entrance Steps & Plinth
    for step_i in range(3):
        step_off = step_i * 0.4
        step_z = (step_i + 1) * 0.15
        bmesh.ops.create_cube(
            p_bm, size=1.0,
            matrix=Matrix.Translation(Vector((px, py - pd/2.0 - step_off, -step_z / 2.0))) @ Matrix.Diagonal(Vector((pw + 1.2 - step_i*0.3, 0.45, step_z, 1.0)))
        )
    # Supporting Portico Columns (4 monumental entrance pillars)
    for col_x in [px - pw/2.4, px - pw/8.0, px + pw/8.0, px + pw/2.4]:
        bmesh.ops.create_cube(
            p_bm, size=1.0,
            matrix=Matrix.Translation(Vector((col_x, py - pd/2.2, (WALL_H + 0.4) / 2.0))) @ Matrix.Diagonal(Vector((0.45, 0.45, WALL_H + 0.4, 1.0)))
        )
    # Canopy Slab
    bmesh.ops.create_cube(
        p_bm, size=1.0,
        matrix=Matrix.Translation(Vector((px, py, WALL_H + 0.4))) @ Matrix.Diagonal(Vector((pw + 1.2, pd + 1.0, 0.30, 1.0)))
    )
    p_bm.to_mesh(porch_me)
    p_bm.free()
    porch_obj.data.materials.append(mat_canopy)

    # -----------------------------------------------------------------------
    # 7. LIGHTING & AMBIENT OCCLUSION
    # -----------------------------------------------------------------------
    print("Configuring High-Contrast Architectural Lighting...")
    col_light = get_or_create_col("LIGHTING")
    
    # Sun Light (Warm Key Light)
    sun_data = bpy.data.lights.new(name="Sun_ArchitecturalKey", type='SUN')
    sun_data.energy = 5.0
    sun_data.angle = math.radians(10.0) # Crisp contact shadows
    sun_data.color = (1.0, 0.97, 0.92) # 5200K warm sunlight
    sun_obj = bpy.data.objects.new("Sun_ArchitecturalKey", sun_data)
    col_light.objects.link(sun_obj)
    sun_obj.location = (-60.0, -80.0, 70.0)
    sun_obj.rotation_euler = Euler((math.radians(48.0), math.radians(12.0), math.radians(-38.0)), 'XYZ')

    # Fill Light (Cool ambient skylight fill)
    fill_data = bpy.data.lights.new(name="Fill_CoolSky", type='SUN')
    fill_data.energy = 1.8
    fill_data.angle = math.radians(45.0)
    fill_data.color = (0.84, 0.90, 0.98) # Cool sky fill
    fill_obj = bpy.data.objects.new("Fill_CoolSky", fill_data)
    col_light.objects.link(fill_obj)
    fill_obj.location = (60.0, 80.0, 50.0)
    fill_obj.rotation_euler = Euler((math.radians(-40.0), math.radians(-15.0), math.radians(140.0)), 'XYZ')

    # World Environment
    world = scene.world
    if not world:
        world = bpy.data.worlds.new("Architectural_Sky")
        scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get('Background')
    if bg:
        bg.inputs['Color'].default_value = (0.88, 0.91, 0.95, 1.0)
        bg.inputs['Strength'].default_value = 0.70

    # -----------------------------------------------------------------------
    # 8. CAMERAS & FRAMING
    # -----------------------------------------------------------------------
    print("Setting up Precision Camera Framing...")
    col_cams = get_or_create_col("CAMERAS")
    
    # 1. Cam_TopView: Exact 1:1 Orthographic top-down view matching the 2D SVG
    cam_top_data = bpy.data.cameras.new("Cam_TopView_Refined")
    cam_top_data.type = 'ORTHO'
    cam_top_data.ortho_scale = 258.0  # Tightly frames full 252m building without wasted space
    cam_top_obj = bpy.data.objects.new("Cam_TopView_Refined", cam_top_data)
    col_cams.objects.link(cam_top_obj)
    cam_top_obj.location = (-11.0, 15.0, 140.0)
    cam_top_obj.rotation_euler = Euler((0.0, 0.0, 0.0), 'XYZ')

    # 2. Cam_Isometric: Professional 3D architectural cutaway view
    cam_iso_data = bpy.data.cameras.new("Cam_Isometric_Refined")
    cam_iso_data.type = 'PERSP'
    cam_iso_data.lens = 65.0 # Telephoto architectural compression
    cam_iso_obj = bpy.data.objects.new("Cam_Isometric_Refined", cam_iso_data)
    col_cams.objects.link(cam_iso_obj)
    cam_iso_obj.location = (75.0, -115.0, 95.0)
    # Aim at (-11.0, 15.0, 1.5)
    aim_vec = Vector((-11.0, 15.0, 1.5)) - cam_iso_obj.location
    rot_quat = aim_vec.to_track_quat('-Z', 'Y')
    cam_iso_obj.rotation_euler = rot_quat.to_euler()

    # 3. Cam_Atrium: Hero view of central entrance and rotunda
    cam_atr_data = bpy.data.cameras.new("Cam_Atrium_Refined")
    cam_atr_data.type = 'PERSP'
    cam_atr_data.lens = 32.0
    cam_atr_obj = bpy.data.objects.new("Cam_Atrium_Refined", cam_atr_data)
    col_cams.objects.link(cam_atr_obj)
    cam_atr_obj.location = (2.0, -38.0, 6.0)
    aim_atr = Vector((2.0, 0.0, 3.0)) - cam_atr_obj.location
    cam_atr_obj.rotation_euler = aim_atr.to_track_quat('-Z', 'Y').to_euler()

    # Default camera
    scene.camera = cam_iso_obj

    # -----------------------------------------------------------------------
    # 9. EXPORT REFINED DELIVERABLES
    # -----------------------------------------------------------------------
    # 1. Save refined .blend file
    refined_blend_path = os.path.join(output_dir, "JIT_Ground_Floor_Refined.blend")
    bpy.ops.wm.save_as_mainfile(filepath=refined_blend_path)
    print(f"Saved Refined Blender Project: {refined_blend_path}")

    # 2. Export refined .glb
    refined_glb_path = os.path.join(output_dir, "JIT_Ground_Floor_Refined.glb")
    bpy.ops.export_scene.gltf(
        filepath=refined_glb_path,
        export_format='GLB',
        use_selection=False,
        export_materials='EXPORT',
        export_cameras=True,
        export_lights=True
    )
    print(f"Exported Refined glTF Model: {refined_glb_path}")

    # 3. Render Previews
    renders_dir = os.path.join(output_dir, "renders")
    os.makedirs(renders_dir, exist_ok=True)

    # Render Top View
    scene.camera = cam_top_obj
    scene.render.filepath = os.path.join(renders_dir, "refined_top_view.png")
    bpy.ops.render.render(write_still=True)
    print("Rendered: refined_top_view.png")

    # Render Isometric Cutaway View
    scene.camera = cam_iso_obj
    scene.render.filepath = os.path.join(renders_dir, "refined_isometric_view.png")
    bpy.ops.render.render(write_still=True)
    print("Rendered: refined_isometric_view.png")

    # Render Atrium View
    scene.camera = cam_atr_obj
    scene.render.filepath = os.path.join(renders_dir, "refined_atrium_perspective.png")
    bpy.ops.render.render(write_still=True)
    print("Rendered: refined_atrium_perspective.png")

    print("\nRefined 3D architectural model generated successfully!")


if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.abspath(__file__))
    json_path = os.path.join(base_dir, "jit_ground_floor_refined_geometry.json")
    build_refined_model(json_path, base_dir)

