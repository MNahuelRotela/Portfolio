"""Reproduce the small portrait assets from the approved original pixel atlas."""
from pathlib import Path
from PIL import Image, ImageDraw

root=Path("public/quest")
atlas=Image.open(root/"nahuel-atlas.webp").convert("RGBA")
assert atlas.size==(1440,256)
out=root/"portraits"
out.mkdir(exist_ok=True)

def portrait(index,left,top):
    # Align the hairline of the different poses to the same 96px canvas.
    cell=atlas.crop((index*160,0,(index+1)*160,256))
    return cell.crop((left,top,left+96,top+96))

faces={
    "idle":portrait(0,32,0),
    "curious":portrait(5,20,0),
    "smile":portrait(8,24,0),
    "concern":portrait(7,25,0),
    "talk-open":portrait(6,10,11),
}
# Derive phoneme poses from exactly the same head, not an adjacent atlas cell.
# Close the open smile using the existing lip colors and narrow the aperture.
open_face=faces["talk-open"]
closed=open_face.copy()
d=ImageDraw.Draw(closed)
d.polygon([(49,57),(53,56),(60,56),(64,55),(64,58),(60,60),(53,60),(49,58)],fill=(109,49,32,255))
d.line([(51,58),(60,58),(63,57)],fill=(61,29,25,255),width=1)
d.line([(53,60),(58,61),(61,60)],fill=(166,85,56,255),width=1)
for y in range(62,65):
    for x in range(49,65):
        closed.putpixel((x,y),open_face.getpixel((x,65)))
faces["talk-closed"]=closed
round_face=closed.copy();d=ImageDraw.Draw(round_face)
d.polygon([(54,57),(60,57),(62,59),(61,62),(54,62),(52,59)],fill=(91,36,26,255))
d.rectangle((55,58,59,59),fill=(234,194,163,255))
d.line([(55,62),(59,62)],fill=(168,78,50,255))
faces["talk-round"]=round_face

for name,img in faces.items():
    img.save(out/(name+".webp"),lossless=True,method=6)
    print(name,(out/(name+".webp")).stat().st_size)
