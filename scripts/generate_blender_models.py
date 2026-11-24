#!/usr/bin/env python3
"""
VetaOS Engine — Blender 5.2.3 LTS Procedural Futuristic PBR/Holographic Model Generator
Generates 9 lightweight (<250 KB), Apple visionOS titanium + crystal-glass + emissive .glb assets:
  1. engine-core.glb
  2. claude.glb
  3. codex.glb
  4. gemini.glb
  5. xai.glb
  6. perplexity.glb
  7. grokbot.glb
  8. opencode.glb
  9. deepseek.glb

Run via:
  /opt/homebrew/bin/blender --background --python /Users/aayan/code/vetaos-engine-design/scripts/generate_blender_models.py
"""

import math
import os
from pathlib import Path
import bpy
import bmesh
from mathutils import Euler, Matrix, Vector

REPO_ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = REPO_ROOT / "assets" / "models"


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_bsdf_input(bsdf, names, value):
    for name in names:
        if name in bsdf.inputs:
            bsdf.inputs[name].default_value = value
            return True
    return False


def make_pbr_material(
    name,
    base_color=(0.14, 0.17, 0.22, 1.0),
    metallic=0.92,
    roughness=0.22,
    emission_color=None,
    emission_strength=0.0,
    transmission=0.0,
    alpha=1.0,
    ior=1.48,
    coat=0.35,
):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nodes.new("ShaderNodeBsdfPrincipled")

    set_bsdf_input(bsdf, ["Base Color"], base_color)
    set_bsdf_input(bsdf, ["Metallic"], metallic)
    set_bsdf_input(bsdf, ["Roughness"], roughness)
    set_bsdf_input(bsdf, ["IOR"], ior)
    set_bsdf_input(bsdf, ["Specular IOR Level", "Specular"], 0.65)
    set_bsdf_input(bsdf, ["Coat Weight", "Clearcoat"], coat)
    set_bsdf_input(bsdf, ["Coat Roughness", "Clearcoat Roughness"], 0.08)

    if transmission > 0.0:
        set_bsdf_input(bsdf, ["Transmission Weight", "Transmission"], transmission)

    if alpha < 1.0:
        set_bsdf_input(bsdf, ["Alpha"], alpha)
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"

    if emission_color is not None and emission_strength > 0.0:
        set_bsdf_input(bsdf, ["Emission Color", "Emission"], emission_color)
        set_bsdf_input(bsdf, ["Emission Strength"], emission_strength)

    return mat


def create_mesh_obj(name, bm, mat, location=(0, 0, 0), rotation=(0, 0, 0), smooth=True):
    mesh = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    if smooth:
        for poly in mesh.polygons:
            poly.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    obj.rotation_euler = rotation
    if mat is not None:
        obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    return obj


def add_beveled_box(name, size=(1, 1, 1), bevel=0.08, segments=2, mat=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel > 0:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=bevel,
            offset_type="OFFSET",
            segments=segments,
            profile=0.5,
            affect="EDGES",
        )
    return create_mesh_obj(name, bm, mat, loc, rot, smooth=True)


def add_torus(name, major_r=1.0, minor_r=0.05, major_seg=48, minor_seg=14, mat=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    bm = bmesh.new()
    ring_verts = []
    for i in range(major_seg):
        theta = (2.0 * math.pi * i) / major_seg
        ct, st = math.cos(theta), math.sin(theta)
        sub = []
        for j in range(minor_seg):
            phi = (2.0 * math.pi * j) / minor_seg
            cp, sp = math.cos(phi), math.sin(phi)
            r = major_r + minor_r * cp
            x = r * ct
            y = r * st
            z = minor_r * sp
            sub.append(bm.verts.new((x, y, z)))
        ring_verts.append(sub)

    for i in range(major_seg):
        ni = (i + 1) % major_seg
        for j in range(minor_seg):
            nj = (j + 1) % minor_seg
            bm.faces.new((ring_verts[i][j], ring_verts[ni][j], ring_verts[ni][nj], ring_verts[i][nj]))

    return create_mesh_obj(name, bm, mat, loc, rot, smooth=True)


def add_cylinder(name, r1=0.1, r2=0.1, depth=1.0, segs=24, bevel=0.0, mat=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segs,
        radius1=r1,
        radius2=r2,
        depth=depth,
    )
    if bevel > 0:
        cap_edges = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-4]
        if cap_edges:
            bmesh.ops.bevel(
                bm,
                geom=cap_edges,
                offset=bevel,
                offset_type="OFFSET",
                segments=2,
                profile=0.5,
                affect="EDGES",
            )
    return create_mesh_obj(name, bm, mat, loc, rot, smooth=True)


def add_sphere(name, radius=0.5, u_seg=24, v_seg=16, mat=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=u_seg, v_segments=v_seg, radius=radius)
    return create_mesh_obj(name, bm, mat, loc, rot, smooth=True)


def add_icosphere(name, radius=0.5, subdivisions=2, mat=None, loc=(0, 0, 0), rot=(0, 0, 0), smooth=False):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdivisions, radius=radius)
    return create_mesh_obj(name, bm, mat, loc, rot, smooth=smooth)


def add_parabolic_dish(name, radius=0.22, depth=0.09, segs=28, rings=6, thickness=0.012, mat=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    bm = bmesh.new()
    front = []
    back = []
    for r_idx in range(rings + 1):
        t = r_idx / rings
        r = max(0.008, t * radius)
        z = depth * (t * t)
        f_ring = []
        b_ring = []
        for s_idx in range(segs):
            a = (2.0 * math.pi * s_idx) / segs
            x = r * math.cos(a)
            y = r * math.sin(a)
            f_ring.append(bm.verts.new((x, y, z)))
            b_ring.append(bm.verts.new((x, y, z - thickness)))
        front.append(f_ring)
        back.append(b_ring)

    for r_idx in range(rings):
        for s_idx in range(segs):
            ns = (s_idx + 1) % segs
            bm.faces.new((front[r_idx][s_idx], front[r_idx + 1][s_idx], front[r_idx + 1][ns], front[r_idx][ns]))
            bm.faces.new((back[r_idx][ns], back[r_idx + 1][ns], back[r_idx + 1][s_idx], back[r_idx][s_idx]))

    # Outer rim stitch
    for s_idx in range(segs):
        ns = (s_idx + 1) % segs
        bm.faces.new((front[rings][s_idx], back[rings][s_idx], back[rings][ns], front[rings][ns]))
        bm.faces.new((back[0][s_idx], front[0][s_idx], front[0][ns], back[0][ns]))

    return create_mesh_obj(name, bm, mat, loc, rot, smooth=True)


def export_glb(filename):
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out_path = OUT_DIR / filename
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=str(out_path),
        export_format="GLB",
        use_selection=True,
        export_materials="EXPORT",
        export_apply=True,
        export_yup=True,
    )
    size = out_path.stat().st_size
    print(f"[EXPORTED] {filename}: {size} bytes")


def shared_materials():
    return {
        "dark_titanium": make_pbr_material(
            "DarkTitanium",
            base_color=(0.09, 0.115, 0.15, 1.0),
            metallic=0.94,
            roughness=0.22,
            coat=0.45,
        ),
        "silver_titanium": make_pbr_material(
            "SilverTitanium",
            base_color=(0.48, 0.54, 0.62, 1.0),
            metallic=0.96,
            roughness=0.16,
            coat=0.55,
        ),
        "sapphire_glass": make_pbr_material(
            "SapphireGlass",
            base_color=(0.45, 0.86, 0.98, 0.42),
            metallic=0.05,
            roughness=0.07,
            transmission=0.82,
            alpha=0.42,
            ior=1.52,
            coat=0.85,
        ),
        "glow_cyan": make_pbr_material(
            "GlowCyan",
            base_color=(0.43, 0.89, 1.0, 1.0),
            metallic=0.15,
            roughness=0.15,
            emission_color=(0.43, 0.89, 1.0, 1.0),
            emission_strength=2.6,
        ),
        "glow_amber": make_pbr_material(
            "GlowAmber",
            base_color=(1.0, 0.78, 0.34, 1.0),
            metallic=0.25,
            roughness=0.18,
            emission_color=(1.0, 0.78, 0.34, 1.0),
            emission_strength=2.2,
        ),
        "glow_violet": make_pbr_material(
            "GlowViolet",
            base_color=(0.66, 0.54, 1.0, 1.0),
            metallic=0.2,
            roughness=0.16,
            emission_color=(0.66, 0.54, 1.0, 1.0),
            emission_strength=2.2,
        ),
        "glow_emerald": make_pbr_material(
            "GlowEmerald",
            base_color=(0.36, 0.95, 0.66, 1.0),
            metallic=0.2,
            roughness=0.16,
            emission_color=(0.36, 0.95, 0.66, 1.0),
            emission_strength=2.2,
        ),
        "glow_crimson": make_pbr_material(
            "GlowCrimson",
            base_color=(1.0, 0.36, 0.42, 1.0),
            metallic=0.25,
            roughness=0.18,
            emission_color=(1.0, 0.36, 0.42, 1.0),
            emission_strength=2.2,
        ),
        "glow_ice": make_pbr_material(
            "GlowIce",
            base_color=(0.78, 0.92, 0.98, 1.0),
            metallic=0.35,
            roughness=0.14,
            emission_color=(0.75, 0.90, 0.98, 1.0),
            emission_strength=1.5,
        ),
    }


def build_engine_core():
    clear_scene()
    m = shared_materials()

    # Outer & inner precision machined dark titanium gimbal rings
    add_torus("CoreGimbalOuter", major_r=1.08, minor_r=0.032, major_seg=56, minor_seg=14, mat=m["dark_titanium"], rot=(math.radians(68), math.radians(18), 0))
    add_torus("CoreGimbalMid", major_r=0.95, minor_r=0.024, major_seg=52, minor_seg=12, mat=m["silver_titanium"], rot=(math.radians(-42), math.radians(52), 0))
    add_torus("CoreEquatorRing", major_r=1.14, minor_r=0.014, major_seg=60, minor_seg=10, mat=m["glow_cyan"], rot=(math.radians(90), 0, 0))

    # 4 notched titanium alignment struts gripping the outer gimbal
    for i in range(4):
        ang = i * (math.pi / 2.0)
        x = math.cos(ang) * 1.12
        y = math.sin(ang) * 1.12
        add_beveled_box(
            f"AlignmentStrut_{i}",
            size=(0.14, 0.055, 0.075),
            bevel=0.012,
            segments=2,
            mat=m["silver_titanium"],
            loc=(x, y, 0),
            rot=(0, 0, ang),
        )

    # Faceted translucent crystal-glass icosahedral containment shell
    add_icosphere("CrystalContainment", radius=0.72, subdivisions=1, mat=m["sapphire_glass"], smooth=False)

    # Inner glowing reactor iris & metallic hub
    add_torus("ReactorIris", major_r=0.36, minor_r=0.022, major_seg=40, minor_seg=12, mat=m["glow_cyan"], rot=(math.radians(90), 0, 0))
    add_icosphere("ReactorCore", radius=0.22, subdivisions=2, mat=m["glow_cyan"], smooth=True)
    add_torus("ReactorCollar", major_r=0.28, minor_r=0.018, major_seg=32, minor_seg=10, mat=m["dark_titanium"], rot=(0, math.radians(90), 0))

    export_glb("engine-core.glb")


def build_claude():
    clear_scene()
    m = shared_materials()
    # Machined crown-torus flagship with 6 radial fins + glowing cyan ring
    add_torus("ClaudeCrownRing", major_r=0.17, minor_r=0.024, major_seg=36, minor_seg=12, mat=m["dark_titanium"], rot=(0, 0, 0))
    add_torus("ClaudeGlowRing", major_r=0.14, minor_r=0.009, major_seg=36, minor_seg=8, mat=m["glow_cyan"], loc=(0, 0, 0.022))
    add_cylinder("ClaudeHub", r1=0.068, r2=0.052, depth=0.09, segs=24, bevel=0.01, mat=m["silver_titanium"])
    add_sphere("ClaudeCore", radius=0.044, u_seg=18, v_seg=12, mat=m["glow_cyan"], loc=(0, 0, 0.032))
    for i in range(6):
        a = (2.0 * math.pi * i) / 6.0
        add_beveled_box(
            f"ClaudeFin_{i}",
            size=(0.13, 0.022, 0.042),
            bevel=0.005,
            segments=2,
            mat=m["silver_titanium"],
            loc=(math.cos(a) * 0.125, math.sin(a) * 0.125, 0),
            rot=(0, 0, a),
        )
    export_glb("claude.glb")


def build_codex():
    clear_scene()
    m = shared_materials()
    # Dual-wing machined titanium solar-array satellite with central core spine
    add_cylinder("CodexSpine", r1=0.052, r2=0.042, depth=0.28, segs=20, bevel=0.008, mat=m["silver_titanium"], rot=(math.radians(90), 0, 0))
    add_beveled_box("CodexBus", size=(0.11, 0.14, 0.09), bevel=0.014, segments=2, mat=m["dark_titanium"])
    add_torus("CodexCollar", major_r=0.062, minor_r=0.009, major_seg=24, minor_seg=8, mat=m["glow_amber"], loc=(0, 0.09, 0), rot=(math.radians(90), 0, 0))
    for side in (-1, 1):
        add_beveled_box(f"CodexStrut_{side}", size=(0.1, 0.018, 0.018), bevel=0.004, segments=1, mat=m["silver_titanium"], loc=(side * 0.10, 0, 0))
        add_beveled_box(f"CodexWing_{side}", size=(0.24, 0.12, 0.012), bevel=0.003, segments=1, mat=m["dark_titanium"], loc=(side * 0.24, 0, 0))
        add_beveled_box(f"CodexArrayStrip_{side}", size=(0.20, 0.014, 0.015), bevel=0.002, segments=1, mat=m["glow_amber"], loc=(side * 0.24, 0, 0))
    export_glb("codex.glb")


def build_gemini():
    clear_scene()
    m = shared_materials()
    # Twin-sphere harmonic orbital probe with chamfered gyroscopic ring
    add_sphere("GeminiNodeL", radius=0.072, u_seg=22, v_seg=14, mat=m["silver_titanium"], loc=(-0.125, 0, 0))
    add_sphere("GeminiNodeR", radius=0.072, u_seg=22, v_seg=14, mat=m["silver_titanium"], loc=(0.125, 0, 0))
    add_cylinder("GeminiBridge", r1=0.018, r2=0.018, depth=0.24, segs=16, bevel=0.004, mat=m["glow_violet"], rot=(0, math.radians(90), 0))
    add_torus("GeminiGyro", major_r=0.18, minor_r=0.015, major_seg=36, minor_seg=10, mat=m["dark_titanium"], rot=(math.radians(65), 0, 0))
    add_torus("GeminiGyroGlow", major_r=0.16, minor_r=0.007, major_seg=36, minor_seg=8, mat=m["glow_violet"], rot=(math.radians(-65), 0, 0))
    export_glb("gemini.glb")


def build_xai():
    clear_scene()
    m = shared_materials()
    # Sleek faceted delta-wing futuristic interceptor with beveled fuselage & thruster ring
    add_cylinder("XaiFuselage", r1=0.012, r2=0.056, depth=0.34, segs=6, bevel=0.005, mat=m["silver_titanium"], rot=(math.radians(90), 0, 0))
    add_beveled_box("XaiDeltaWing", size=(0.28, 0.14, 0.014), bevel=0.004, segments=1, mat=m["dark_titanium"], loc=(0, -0.05, 0))
    add_beveled_box("XaiCanopy", size=(0.044, 0.12, 0.038), bevel=0.008, segments=2, mat=m["sapphire_glass"], loc=(0, 0.02, 0.032))
    add_torus("XaiThruster", major_r=0.046, minor_r=0.011, major_seg=24, minor_seg=8, mat=m["glow_emerald"], loc=(0, -0.17, 0), rot=(math.radians(90), 0, 0))
    export_glb("xai.glb")


def build_perplexity():
    clear_scene()
    m = shared_materials()
    # Faceted octahedron crystal scanner enclosed in a beveled titanium caliper ring
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=0, radius=0.11)
    # Scale into sleek octahedron-like crystal
    bmesh.ops.scale(bm, vec=(0.85, 0.85, 1.25), verts=bm.verts)
    create_mesh_obj("PerplexityCrystal", bm, m["sapphire_glass"], smooth=False)

    add_icosphere("PerplexityCore", radius=0.048, subdivisions=1, mat=m["glow_ice"], smooth=False)
    add_torus("PerplexityCaliper", major_r=0.185, minor_r=0.016, major_seg=36, minor_seg=10, mat=m["silver_titanium"], rot=(math.radians(72), math.radians(15), 0))
    for side in (-1, 1):
        add_beveled_box(f"PerplexityJaw_{side}", size=(0.04, 0.026, 0.045), bevel=0.005, segments=2, mat=m["dark_titanium"], loc=(side * 0.185, 0, 0))
    export_glb("perplexity.glb")


def build_grokbot():
    clear_scene()
    m = shared_materials()
    # Beveled chamfered telemetry relay cube with 4 tapered antenna masts
    add_beveled_box("GrokBody", size=(0.16, 0.16, 0.15), bevel=0.022, segments=2, mat=m["dark_titanium"])
    add_torus("GrokBand", major_r=0.105, minor_r=0.009, major_seg=28, minor_seg=8, mat=m["glow_emerald"], rot=(math.radians(90), 0, 0))
    for sx in (-1, 1):
        for sy in (-1, 1):
            mx, my = sx * 0.062, sy * 0.062
            add_cylinder(f"GrokMast_{sx}_{sy}", r1=0.009, r2=0.003, depth=0.16, segs=10, bevel=0.0, mat=m["silver_titanium"], loc=(mx, my, 0.145))
            add_sphere(f"GrokTip_{sx}_{sy}", radius=0.013, u_seg=10, v_seg=8, mat=m["glow_emerald"], loc=(mx, my, 0.228))
    export_glb("grokbot.glb")


def build_opencode():
    clear_scene()
    m = shared_materials()
    # Hollow structural lattice cube with floating inner compute crystal
    s = 0.095
    r = 0.012
    # 12 edges
    for y in (-s, s):
        for z in (-s, s):
            add_beveled_box(f"LatticeX_{y}_{z}", size=(s * 2 + r, r * 1.6, r * 1.6), bevel=0.003, segments=1, mat=m["silver_titanium"], loc=(0, y, z))
    for x in (-s, s):
        for z in (-s, s):
            add_beveled_box(f"LatticeY_{x}_{z}", size=(r * 1.6, s * 2 + r, r * 1.6), bevel=0.003, segments=1, mat=m["silver_titanium"], loc=(x, 0, z))
    for x in (-s, s):
        for y in (-s, s):
            add_beveled_box(f"LatticeZ_{x}_{y}", size=(r * 1.6, r * 1.6, s * 2 + r), bevel=0.003, segments=1, mat=m["silver_titanium"], loc=(x, y, 0))
    # Floating inner compute crystal (crimson alert hue matching OpenCode collision/blocked)
    add_icosphere("OpenCodeCrystal", radius=0.056, subdivisions=0, mat=m["glow_crimson"], smooth=False)
    export_glb("opencode.glb")


def build_deepseek():
    clear_scene()
    m = shared_materials()
    # Precision parabolic dish probe with tripod feed horn & sensor boom
    add_parabolic_dish("DeepSeekDish", radius=0.175, depth=0.068, segs=28, rings=5, thickness=0.011, mat=m["silver_titanium"], loc=(0, 0, -0.02))
    add_cylinder("DeepSeekBase", r1=0.055, r2=0.042, depth=0.12, segs=18, bevel=0.006, mat=m["dark_titanium"], loc=(0, 0, -0.085))
    add_cylinder("DeepSeekBoom", r1=0.01, r2=0.006, depth=0.16, segs=12, bevel=0.0, mat=m["silver_titanium"], loc=(0, 0, 0.07))
    add_sphere("DeepSeekFeed", radius=0.022, u_seg=14, v_seg=10, mat=m["glow_crimson"], loc=(0, 0, 0.155))
    for i in range(3):
        a = (2.0 * math.pi * i) / 3.0
        add_cylinder(
            f"DeepSeekStrut_{i}",
            r1=0.004,
            r2=0.004,
            depth=0.17,
            segs=8,
            mat=m["dark_titanium"],
            loc=(math.cos(a) * 0.075, math.sin(a) * 0.075, 0.08),
            rot=(math.sin(a) * 0.55, -math.cos(a) * 0.55, 0),
        )
    export_glb("deepseek.glb")


def main():
    build_engine_core()
    build_claude()
    build_codex()
    build_gemini()
    build_xai()
    build_perplexity()
    build_grokbot()
    build_opencode()
    build_deepseek()
    print("[DONE] All 9 VetaOS Blender 5.2.3 LTS GLB models generated in", OUT_DIR)


if __name__ == "__main__":
    main()
