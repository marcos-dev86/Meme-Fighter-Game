"""Gera os ícones pixel-art 16x16 (ampliados 4x) dos produtos novos da loja em assets/icons/.

Uso (na raiz do projeto):  python3 tools/make_shop_icons.py [pasta_da_folha_de_contato]
Depois rode  python3 tools/gen_icon_registry.py  para registrar os arquivos novos.
Prefixos: it_ = item, ar_ = armadura, bg_ = mochila.
"""
from PIL import Image
import os, sys

OUT = 'assets/icons'
OUTLINE = (34, 24, 44, 255)
PAL = {
  '.': None, 'k': OUTLINE,
  'r': (226, 58, 58, 255), 'R': (150, 30, 44, 255), 'p': (255, 140, 140, 255),
  'o': (244, 148, 40, 255), 'O': (190, 96, 24, 255),
  'y': (252, 212, 64, 255), 'Y': (208, 152, 30, 255), 'w': (255, 244, 170, 255),
  'g': (92, 196, 84, 255), 'G': (46, 128, 60, 255), 'l': (170, 236, 140, 255),
  'b': (70, 140, 232, 255), 'B': (36, 84, 168, 255), 'c': (150, 210, 255, 255),
  'v': (160, 96, 206, 255), 'V': (96, 56, 140, 255),
  'W': (244, 244, 246, 255), 's': (190, 192, 204, 255), 'S': (128, 130, 146, 255), 'D': (78, 80, 96, 255),
  'n': (150, 98, 54, 255), 'N': (96, 60, 34, 255), 't': (222, 178, 120, 255),
  'f': (244, 196, 158, 255), 'u': (250, 236, 200, 255),
  'a': (90, 220, 214, 255), 'A': (30, 140, 160, 255), 'h': (255, 170, 205, 255),
}

def from_ascii(rows):
    rows = list(rows)
    assert len(rows) <= 16, len(rows)
    rows += ['.' * 16] * (16 - len(rows))
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        assert len(row) <= 16, (y, row)
        for x, ch in enumerate(row.ljust(16, '.')):
            c = PAL[ch]
            if c: im.putpixel((x, y), c)
    return im

def outline(im):
    out = im.copy(); px = im.load()
    for y in range(16):
        for x in range(16):
            if px[x, y][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < 16 and 0 <= ny < 16 and px[nx, ny][3] and px[nx, ny] != OUTLINE:
                        out.putpixel((x, y), OUTLINE); break
    return out

ICONS = {}
def icon(name, rows):
    ICONS[name] = outline(from_ascii(rows))

# ───────────── ITENS ─────────────
icon('it_strawberry_basket', [
 "", "......g.g.......", "....rgrgrgr.....", "...rprrrrrrr....", "..rprrrrprrrr...", "..rrrrrrrrrrr...",
 ".nnnnnnnnnnnnn..", ".ntntntntntntn..", ".nNnNnNnNnNnNn..", ".ntntntntntntn..", "..nNnNnNnNnNn...", "..ntntntntntn...", "...nnnnnnnnn...."])
icon('it_chocolate_milk', [
 "", ".......R........", "......R.........", "....WWWWWWW.....", "....WnnnnnW.....", "....WnNnnnWWW...", "....WnnnnnW.W...",
 "....WnNnnnW.W...", "....WnnnnnWWW...", "....WnnnnnW.....", "....WnnnnnW.....", ".....WWWWW....."])
icon('it_stuffed_bread', [
 "", "", ".....tttttt.....", "...ttttttttt....", "..tOttttttOtt...", "..tttttttttttt..", "..gggggggggggg..",
 "..rrrrrrrrrrrr..", "..yyyyyyyyyyyy..", "..ttttttttttt...", "...tttttttttt...", "....OOOOOOOO...."])
icon('it_banana_bunch', [
 "", ".N..N...........", ".yN.yN..........", ".yy.yy..........", ".yyyyyy.........", "..yyyyyy........", "..yyyyyyy.......",
 "...yyyyyyy......", "....yYyyyyy.....", ".....yYyyyyy....", "......YYyyyyN...", ".......YYYYYN..."])
icon('it_golden_mushroom', [
 "", "", ".....yyyyyy.....", "...yyywyyyyyy...", "..yywwyyyyywyy..", "..yyyyyyYyyyyy..", ".yyyyyyyYyyyyyy.",
 ".YYYYYYYYYYYYYY.", "......uuuu......", "......uuuu......", "......uuYu......", ".....uuuYuu....."])
icon('it_royal_honey', [
 "", "....y.y.y.......", "....yyyyy.......", "....nnnnnn......", "...ntttttnn.....", "....YYYYYY......", "...yyyyyyyy.....",
 "..yywyyyyyyy....", "..yywyyyyyyy....", "..yyyyyyyyyy....", "..yyyyOOyyyy....", "..yyyyyyyyyy....", "...YYYYYYYY....."])
icon('it_dark_chocolate', [
 "", "", "..NNNNNNNNNNN...", "..NnnNnnNnnNN...", "..NnnNnnNnnNN...", "..NNNNNNNNNNN...", "..NnnNnnNnnNN...",
 "..NnnNnnNnnNN...", "..NNNNNNNNNNN...", "..sssssssssss...", "..sWsWsWsWsWs...", "..sssssssssss..."])
icon('it_twin_cherries', [
 "", ".........g......", "......GGG.g.....", ".....G...G......", "....G.....G.....", "....G......G....",
 "..rrr.....rrr...", ".rprrr...rprrr..", ".rrrrr...rrrrr..", ".rrrrR...rrrrR..", "..rrR.....rrR..."])
icon('it_fire_pepper', [
 "", "..y.....GG......", "...o...GGg......", "......rrrrr.....", ".....rprrrrr....", ".....rprrrrr....",
 ".....rrrrrrR....", "......rrrrrR....", "......rrrrR.....", ".......rrrR.....", ".......rrR......", "........rR......", "........R......."])
icon('it_iron_pumpkin', [
 "", "", "......GG........", ".....GGG........", "...SSSSGSSSS....", "..SssSSDSSSsS...", ".SssSSSDSSSSSS..",
 ".SsSSSSDSSSSDS..", ".SSSSSSDSSSSDS..", ".SSSSSSDSSSDDS..", "..SSSSSDSSSDS...", "...DSSSDSSDD....", "....DDDDDDDD...."])
icon('it_soup', [
 "", "...W..W...W.....", "..W..W...W......", "", "..OOOOOOOOOOO...", ".OooyoooyoooooO.", ".OoooooooooyooO.",
 "..RRRRRRRRRRRR..", "..rrrrrrrrrrrr..", "..rprrrrrrrrrR..", "...rrrrrrrrrR...", "....RRRRRRRR....", "...RRRRRRRRRR..."])
icon('it_banquet', [
 "", "", "....nnnnnn......", "...ntttttnn.....", "..nttttOtttn....", "..nttttttttn....", "...nnttttnn.....",
 ".....nnnWW......", "......WW.W......", ".WWWWWWWWWWWWW..", "WsgrsssgsssrsssW", ".WsssssssssssW..", "..WWWWWWWWWWW..."])
icon('it_herb_leaf', [
 "", "", ".........gggg...", "......ggglllggg.", "....gglllllllGg.", "...glllllgllGG..", "..gllllgllGG....",
 "..glllgllGG.....", ".gllgllGG.......", ".glglGG.........", "gGgG............"])
icon('it_bone_snack', [
 "", "", "", "..tt......tt....", ".tWWt....tWWt...", ".tWWWttttWWWt...", "..tWWWWWWWWt....",
 ".tWWWttttWWWt...", ".tWWt....tWWt...", "..tt......tt...."])
icon('it_frost_flake', [
 "", ".......cc.......", "..c....cc....c..", "...c...cc...c...", "....c..cc..c....", ".....c.cc.c.....", "......cccc......",
 ".ccccccWWcccccc.", ".ccccccWWcccccc.", "......cccc......", ".....c.cc.c.....", "....c..cc..c....", "...c...cc...c...", "..c....cc....c..", ".......cc......."])
icon('it_cocoa_pot', [
 "", "..W...W...W.....", "...W...W...W....", "..SSSSSSSSSSSS..", ".SnnNnnNnnNnnnS.", "..DDDDDDDDDDDD..",
 ".DDsDDDDDDDDDDD.", ".DDsDDDDDDDDDDD.", ".DDDDDDDDDDDDDD.", "..DDDDDDDDDDDD..", "...DDDDDDDDDD...", "..DD..DD..DD...."])
icon('it_ash_tonic', [
 "", "......nn........", "......ss........", ".....sSSs.......", "......ss........", ".....sssss......", "....sSSSSSs.....",
 "...sSDDDDDSs....", "...sSDoDDoSs....", "...sSDDDoDSs....", "...sSDoDDDSs....", "....sSSSSSs.....", ".....ssssss....."])
icon('it_lantern_oil', [
 "", ".....SSSS.......", "....S....S......", "....SSSSSS......", "...SSyyyySS.....", "...SyywwyyS.....", "...SywwwwyS.....",
 "...SywwwwyS.....", "...SyywwyyS.....", "...SSyyyySS.....", "....SSSSSS......", "....DDDDDD......"])
icon('it_w_shuriken', [
 "", ".......SS.......", ".......Ws.......", "......SWWs......", "......SWWs......", ".SSSSSSWWsssss..", "SWWWWWWDDWWWWWs.",
 "SWWWWWWDDWWWWWs.", ".SSSSSSWWsssss..", "......SWWs......", "......SWWs......", ".......Ws.......", ".......SS......."])
icon('it_focus_tea', [
 "", "...W...W........", "....W...W.......", "..WWWWWWWWWW....", "..WggggggggWWW..", "..WlgggggggW.W..",
 "...WgggggggW.W..", "...WWgggggWWW...", "....WWWWWWW.....", "..sssssssssss..."])
icon('it_deep_breath_tea', [
 "", "....W...W.W....", "...W.W.W...W...", "", "..WWWWWWWWWW....", "..WaaaaaaaaWWW..", "..WcaaaaaaaW.W..",
 "...WaaaaaaaW.W..", "...WWaaaaaWWW...", "....WWWWWWW.....", "..sssssssssss..."])
icon('it_sea_salad', [
 "", "", "...g..gg.g......", "..gllgllgllg....", ".gllGllGllGlg...", ".gGllgllgGllg...", "..bbbbbbbbbbb...",
 "..bcbbbbbbbbB...", "...bbbbbbbbB....", "....BBBBBBB....."])

# ───────────── ARMADURAS ─────────────
icon('ar_rags', [
 "", "..nnn....nnn....", "..nNnnnnnnNn....", "..nnnnnnnnnn....", "..nnyyynnnnn....", ".nnnyyynnnnnn...",
 ".nnnnnnnnrrrn...", ".nnnnnnnnrrrn...", ".nNnnnnnnnnNn...", ".nn.nnnnnn.nn...", ".n..nnNnnn..n...", "....n.nn.n......"])
icon('ar_padded', [
 "", "..ttt....ttt....", "..tttttttttt....", "..tntntntntt....", "..tttttttttt....", "..tntntntntt....",
 "..tttttttttt....", "..tntntntntt....", "..tttttttttt....", "..tntntntntt....", "..tttttttttt....", "...nnnnnnnn....."])
icon('ar_chain', [
 "", "..SSS....SSS....", ".SsSsSSSSsSsS...", ".SsSsSsSsSsSs...", ".sSsSsSsSsSsS...", ".SsSsSsSsSsSs...",
 "..sSsSsSsSsS....", "..SsSsSsSsSs....", "..sSsSsSsSsS....", "..SsSsSsSsSs....", "...sSsSsSsS.....", "....SsSsSs......"])
icon('ar_frost', [
 "", "..ccc....ccc....", "..cWcccccWcc....", "..cccccccccc....", ".ccccbWbcccccc..", ".cccbbWWbbccccc.",
 ".ccccbWbcccccc..", ".ccccccccccccc..", ".cbcccccccccbc..", ".cbccccccccbcc..", "..cbbcccccbbc...", "...cBbcccBbc...."])
icon('ar_ember', [
 "", "..rrr....rrr....", "..rRrrrrrrRr....", "..rrrrrrrrrr....", "..rroyyyyorr....", ".rrroyyyyorrr...",
 ".rrrrooyoorrrr..", ".rrrrrooorrrrr..", ".rRrrrrrrrrrRr..", ".rr.rrrrrr.rr...", ".r.orrRrrro.r...", "...o.rrrr.o....."])
icon('ar_guardian', [
 "", "..YYY....YYY....", ".YyyyYYYYyyyY...", ".YyyyyyyyyyyY...", ".YsssbbbbsssY...", ".YsssbWWbsssY...",
 ".YsssbWWbsssY...", "..YsssbbbssY....", "..YyssssssyY....", "...YyyssyyY.....", "....YyyyyY......", ".....YYYY......."])

icon('ar_scout', [
 "", "..ggg....ggg....", "..gGgggggggG....", "..gggggggggg....", "..gnnnnnnnng....", ".gggnyynnnnggg..",
 ".ggngggggngggg..", ".gGngggggngGgg..", ".gggngggggnggg..", ".gg.nnnnnn.gg...", ".G..gGgggG..G...", "....g.gg.g......"])
icon('ar_pirate', [
 "", "..RRR....RRR....", "..RWRRRRRRWR....", "..RWWRRRRWWR....", "..RRWRyyRWRR....", ".RRRRRRyyRRRRR..",
 ".RRRyRRRRRyRRR..", ".RRRRRRRRRRRRR..", ".RRRyRRRRRyRRR..", ".RRRRRRRRRRRRR..", "..RDDDDDDDDDR...", "...DDDDDDDDD...."])
icon('ar_shell', [
 "", "..hhh....hhh....", "..hphhhhhhph....", "..hhhhhhhhhh....", ".hhWhhWWhhWhhh..", ".hhWhhWWhhWhhh..",
 ".hhhWhWWhWhhhh..", ".hphhWWWWhhphh..", ".hhhhhWWhhhhhh..", "..hphhhhhhphh...", "...hhhphhhhh....", "....hhhhhhh....."])
icon('ar_obsidian', [
 "", "..DDD....DDD....", "..DSDDDDDDSD....", "..DDDDDDDDDD....", "..DDDrDDrDDD....", ".DDDDDrDDrDDDD..",
 ".DSDDDDrrDDDSD..", ".DDDDrDDDDrDDD..", ".DDDDDrDDrDDDD..", ".DSDDDDDDDDSD...", "..DDDSDDDSDD....", "...DDDDDDDDD...."])
icon('ar_shadow', [
 "", "..VVV....VVV....", "..VvVVVVVVvV....", "..VVVVVVVVVV....", "..VVVVWVVVVV....", ".VVVVVVVWVVVVV..",
 ".VvVVVVVVVVvVV..", ".VVVvVVVVvVVVV..", ".VVVVVVVVVVVVV..", ".VvVVVVVVVVvV...", "..V.VVvVVVV.V...", "..V..V.VV.V....."])
icon('ar_lucky', [
 "", "..GGG....GGG....", "..GgGGGGGGgG....", "..GWWGGGGWWG....", "..GGWGyyGWGG....", ".GGGGGyyyyGGGG..",
 ".GGGgGGyyGGgGG..", ".GGGGgGyyGgGGG..", ".GGGGGGyyGGGGG..", ".GgGGGGyyGGGgG..", "..GGGGGGGGGGG...", "...GGGGGGGGG...."])
icon('ar_hound', [
 "", "..ooo....ooo....", "..oOooooooOo....", "..oooooooooo....", "..oonnnnnnoo....", ".oooWnnnnWoooo..",
 ".ooooWWWWooooo..", ".oooWWnnWWoooo..", ".ooooWWWWooooo..", ".oOoooooooooOo..", "..ooonnnnnooo...", "...ooooooooo...."])
icon('ar_royal', [
 "", "..WWW....WWW....", "..WsWWWWWWsW....", "..rrrrrrrrrr....", "..ryrrrrrryr....", ".rrrrrWrrWrrrr..",
 ".rrrrrrrrrrrrr..", ".rRrrWrrWrrRrr..", ".rrrrrrrrrrrrr..", ".rrrrrWrrWrrrr..", "..yyyyyyyyyyy...", "...rrrrrrrrr...."])

# ───────────── MOCHILAS ─────────────
icon('bg_pouch', [
 "", "", "....NNNNNNNN....", "...NnnnnnnnnN...", "..NnnnnnnnnnnN..", "..NnnnnyynnnnN..", "..NnnnnyYnnnnN..",
 "..NNNNNNNNNNNN..", "..NnttttttttnN..", "..NnttttttttnN..", "..NnttttttttnN..", "...NNNNNNNNNN..."])
icon('bg_satchel', [
 "", "......vvvv......", ".....v....v.....", "....v......v....", "...v.NNNNNN.v...", "..v.NnnnnnnN.v..",
 "..vNnnnnnnnnNv..", "..vNnnnyynnnNv..", "..vNnnnyYnnnNv..", "..vNNNNNNNNNNv..", "..vNnttttttnNv..", "...NNNNNNNNNN..."])
icon('bg_hiker', [
 "", "....gggggggg....", "...gGGGGGGGGg...", "..gGggggggggGg..", "..gGgGGGGGGgGg..", "..gGgGnnnnGgGg..",
 "..gGgGnttnGgGg..", "..gGggggggggGg..", "..GGGGGGGGGGGG..", "..NNNNNNNNNNNN..", ".NnNnNnNnNnNnN..", "..NNNNNNNNNNNN.."])
icon('bg_merchant', [
 "", "....bbbbbbbb....", "...bBBBBBBBBb...", "..bBbbbbbbbbBb..", "..bBbbyyyybbBb..", "..bBbyYYYYybBb..",
 "..bBbyYwwYybBb..", "..bBbbyyyybbBb..", "..bBbbbbbbbbBb..", "..BBBBBBBBBBBB..", "..bBBbbbbbbBBb..", "...BBBBBBBBBB..."])

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name, im in ICONS.items():
        im.resize((64, 64), Image.NEAREST).save(os.path.join(OUT, name + '.png'))
    print(len(ICONS), 'ícones novos')
    if len(sys.argv) > 1:
        cols = 8
        rows = (len(ICONS) + cols - 1) // cols
        sheet = Image.new('RGBA', (cols * 136, rows * 136), (60, 70, 90, 255))
        for i, (name, im) in enumerate(ICONS.items()):
            sheet.alpha_composite(im.resize((128, 128), Image.NEAREST), ((i % cols) * 136 + 4, (i // cols) * 136 + 4))
        sheet.save(os.path.join(sys.argv[1], 'icones_loja.png'))
