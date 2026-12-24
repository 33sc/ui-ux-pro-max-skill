"""Generate the Meadzy wordmark, monogram and favicon as SVG from Anton (SIL OFL).

Run:  python3 scripts/brand.py   (needs: pip install fonttools brotli)
Writes src/brand/*.svg. The site embeds these files at build time.
"""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
font = TTFont(ROOT / "src/fonts/anton.woff2")
gs = font.getGlyphSet()
cmap = font.getBestCmap()
UPM = font["head"].unitsPerEm
OUT = ROOT / "src/brand"; OUT.mkdir(exist_ok=True)

from fontTools.pens.transformPen import TransformPen

CAP = 1460  # Anton cap height region used for layout (font units)

def glyph(ch, dx=0, scale=1.0):
    """SVG path for a glyph in screen coordinates (y down), baseline at y=CAP*scale."""
    g = gs[cmap[ord(ch)]]
    bp = BoundsPen(gs); g.draw(bp)
    pen = SVGPathPen(gs)
    g.draw(TransformPen(pen, (scale, 0, 0, -scale, dx, CAP * scale)))
    return pen.getCommands(), g.width * scale, bp.bounds

def wordmark():
    track = -26
    x = 0; paths = []; zbox = None
    for ch in "MEADZY":
        d, adv, b = glyph(ch, dx=x)
        if ch == "Z":
            zbox = (x + b[0], CAP - b[3], x + b[2], CAP - b[1])
            paths.append(f'<path mask="url(#mz-cut)" d="{d}"/>')
        else:
            paths.append(f'<path d="{d}"/>')
        x += adv + track
    w = x - track
    l, t, r_, btm = zbox
    # a fine groove cut through the Z, parallel to its diagonal
    # line along the centre of the Z diagonal, extended past the glyph
    x1, y1, x2, y2 = l + 110, btm - 215, r_ - 110, t + 215
    dx, dy = x2 - x1, y2 - y1; L = (dx * dx + dy * dy) ** 0.5; e = -40
    cut = (f'<mask id="mz-cut" maskUnits="userSpaceOnUse" x="{l-10:.0f}" y="{t-10:.0f}" width="{r_-l+20:.0f}" height="{btm-t+20:.0f}">'
           f'<rect x="{l-10:.0f}" y="{t-10:.0f}" width="{r_-l+20:.0f}" height="{btm-t+20:.0f}" fill="#fff"/>'
           f'<line x1="{x1-dx/L*e:.0f}" y1="{y1-dy/L*e:.0f}" x2="{x2+dx/L*e:.0f}" y2="{y2+dy/L*e:.0f}" stroke="#000" stroke-width="30" stroke-linecap="round"/></mask>')
    R = 175; cx = w + 45 + R; cy = CAP - R
    disc = (f'<g transform="translate({cx:.0f} {cy:.0f})"><circle r="{R}"/>'
            f'<circle r="{R*.7:.0f}" fill="none" stroke="var(--mz-groove,#101010)" stroke-width="10" opacity=".5"/>'
            f'<circle r="{R*.4:.0f}" fill="var(--mz-label,#FF573D)"/>'
            f'<circle r="{R*.1:.0f}" fill="var(--mz-groove,#101010)"/></g>')
    top = 0
    vbw = cx + R + 10
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 {top-10} {vbw:.0f} {CAP+20}" fill="currentColor" role="img" aria-label="Meadzy">'
            f'<defs>{cut}</defs>{"".join(paths)}{disc}</svg>')

def monogram():
    """MZ set inside a record label, for avatars, favicons and booth branding."""
    dm, wm, bm = glyph("M")
    dz, wz, bz = glyph("Z", dx=wm - 40)
    tw = wm - 40 + bz[2]
    R = 1000
    s = (R * 0.9) / max(tw, CAP)
    grooves = "".join(f'<circle r="{R*f:.0f}" fill="none" stroke="var(--mz-ink,#F5F0E7)" stroke-opacity=".16" stroke-width="12"/>' for f in (0.95, 0.89, 0.83, 0.77))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-R} {-R} {2*R} {2*R}" role="img" aria-label="Meadzy">'
            f'<circle r="{R}" fill="var(--mz-bg,#101010)"/>{grooves}'
            f'<circle r="{R*0.7:.0f}" fill="var(--mz-label,#FF573D)"/>'
            f'<g fill="var(--mz-bg,#101010)" transform="scale({s:.4f}) translate({-tw/2:.0f} {-CAP/2:.0f})"><path d="{dm}"/><path d="{dz}"/></g></svg>')

(OUT / "wordmark.svg").write_text(wordmark())
mono = monogram()
(OUT / "monogram.svg").write_text(mono)
(OUT / "favicon.svg").write_text(mono.replace("var(--mz-bg, #101010)", "#101010").replace("var(--mz-label, #FF573D)", "#FF573D").replace("var(--mz-ink, #F5F0E7)", "#F5F0E7"))
print("wrote", [p.name for p in OUT.iterdir()])
