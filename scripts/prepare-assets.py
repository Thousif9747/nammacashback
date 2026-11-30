from pathlib import Path
from PIL import Image, ImageDraw
import sys

hero_path, products_path = sys.argv[1:]
images = Path("public/images")
images.mkdir(parents=True, exist_ok=True)
with Image.open(hero_path) as hero:
    hero = hero.convert("RGB")
    width, height = hero.size
    target_height = min(height, round(width / 2.65))
    top = round((height - target_height) * 0.40)
    hero = hero.crop((0, top, width, top + target_height))
    hero.thumbnail((1600, 640))
    hero.save(images / "hero.webp", quality=88)
with Image.open(products_path) as sheet:
    sheet = sheet.convert("RGB")
    width, height = sheet.size
    names = ("earbuds", "phone", "watch", "shoes", "headphones", "air-fryer", "laptop", "handbag")
    for i, name in enumerate(names):
        row, col = divmod(i, 4)
        image = sheet.crop((round(col*width/4), round(row*height/2), round((col+1)*width/4), round((row+1)*height/2)))
        image.thumbnail((380, 420))
        image.save(images / (name + ".webp"), quality=87)

for size in (192, 512):
    icon = Image.new("RGB", (size, size), "#0b1f2a")
    draw = ImageDraw.Draw(icon)
    def box(*coords):
        return tuple(round(x * size / 128) for x in coords)
    draw.arc(box(49, 24, 79, 57), 179, 360, fill="#40e4cf", width=round(size*.044))
    draw.polygon([box(40, 45),box(88, 45),box(95, 97),box(33, 97)],fill="#25d5bd")
    draw.line([box(54, 59),box(74, 59)],fill="#0b1f2a",width=round(size*.035))
    draw.line([box(54, 66),box(74, 66)],fill="#0b1f2a",width=round(size*.035))
    draw.arc(box(48, 59, 71, 77), -90, 95, fill="#0b1f2a", width=round(size*.035))
    draw.line([box(58, 77),box(73, 88)],fill="#0b1f2a",width=round(size*.035))
    icon.save(Path("public/icons") / f"icon-{size}.png")
