# /// script
# requires-python = ">=3.10"
# dependencies = ["fonttools>=4.50", "brotli>=1.1"]
# ///
"""Makes the fonts in src/fonts smaller by removing their hinting, which Chrome,
Edge, Firefox and Safari hardly use anymore. Every character and glyph stays.

Run by hand after changing a font, never in the build. uv installs the packages
from the block above:
    npm run fonts

The originals come from the @fontsource packages. Raleway has the Reserved Font
Name "Raleway" in its license (SIL OFL), so a changed copy must not be called
Raleway inside the file. The CSS may still use the name.
"""

from pathlib import Path

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "node_modules" / "@fontsource"
TARGET = ROOT / "src" / "fonts"

# Source file, target file, new family name or None to keep it.
FONTS = [
    ("instrument-serif/files/instrument-serif-latin-400-normal.woff2",
     "instrument-serif-400.woff2", None),
    ("raleway/files/raleway-latin-300-normal.woff2",
     "sans-300.woff2", "DD Sans"),
    ("raleway/files/raleway-latin-400-normal.woff2",
     "sans-400.woff2", "DD Sans"),
]


def rename(font: TTFont, family: str) -> None:
    """Replaces the family name in every name record but the copyright and
    license, also without spaces as in the PostScript name RalewayThin-Light."""
    old = font["name"].getBestFamilyName()
    for record in font["name"].names:
        if record.nameID in (0, 13, 14):
            continue
        text = record.toUnicode().replace(old, family)
        record.string = text.replace(old.replace(" ", ""), family.replace(" ", ""))


for source, target, family in FONTS:
    options = Options()
    options.flavor = "woff2"
    options.hinting = False
    options.notdef_outline = True  # The box for a missing character.
    options.layout_features = ["*"]  # Keeps lnum for font-variant-numeric.
    options.name_IDs = ["*"]  # Keeps the copyright and the license.
    options.name_languages = ["*"]

    # Keeps the date of the original, so an unchanged font gives the same file.
    font = TTFont(SOURCE / source, recalcTimestamp=False)
    subsetter = Subsetter(options)
    subsetter.populate(glyphs=font.getGlyphOrder())  # All of them.
    subsetter.subset(font)
    if family:
        rename(font, family)
    font.flavor = "woff2"
    font.save(TARGET / target)
    print(f"{target}: {(TARGET / target).stat().st_size} bytes")
