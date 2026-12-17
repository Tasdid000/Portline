BRAND = "Portline"
import bpy as b, os, math, sys
from mathutils import Vector, Matrix
from math import pi, cos, sin

V = Vector
b.ops.wm.read_factory_settings(use_empty=True)
s = b.context.scene


def empty(n):
    o = b.data.objects.new(n, None)
    s.collection.objects.link(o)
    return o


def material(name, color, metal=0.12, rough=0.39):
    m = b.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes.get("Principled BSDF")
    rgb = [(int(color[k : k + 2], 16) / 255) ** 2.2 for k in [0, 2, 4]]
    n.inputs["Base Color"].default_value = rgb + [1]
    n.inputs["Metallic"].default_value = metal
    n.inputs["Roughness"].default_value = rough
    return m


rub = material("rubber", "1c1d22", 0.04, 0.64)
tread = material("tread", "2e3136", 0.12, 0.59)
black = material("lacquer", "12151c", 0.34, 0.27)
coal = material("frame", "262a32", 0.4, 0.36)
dark = material("edges", "0d1014")
blue = material("cobalt", "0045b4", 0.34, 0.28)
az = material("sky", "0060d7", 0.3)
white = material("paint", "edf1fa", 0.32, 0.24)
glass = material("glass", "163344", 0.54, 0.15)
tin = material("metal", "737e89", 0.7, 0.3)
rim = material("alloy", "ccd1db", 0.75, 0.25)
amber = material("safety", "ffac09")
red = material("beacon", "ee2906")
orange = material("container", "f34d06", 0.1, 0.53)
edges = material("seam", "d83c04")
parent = None


def mesh(name, v, f, m, t=None, smooth=False):
    data = b.data.meshes.new(name)
    data.from_pydata(v, [], f)
    data.update()
    o = b.data.objects.new(name, data)
    s.collection.objects.link(o)
    o.data.materials.append(m)
    o.parent = parent
    if t is not None:
        o.matrix_basis = t
    if smooth:
        for pol in o.data.polygons:
            pol.use_smooth = True
    return o


def box(p, h, m, r=0.0, rot=None):
    a, c, d = [i * 0.5 for i in h]
    o = mesh(
        "body",
        [(x, y, z) for z in (-d, d) for x, y in [(-a, -c), (a, -c), (a, c), (-a, c)]],
        [
            (3, 2, 1, 0),
            (4, 5, 6, 7),
            (0, 1, 5, 4),
            (1, 2, 6, 5),
            (2, 3, 7, 6),
            (3, 0, 4, 7),
        ],
        m,
    )
    o.location = p
    if rot:
        o.rotation_euler = rot
    if r:
        mod = o.modifiers.new("fillet", "BEVEL")
        mod.width = r
        mod.segments = 3 if r > 0.045 else 2
        mod.harden_normals = True
    return o


def cyl(a, d, r, m, N=20):
    delta = V(d) - V(a)
    L = delta.length
    mat = (
        Matrix.Translation((V(a) + V(d)) * 0.5)
        @ delta.to_track_quat("Z", "Y").to_matrix().to_4x4()
    )
    o = mesh(
        "round",
        [
            (r * cos(2 * pi * k / N), r * sin(2 * pi * k / N), z)
            for z in (-L / 2, L / 2)
            for k in range(N)
        ],
        [(k, (k + 1) % N, (k + 1) % N + N, N + k) for k in range(N)]
        + [list(reversed(range(N))), list(range(N, N * 2))],
        m,
        mat,
        True,
    )
    for p in o.data.polygons[-2:]:
        p.use_smooth = False
    return o


font = b.data.fonts.load(
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "LiberationSans-Bold.ttf")
)


def text(t, p, sz, m, rot=(pi / 2, 0, 0)):
    c = b.data.curves.new("Stencil", "FONT")
    c.body = t
    c.align_x = "CENTER"
    c.align_y = "CENTER"
    c.font = font
    c.size = sz
    c.space_character = 1.01
    o = b.data.objects.new("Mark", c)
    s.collection.objects.link(o)
    o.data.materials.append(m)
    o.parent = parent
    o.location = p
    o.rotation_euler = rot


def wheels(x, y, r, w, d, big=False):
    # local axle is Y. The stacker wheels use a transverse X axle
    z = r

    def P(a, b, h):
        return (x + b, y + a, z + h) if big else (x + a, y + b, z + h)

    def disc(u, v, rad, m):
        cyl(P(0, u * d, 0), P(0, v * d, 0), rad * r, m, 48)

    disc(-w * 0.5, w * 0.49, 0.98, rub)
    disc(-w * 0.52, w * 0.52, 0.9, rub)
    disc(w * 0.52, w * 0.56, 0.55, coal if big else rim)
    disc(w * 0.56, w * 0.58, 0.42, dark if big else tin)
    disc(w * 0.58, w * 0.61, 0.23, coal if big else rim)
    for i in range(10):
        a = i * pi / 5
        dx = r * cos(a) * 0.34
        h = r * sin(a) * 0.34
        cyl(
            P(dx, w * 0.58 * d, h),
            P(dx, w * 0.605 * d, h),
            r * 0.052,
            tin if big else black,
            10,
        )
    if big:
        for i in range(38):
            a = i * pi / 19
            box(
                P(0.98 * r * sin(a), 0, 0.98 * r * cos(a)),
                (w * 0.95, r * 0.114, 0.066),
                tread,
                0.009,
                (-a, 0, 0),
            )
    else:
        for u in [-0.27, 0, 0.27]:
            disc(w * u - 0.009, w * u + 0.009, 0.985, black)


cargo = parent = empty("cargo")
box((0, 0, 1.31), (12.12, 2.36, 2.56), orange, 0.025)
for d in (-1, 1):
    for j in range(42):
        x = (j - 20.5) * 0.282
        box((x, d * 1.19, 1.31), (0.165, 0.084, 2.48), orange, 0.026)
    for z in (0.07, 2.55):
        box((0, d * 1.206, z), (12.12, 0.09, 0.12), edges, 0.016)
        for a in (-1, 1):
            box((a * 6.012, d * 1.16, z), (0.17, 0.18, 0.15), edges, 0.012)
            box((a * 6.012, d * 1.255, z), (0.08, 0.009, 0.054), coal, 0.004)
    for a in (-1, 1):
        box((a * 5.978, d * 1.185, 1.31), (0.11, 0.12, 2.42), orange, 0.008)
    for a in (-0.57, 0.57):
        box((d * 6.07, a, 1.31), (0.034, 1.095, 2.36), edges, 0.014)
        for k in range(5):
            box((d * 6.09, a, 0.37 + 0.47 * k), (0.04, 1.08, 0.38), orange, 0.017)
    for a in (-1, -0.28, 0.28, 1):
        cyl((d * 6.136, a, 0.2), (d * 6.136, a, 2.46), 0.024, rim)
        for z in [0.27, 0.79, 1.55, 2.33]:
            box((d * 6.14, a, z), (0.07, 0.112, 0.076), coal, 0.008)
        box((d * 6.156, a - 0.12, 0.84), (0.05, 0.28, 0.046), tin, 0.01)
for k in range(60):
    box(((k - 29.5) * 0.198, 0, 2.596), (0.105, 2.27, 0.054), orange, 0.019)
text("PTLU 856397 4", (-4.87, -1.237, 2.24), 0.185, white)
text("45G1", (-5.17, -1.236, 2.01), 0.146, white)
text(BRAND, (0, -1.249, 1.34), 1.11, white)
text("PTLU 856397 4", (6.172, 0.59, 2.1), 0.128, white, (pi / 2, 0, pi / 2))
for x in [-5.44, 5.44]:
    box((x, -1.242, 0.62), (0.21, 0.02, 0.27), amber)
    box((x, -1.255, 0.62), (0.16, 0.015, 0.038), coal)
lift = parent = empty("spreader")
box((0, 0, 0.25), (11.92, 0.5, 0.45), black, 0.046)
box((0, 0, 0.34), (5.01, 0.9, 0.55), coal, 0.056)
for d in (-1, 1):
    box((d * 5.95, 0, 0.22), (0.34, 2.45, 0.41), black, 0.04)
    for a in (-1, 1):
        box((d * 5.66, a * 1.183, 0.24), (0.84, 0.14, 0.36), black, 0.015)
        for i in [-0.25, 0, 0.25]:
            box(
                (d * 5.66 + i, a * 1.256, 0.243),
                (0.12, 0.02, 0.32),
                amber,
                0.008,
                (0, -0.48, 0),
            )
    cyl((0, d * 0.47, 0.44), (d * 5.8, d * 0.47, 0.44), 0.052, tin)
cyl((0, 0, 0.51), (0, 0, 0.94), 0.575, black, 34)
cyl((0, 0, 0.76), (0, 0, 0.81), 0.59, tin, 34)
base = parent = empty("stacker")
box((0, 6.1, 1.25), (3.84, 7.5, 1.29), blue, 0.22)
box((0, 6.3, 0.79), (3.59, 7.27, 0.7), black, 0.09)
box((0, 6.2, 1.91), (4.17, 7.21, 0.26), az, 0.066)
box((0, 8.88, 2.25), (2.23, 2.27, 0.78), blue, 0.15)
box((0, 9.09, 2.93), (1.63, 1.16, 1.08), blue, 0.09)
box((0, 2.386, 1.3), (2.16, 0.24, 0.94), blue, 0.07)
box((0, 2.282, 1.77), (2.23, 0.21, 0.17), az, 0.017)
for d in [-1, 1]:
    for y in (3.25, 8.67):
        wheels(d * 1.64, y, 1.055, 0.92, d, True)
        box((d * 1.72, y, 2.124), (0.98, 2.33, 0.172), blue, 0.07)
        for j in [-0.18, 0.18]:
            box((d * 1.69 + j, y - 1.151, 2.14), (0.29, 0.098, 0.147), white, 0.018)
    for z in [0.73, 1.06, 1.39, 1.72]:
        box((d * 2.02, 5.18, z), (0.28, 1.04, 0.065), tin, 0.012)
    for y in (4.12, 5.56, 7.21, 9.42):
        cyl((d * 1.93, y, 2.02), (d * 1.93, y, 2.99), 0.035, black)
    for z in (2.49, 2.99):
        cyl((d * 1.93, 4.12, z), (d * 1.93, 9.42, z), 0.038, coal)
    for k in range(9):
        box((d * 1.93, 6.72, 0.95 + k * 0.085), (0.07, 1.56, 0.056), dark, 0.01)
box((0, 4.24, 2.31), (2.35, 1.98, 0.53), coal, 0.09)
box((0, 4.24, 3.13), (2.28, 1.96, 1.34), glass, 0.075)
box((0, 4.24, 3.87), (2.53, 2.14, 0.18), black, 0.048)
for d in (-1, 1):
    for y in [3.31, 4.7, 5.17]:
        box((d * 1.13, y, 3.12), (0.079, 0.091, 1.58), black, 0.02)
    box((d * 1.25, 3.23, 3.2), (0.17, 0.13, 0.41), coal, 0.037)
    cyl((d * 0.94, 3.98, 3.96), (d * 0.94, 3.98, 4.128), 0.09, amber)
arm = parent = empty("boom")
box((0, -2.56, 0), (1.08, 5.8, 0.78), coal, 0.083)
box((0, -2.56, 0.38), (0.87, 5.8, 0.09), black, 0.02)
for d in [-1, 1]:
    cyl((0.49 * d, 0, 0), (0.667 * d, 0, 0), 0.263, tin)
    cyl((0.54 * d, -0.21, 0.288), (0.54 * d, -5.16, 0.288), 0.052, black)
extension = parent = empty("telescopic")
box((0, -0.5, 0), (0.79, 1, 0.53), black, 0.034)
pistons = parent = empty("hydraulic")
for d in (-1, 1):
    cyl((d * 0.693, 0, 0), (d * 0.693, 0, 0.64), 0.168, coal)
    cyl((d * 0.693, 0, 0.61), (d * 0.693, 0, 1), 0.102, rim)
truck = parent = empty("truck")
box((0, 0, 1.239), (12.35, 2.51, 0.184), coal, 0.025)
box((0, 0, 1.013), (12.15, 1.33, 0.37), black, 0.045)
box((5.82, 0, 0.787), (5.93, 1.41, 0.47), coal, 0.04)
box((-6.1, 0, 0.727), (0.19, 2.43, 0.97), black, 0.03)
for d in [-1, 1]:
    for x in (-5.19, -3.97, -2.75, 3.49, 4.77, 8.11):
        wheels(x, d * 0.998, 0.542, 0.427, d)
    for x in [-5.42, -4.31, -3.2, -2.09, -0.98, 0.13, 1.24, 2.35, 3.46, 4.57, 5.68]:
        box((x, 1.261 * d, 1.23), (0.526, 0.023, 0.066), white)
        box((x + 0.53, 1.261 * d, 1.23), (0.519, 0.023, 0.066), red)
    box((0.16, d * 1.055, 0.65), (4.07, 0.334, 0.649), tin, 0.06)
    for x in [-1.47, 1.79]:
        box((x, d * 1.067, 0.65), (0.126, 0.356, 0.648), coal, 0.023)
    for z in [0.53, 0.79]:
        box((0.19, d * 1.247, z), (4.27, 0.064, 0.1), rim, 0.018)
    box((6.4, d * 0.977, 0.717), (1.926, 0.421, 0.774), blue, 0.084)
    for h in [0.46, 0.72, 0.98]:
        box((7.12, d * 1.179, h), (0.47, 0.09, 0.066), black, 0.026)
    box((8.963, d * 0.924, 0.674), (0.52, 0.598, 0.765), blue, 0.09)
    for z in (0.69, 0.834):
        box((9.23, d * 0.94, z), (0.071, 0.42, 0.102), white, 0.022)
    box((8.86, d * 1.039, 2.92), (0.13, 0.72, 0.059), coal, 0.022)
    box((8.851, d * 1.413, 2.58), (0.216, 0.169, 0.559), black, 0.06)
    box((8.8, d * 1.447, 2.61), (0.191, 0.16, 0.48), blue, 0.056)
box((7.854, 0, 1.62), (2.681, 2.47, 1.021), blue, 0.12)
box((7.79, 0, 2.554), (2.55, 2.424, 1.021), glass, 0.126, (0, -0.122, 0))
box((7.73, 0, 3.1), (2.605, 2.519, 0.216), blue, 0.107)
box((7.58, 0, 3.34), (2.35, 2.456, 0.69), blue, 0.209)
box((7.25, 0, 3.64), (1.69, 2.45, 0.444), blue, 0.212)
box((7.165, 0, 3.836), (0.876, 1.24, 0.064), az, 0.031)
box((6.867, 0, 2.488), (0.846, 2.476, 2.35), blue, 0.088)
for d in [-1, 1]:
    box((6.383, d * 1.158, 2.655), (0.37, 0.133, 2.377), blue, 0.036)
    box((7.374, d * 1.203, 2.55), (0.109, 0.062, 0.957), black, 0.016)
    box((9.024, d * 1.171, 2.55), (0.094, 0.064, 0.931), black, 0.023, (0, -0.122, 0))
    box((7.66, d * 1.244, 1.923), (0.235, 0.042, 0.077), black, 0.012)
    box((8.583, d * 1.185, 3.215), (0.118, 0.126, 0.058), amber, 0.012)
box((9.187, 0, 1.23), (0.146, 1.688, 1.451), black, 0.057)
for j in range(9):
    box((9.267, 0, 0.58 + 0.151 * j), (0.04, 1.535, 0.066), coal, 0.014)
box((9.26, 0, 1.645), (0.062, 1.62, 0.072), rim, 0.024)
box((9.08, 0, 0.351), (0.456, 2.417, 0.158), coal, 0.044)
text(BRAND, (8.151, -1.245, 1.595), 0.329, white)
parent = None
world = s.world = b.data.worlds.new("studio")
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
bg.inputs[0].default_value = (0.872, 0.911, 1, 1)
bg.inputs[1].default_value = 0.68


def area(pos, t, power, size):
    li = b.data.lights.new("soft", "AREA")
    li.energy = power
    li.shape = "DISK"
    li.size = size
    o = b.data.objects.new("light", li)
    s.collection.objects.link(o)
    o.location = pos
    o.rotation_euler = (V(t) - V(pos)).to_track_quat("-Z", "Y").to_euler()


area((-8, -8, 16), (0, 0, 2), 3900, 8)
area((9, 6, 12), (0, 0, 1), 4200, 6)
area((9, -14, 8), (0, 0, 1), 1150, 8)


# Soft contact shading extends down to the studio floor.
def shade(p, w, h, op):
    global parent
    m = b.data.materials.new("shade")
    m.use_nodes = True
    n = m.node_tree.nodes
    l = m.node_tree.links
    n.clear()

    def node(t):
        return n.new(t)

    coord = node("ShaderNodeTexCoord")
    v = node("ShaderNodeVectorMath")
    v.operation = "DISTANCE"
    v.inputs[1].default_value = (0.5, 0.5, 0.5)
    l.new(coord.outputs["Generated"], v.inputs[0])
    ramp = node("ShaderNodeMapRange")
    ramp.inputs[1].default_value = 0.08
    ramp.inputs[2].default_value = 0.5
    ramp.inputs[3].default_value = op
    ramp.inputs[4].default_value = 0
    ramp.interpolation_type = "SMOOTHERSTEP"
    l.new(v.outputs["Value"], ramp.inputs[0])
    mix = node("ShaderNodeMixShader")
    l.new(ramp.outputs[0], mix.inputs[0])
    l.new(node("ShaderNodeBsdfTransparent").outputs[0], mix.inputs[1])
    emit = node("ShaderNodeEmission")
    emit.inputs[0].default_value = (0.001, 0.002, 0.006, 1)
    l.new(emit.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], node("ShaderNodeOutputMaterial").inputs[0])
    o = mesh(
        "shadow", [(-w, -h, 0), (w, -h, 0), (w, h, 0), (-w, h, 0)], [(0, 1, 2, 3)], m
    )
    o.location = p
    o.visible_shadow = False


parent = base
shade((0, 6, 0.008), 4.3, 7, 0.55)
for y in (3.27, 8.63):
    shade((0, y, 0.017), 4.2, 1.32, 0.65)
parent = truck
shade((1.36, 0, 0.008), 12.04, 2.41, 0.64)
for x in [-4.03, 4.18, 8.11]:
    shade((x, 0, 0.02), 2.75, 2.5, 0.69)
parent = None
cam = b.data.cameras.new("follow")
co = b.data.objects.new("camera", cam)
s.collection.objects.link(co)
s.camera = co
cam.type = "ORTHO"
cam.clip_end = 300
s.render.engine = "CYCLES"
s.cycles.samples = 16
s.cycles.use_denoising = False
s.cycles.max_bounces = 2
s.cycles.diffuse_bounces = 1
s.cycles.glossy_bounces = 1
s.cycles.transparent_max_bounces = 5
s.render.film_transparent = True
s.render.use_persistent_data = True
s.render.resolution_x = 1152
s.render.resolution_y = 648
s.render.resolution_percentage = 100
s.render.image_settings.file_format = "WEBP"
s.render.image_settings.quality = 84
s.render.image_settings.color_mode = "RGBA"
s.view_settings.view_transform = "Khronos PBR Neutral"


def ease(x, a, c):
    t = min(1, max(0, (x - a) / (c - a)))
    return t * t * (3 - 2 * t)


def pose(i):
    f = i / 120
    drop = ease(f, 0.389, 0.539)
    release = ease(f, 0.54, 0.65)
    arrive = ease(f, 0.09, 0.39)
    drive = max(0, (f - 0.623) / 0.377) ** 1.45 * 36
    truck.location = (drive + (1 - arrive) * 30, 0, 0)
    h = 4.84 - (4.84 - 1.331) * drop
    cargo.location = (drive, 0, h)
    lift.location = (0, release * 1.43, h + 2.62 + release * 2.66)
    cargo.rotation_euler.z = lift.rotation_euler.z = (-pi * 0.46) * (
        1 - ease(f, 0, 0.3)
    )
    pivot = V((0, 9.08, 3.009))
    top = lift.location + V((0, 0, 1.17))
    arm.location = extension.location = pivot
    arm.rotation_euler = extension.rotation_euler = (
        -math.atan2((top - pivot).z, -(top - pivot).y),
        0,
        0,
    )
    extension.scale.y = (top - pivot).length + 0.22
    pistonTip = pivot + (top - pivot).normalized() * 4.2
    pistons.location = (0, 6.8, 1.43)
    pistons.rotation_euler = (
        (pistonTip - pistons.location).to_track_quat("Z", "Y").to_euler()
    )
    pistons.scale.z = (pistonTip - pistons.location).length
    turn = ease(f, 0.68, 0.997)
    pan = ease(f, 0, 0.34)
    angle = math.radians(-60 * (1 - pan) + 90 * turn)
    alt = math.radians(3 + 3 * pan + 84 * turn)
    cam.ortho_scale = 20.3 + 3.8 * pan - 3.8 * ease(f, 0.53, 0.69) + 31.2 * turn
    target = V((drive + 1.56 * pan, 3.025 * (1 - pan), 4.1 - 1.57 * drop - 0.62 * turn))
    co.location = (
        target + V((sin(angle) * cos(alt), -cos(angle) * cos(alt), sin(alt))) * 58
    )
    co.rotation_euler = (pi / 2 - alt, 0, angle)


# Bake the procedural moves for editing in Blender's timeline.
s.frame_start = 0
s.frame_end = 120
s.render.fps = 30
s.render.filepath = "//frames/"
for i in range(121):
    pose(i)
    for part in (co, truck, cargo, lift, arm, extension, pistons):
        for prop in ("location", "rotation_euler", "scale"):
            part.keyframe_insert(data_path=prop, frame=i)
    cam.keyframe_insert(data_path="ortho_scale", frame=i)
s.frame_set(52)
for area in b.context.screen.areas:
    if area.type == "VIEW_3D":
        area.spaces.active.region_3d.view_perspective = "CAMERA"
        area.spaces.active.overlay.show_overlays = False
b.ops.file.pack_all()
b.ops.wm.save_as_mainfile(filepath=os.path.abspath("Portline.blend"), compress=True)
