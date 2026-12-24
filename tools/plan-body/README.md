# The body on the training plans

Makes `lift/body`. Run in an empty folder with this folder's files copied into it.

    pip install bpy numpy pillow fast-simplification
    B=https://raw.githubusercontent.com/Kevin-Mattheus-Moerman/BodyParts3D/main/assets/BodyParts3D_data/stl
    mkdir stl; cut -f1 parts.tsv | xargs -P 8 -I{} curl -s -o stl/{}.stl $B/{}.stl
    python prep.py                                  # simplifies and groups the muscles
    python render.py front,back,legf,legb 1100 40   # the body, and which muscle each pixel is
    python bake.py plans.json out                   # the pictures, and a mask a plan

`plans.json` is each plan's weekly sets a muscle (`plSets`): write it again when a plan's exercises change,
or its mask lights the wrong muscles. A new plan needs a view in `VIEW` there and in `PL_BD` in the app.

The meshes are BodyParts3D, (c) The Database Center for Life Science, CC Attribution-Share Alike 2.1 Japan.
