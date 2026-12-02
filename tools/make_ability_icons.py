"""Gera os 23 ícones de habilidades (ab_*) em assets/icons/ (PNG RGBA 64x64, nearest).

Uso (na raiz do projeto):  python3 tools/make_ability_icons.py [pasta_saida] [folha_contato.png]
- Comuns: grade 16x16 ampliada 4x.  - Supremas: grade 32x32 ampliada 2x.
Paleta e contorno copiados de tools/make_icons.py. Depois rode tools/gen_icon_registry.py.
"""
from PIL import Image, ImageDraw
import math, os, sys

OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets/icons'
SHEET = sys.argv[2] if len(sys.argv) > 2 else None
OUTLINE = (34, 24, 44, 255)

PAL = {
  '.': None,
  'k': OUTLINE,
  'r': (226, 58, 58, 255), 'R': (150, 30, 44, 255), 'p': (255, 140, 140, 255),
  'o': (244, 148, 40, 255), 'O': (190, 96, 24, 255),
  'y': (252, 212, 64, 255), 'Y': (208, 152, 30, 255), 'w': (255, 244, 170, 255),
  'g': (92, 196, 84, 255), 'G': (46, 128, 60, 255), 'l': (170, 236, 140, 255),
  'b': (70, 140, 232, 255), 'B': (36, 84, 168, 255), 'c': (150, 210, 255, 255),
  'v': (160, 96, 206, 255), 'V': (96, 56, 140, 255),
  'W': (244, 244, 246, 255), 's': (190, 192, 204, 255), 'S': (128, 130, 146, 255), 'D': (78, 80, 96, 255),
  'n': (150, 98, 54, 255), 'N': (96, 60, 34, 255), 't': (222, 178, 120, 255),
  'f': (244, 196, 158, 255),
  # extras só deste script (tons de verde-orc / cinza / ferro mais escuros)
  'H': (28, 84, 48, 255),      # verde bem escuro
  'd': (52, 54, 68, 255),      # ferro escuro
  'q': (110, 22, 34, 255),     # vinho escuro
}

class Img:
    """Grade pequena RGBA com helpers de desenho sem anti-aliasing."""
    def __init__(self, size):
        self.n = size
        self.im = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)
    def col(self, c):
        return PAL[c] if isinstance(c, str) else c
    def px(self, x, y, c):
        if 0 <= x < self.n and 0 <= y < self.n:
            v = self.col(c)
            if v: self.im.putpixel((x, y), v)
    def line(self, x0, y0, x1, y1, c):
        self.d.line([x0, y0, x1, y1], fill=self.col(c))
    def rect(self, x0, y0, x1, y1, c):
        self.d.rectangle([x0, y0, x1, y1], fill=self.col(c))
    def ellipse(self, x0, y0, x1, y1, fill=None, ring=None):
        self.d.ellipse([x0, y0, x1, y1], fill=self.col(fill) if fill else None,
                       outline=self.col(ring) if ring else None)
    def poly(self, pts, c):
        self.d.polygon(pts, fill=self.col(c))
    def ascii(self, rows, ox=0, oy=0):
        for r in rows:
            assert len(r) == len(rows[0]), (len(r), len(rows[0]), r)
        for y, row in enumerate(rows):
            for x, ch in enumerate(row):
                if ch in PAL and PAL[ch]:
                    self.px(ox + x, oy + y, ch)
        return self
    def erase(self, x, y):
        if 0 <= x < self.n and 0 <= y < self.n:
            self.im.putpixel((x, y), (0, 0, 0, 0))
    def outlined(self):
        """Contorno escuro de 1px ao redor de tudo (como make_icons.outline)."""
        out = self.im.copy(); px = self.im.load(); n = self.n
        for y in range(n):
            for x in range(n):
                if px[x, y][3] == 0:
                    for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                        nx, ny = x+dx, y+dy
                        if 0 <= nx < n and 0 <= ny < n and px[nx, ny][3] and px[nx, ny] != OUTLINE:
                            out.putpixel((x, y), OUTLINE); break
        return out

def starburst(g, cx, cy, r_out, r_in, spikes, c, rot=0.0):
    pts = []
    for i in range(spikes * 2):
        a = rot + math.pi * i / spikes
        r = r_out if i % 2 == 0 else r_in
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    g.poly(pts, c)

ICONS = {}
def reg(name, g):
    assert g.n in (16, 32)
    ICONS[name] = g.outlined().resize((64, 64), Image.NEAREST)  # 16 -> 4x, 32 -> 2x


# ============================================================ 1. soco certeiro
def soco_certeiro():
    g = Img(16)
    starburst(g, 7.5, 7.0, 8.6, 5.4, 8, 'y', rot=0)
    starburst(g, 7.5, 7.0, 6.6, 4.6, 8, 'w', rot=math.pi / 8)
    g.ascii([
     "...oo.oo.oo.oo..",
     "..ooorooRooRoor.",
     "..orrRrrRrrRrrR.",
     "..orrRrrRrrRrrR.",
     "..RRRRRRRRRRRRR.",
     "..rooooooorrrrR.",
     "..roowoooorrrRR.",
     "..rroooooorrrR..",
     "...rrrrrrrrrRR..",
     "...WWWWWWWWWW...",
     "...ssssssssss...",
    ], 0, 3)
    reg('ab_soco_certeiro', g)

# ============================================================ 2. pé de madrugada
def pe_madrugada():
    g = Img(16)
    g.ascii([           # lua crescente (atrás)
     "..yyyyy.",
     ".yyyyy..",
     "yyyy....",
     "yyyy....",
     "yyyy....",
     ".yyyyy..",
     "..yyyyy.",
    ], 8, 0)
    g.ascii([
     "................",
     "................",
     "................",
     "..W.............",
     ".WWW.BBBBB......",
     "WWWWWbbbbb......",
     ".WWWWbbWbb......",
     "..WWsbbbWbb.....",
     "....sbbbbWbbb...",
     ".c..bbbbbbbbbb..",
     "cc.bbbbbbbbbbbb.",
     "...WWWWWWWWWWWW.",
     ".c.ssssssssssSS.",
     "................",
     "................",
     "................",
    ])
    reg('ab_pe_madrugada', g)

# ============================================================ 3. casca grossa
def casca_grossa():
    g = Img(16)
    g.ascii([
     "................",
     "..GGGGGGGGGGGG..",
     ".GsggggggkgggsG.",
     ".GgllggggkkgggG.",
     ".GgllgggkkggggG.",
     ".GgggggggkgggGG.",
     ".GgggggggkkggGG.",
     ".GggggggggkggGG.",
     ".GggggggkkgggGG.",
     "..GgggggkggggG..",
     "..GsgggggggsGG..",
     "...GgggggggGG...",
     "....GGggggGG....",
     ".....GGGGGG.....",
     "................",
     "................",
    ])
    reg('ab_casca_grossa', g)

# ============================================================ 4. costas largas
def costas_largas():
    g = Img(16)
    g.ascii([
     "................",
     "....nnnnnnnn....",
     "..nnnnnnnnnnnn..",
     ".nnggtnnnnnggnnN",
     ".nnggnnnnnnggnnN",
     ".NnggnttttnggnNN",
     ".NnyyntNNtnyynNN",
     ".NnggnttttnggnNN",
     ".NNggNNNNNNggNNN",
     "..NNNNNNNNNNNN..",
     "..........SSS...",
     ".........S...S..",
     ".........DDDDD..",
     "........DDsDDDD.",
     "........DDDDDDD.",
     "................",
    ])
    reg('ab_costas_largas', g)

# ============================================================ 7. combo
def combo():
    g = Img(16)
    def chev(apex, h, c, c2):
        for i in range(h + 1):
            for sx in (-1, 1):
                x = 8 + sx * i
                g.px(x, apex + i, c)
                g.px(x, apex + i + 1, c2)
    chev(8, 5, 'o', 'O')
    chev(5, 4, 'y', 'Y')
    chev(2, 3, 'w', 'y')
    # faíscas
    for (cx, cy) in ((13, 2), (2, 4)):
        g.px(cx, cy, 'w'); g.px(cx + 1, cy, 'y'); g.px(cx - 1, cy, 'y'); g.px(cx, cy + 1, 'y'); g.px(cx, cy - 1, 'y')
    reg('ab_combo', g)

# ============================================================ 8. crosshair
def crosshair():
    g = Img(16)
    for y in range(16):
        for x in range(16):
            d = math.hypot(x - 7.5, y - 7.5)
            if 3.9 <= d <= 5.9:
                g.px(x, y, 'r')
    for x in (7, 8):
        for y in list(range(0, 6)) + list(range(10, 16)):
            g.px(x, y, 'W')
    for y in (7, 8):
        for x in list(range(0, 6)) + list(range(10, 16)):
            g.px(x, y, 'W')
    g.rect(7, 7, 8, 8, 'r')
    reg('ab_crosshair', g)


def notebook():
    g = Img(16)
    g.ascii([
     "................",
     "..RRRRRRRRRR....",
     ".SrrrrrrrrrrR...",
     "ssrwwwwwwwwrR...",
     ".SrwNwNwNwwrR...",
     "ssrwNwNwNwNrR...",
     ".SrwNwNwNwNrR...",
     "ssrwNwNwNwwrR...",
     ".SrwwwwwwwwrR...",
     "ssrwNwNwwwwrR...",
     ".SrwNwNwwwwrR...",
     "ssrwNwNwwwwrR...",
     ".SrwwwwwwwwrR...",
     "..rrrrrrrrrrR...",
     "..RRRRRRRRRR....",
     "................",
    ])
    # lapiseira vertical (frente, à direita)
    g.ascii([
     "pp",
     "pp",
     "ss",
     "yY",
     "yY",
     "yY",
     "yY",
     "yY",
     "yY",
     "yY",
     "tY",
     ".k",
    ], 12, 1)
    reg('ab_notebook', g)

def club():
    g = Img(16)
    # cabo diagonal
    for k in range(9):
        x, y = 2 + k, 14 - k
        g.px(x, y, 'n'); g.px(x + 1, y, 'n'); g.px(x, y - 1, 'N'); g.px(x + 1, y - 1, 'n')
    for (x, y) in ((1, 14), (1, 13), (2, 15), (3, 15)):
        g.px(x, y, 'N')
    # cabeça
    g.ellipse(7, 1, 14, 8, fill='n')
    g.ascii([
     "ttt...",
     "tt....",
     "t.....",
    ], 8, 2)
    for (x, y) in ((13, 6), (13, 7), (12, 8), (11, 8), (10, 8), (9, 8), (14, 5), (14, 6), (14, 7), (13, 8)):
        g.px(x, y, 'N')
    # espetos de ferro
    for (x, y) in ((10, 0), (11, 0), (6, 3), (6, 4), (15, 3), (15, 4), (13, 9), (14, 9), (7, 7), (8, 9), (12, 1), (9, 0)):
        pass
    g.px(10, 0, 's'); g.px(11, 0, 's')
    g.px(6, 3, 's'); g.px(6, 4, 'S')
    g.px(15, 3, 's'); g.px(15, 4, 'S')
    g.px(13, 9, 'S'); g.px(14, 9, 'S')
    g.px(7, 7, 'S'); g.px(7, 8, 'S')
    # pregos na cabeça
    g.px(10, 4, 'S'); g.px(12, 5, 'S'); g.px(9, 6, 'S')
    reg('ab_club', g)

def pot():
    g = Img(16)
    g.ascii([
     "....W...W.......",
     ".....W...W......",
     "......ssss......",
     "....DDDDDDDD....",
     "..DDsDDDDDDDDD..",
     ".SSSSSSSSSSSSSS.",
     "..DDDDDDDDDDDD..",
     "dDDsDDDDDDDDDDDd",
     "dDDsDDDDDDDDDDdd",
     ".DDsDDDDDDDDDdd.",
     ".DDDDDDDDDDDddd.",
     "..DDDDDDDDDddd..",
     "...dddddddddd...",
     "................",
     "................",
     "................",
    ])
    reg('ab_pot', g)

def soup():
    g = Img(16)
    # vapor
    for (x, y) in ((4, 0), (4, 1), (5, 2), (5, 3), (4, 4), (8, 1), (8, 2), (9, 3), (9, 4)):
        g.px(x, y, 'W')
    # colher
    for k in range(8):
        g.px(14 - k, 3 + k, 's'); g.px(15 - k, 3 + k, 'S')
    g.rect(13, 0, 14, 2, 's'); g.px(15, 1, 'S'); g.px(15, 2, 'S')
    g.ascii([
     "................",
     "................",
     "................",
     "................",
     "................",
     "...ooooooooo....",
     "..oyyyooyyyoo...",
     ".OoooyooooooOO..",
     ".rrrrrrrrrrrrr..",
     ".rppprrrrrrrrR..",
     "..rrrrrrrrrrR...",
     "...RrrrrrrRR....",
     "....RRRRRR......",
     "...RRRRRRRR.....",
     "................",
     "................",
    ])
    reg('ab_soup', g)

def boot_march():
    g = Img(16)
    g.ascii([
     "................",
     "................",
     "................",
     "................",
     "..ssssss........",
     "..SSSSSSD.......",
     "..SSWSSSD.......",
     "..SSSWSSD.......",
     "..SSWSSSD.......",
     "..SSSSSSSSSS....",
     "..SsSSSSSSSSSD..",
     ".SSSSSSSSSSSSSD.",
     ".dddddddddddddd.",
     ".DDDDDDDDDDDDDD.",
     "................",
     "................",
    ])
    for i, c in enumerate(('y', 'o', 'O')):
        x0 = 5 + 3 * i
        for (dx, dy) in ((0, 0), (1, 0), (1, 1), (2, 1), (0, 2), (1, 2)):
            g.px(x0 + dx, 0 + dy + 1, c)
    reg('ab_boot_march', g)

def fury():
    g = Img(16)
    starburst(g, 7.5, 8.0, 9.2, 6.4, 10, 'R', rot=-math.pi / 2)
    starburst(g, 7.5, 8.0, 8.0, 6.0, 10, 'r', rot=-math.pi / 2 + math.pi / 10)
    g.ascii([
     "................",
     "................",
     "................",
     "....gggggggg....",
     "...gllgggggGg...",
     "..gggggggggggg..",
     ".gggHHgggHHgggg.",
     ".ggggHyggyHggGg.",
     "..gggggGGggggG..",
     "..ggggggggggGG..",
     "...gWgGggGgWG...",
     "...gWggggggWG...",
     "....GgggggGG....",
     ".....GGGGGG.....",
     "................",
     "................",
    ])
    reg('ab_fury', g)

def sup_trofeu():
    g = Img(32)
    # raios de combo atrás
    starburst(g, 16, 14, 15.5, 9, 12, 'R', rot=0.1)
    starburst(g, 16, 14, 13, 8, 12, 'O', rot=0.35)
    # copa dourada
    g.poly([(8, 5), (24, 5), (22, 14), (19, 19), (13, 19), (10, 14)], 'Y')
    g.poly([(9, 6), (23, 6), (21, 14), (18, 18), (14, 18), (11, 14)], 'y')
    g.rect(10, 7, 12, 13, 'w')
    g.rect(13, 7, 14, 11, 'w')
    g.rect(19, 8, 22, 14, 'o')
    # alças
    g.ellipse(3, 6, 10, 14, ring='Y'); g.ellipse(22, 6, 29, 14, ring='Y')
    # haste e base
    g.rect(14, 19, 18, 23, 'Y'); g.rect(15, 19, 16, 23, 'y')
    g.rect(10, 23, 22, 26, 'N'); g.rect(11, 23, 21, 24, 'n')
    g.rect(8, 26, 24, 29, 'N'); g.rect(9, 26, 23, 27, 'n')
    g.rect(13, 25, 19, 25, 'y')
    # relâmpago de combo na copa
    g.poly([(17, 6), (13, 12), (16, 12), (14, 18), (20, 10), (17, 10), (19, 6)], 'r')
    g.poly([(17, 7), (14, 12), (17, 12), (15, 16), (19, 10), (16, 10), (18, 7)], 'p')
    # estrelas de impacto
    starburst(g, 5, 22, 4.5, 1.8, 4, 'w'); starburst(g, 27, 21, 4.5, 1.8, 4, 'w')
    starburst(g, 5, 22, 3, 1.2, 4, 'r', rot=0.78); starburst(g, 27, 21, 3, 1.2, 4, 'r', rot=0.78)
    reg('ab_sup_trofeu_revanche', g)

def sup_ordem():
    g = Img(32)
    # bandeira cinza rasgada ao fundo
    g.poly([(2, 3), (15, 3), (15, 9), (12, 11), (14, 15), (2, 15)], 'S')
    g.poly([(3, 4), (14, 4), (14, 8), (11, 10), (12, 13), (3, 13)], 's')
    g.line(5, 6, 11, 11, 'D'); g.line(11, 6, 5, 11, 'D')
    # corrente partida (elos)
    for (x, y) in [(2, 20), (6, 22), (22, 22), (26, 20), (29, 17)]:
        g.ellipse(x, y, x + 4, y + 3, ring='D')
        g.ellipse(x + 1, y + 1, x + 3, y + 2, ring='S')
    # estilhaços
    for (x, y) in [(19, 4), (24, 7), (27, 11), (9, 26), (22, 27), (14, 29)]:
        g.poly([(x, y), (x + 3, y + 1), (x + 1, y + 3)], 'S')
        g.px(x + 1, y + 1, 'W')
    # punho verde orc
    g.poly([(9, 11), (23, 11), (25, 14), (25, 24), (21, 28), (12, 28), (8, 24), (8, 14)], 'G')
    g.poly([(10, 12), (22, 12), (24, 15), (24, 23), (20, 27), (13, 27), (9, 23), (9, 15)], 'g')
    # dedos
    for x in (10, 14, 18):
        g.rect(x, 12, x + 3, 17, 'l'); g.line(x + 3, 12, x + 3, 17, 'G'); g.line(x, 17, x + 3, 17, 'G')
    g.rect(21, 15, 24, 21, 'g'); g.line(21, 21, 24, 21, 'G')
    g.rect(10, 19, 20, 20, 'G')
    # sombra e polegar
    g.rect(11, 22, 20, 26, 'G'); g.rect(12, 23, 19, 25, 'g')
    # rebite dourado na pulseira
    g.rect(9, 25, 23, 28, 'D'); g.rect(10, 26, 22, 27, 'S')
    for x in (12, 16, 20): g.px(x, 26, 'y')
    # brilho de energia
    starburst(g, 16, 8, 3.2, 1.2, 4, 'y'); g.px(16, 8, 'w')
    reg('ab_sup_ordem_recusada', g)


# ============================================================ lote 2: Soldier e Rei dos Cães
def disciplina_ferro():
    g = Img(16)
    g.poly([(7, 0), (10, 0), (12, 2), (10, 4), (6, 4), (6, 2)], 'r')
    g.poly([(8, 1), (10, 1), (10, 2), (8, 3)], 'R')
    g.px(7, 1, 'p')
    g.ellipse(2, 3, 13, 15, fill='S')
    g.ellipse(2, 3, 12, 13, fill='s')
    g.rect(2, 9, 13, 14, 'S')
    g.rect(3, 9, 12, 13, 's')
    g.rect(4, 7, 11, 8, 'd')
    g.rect(7, 7, 8, 13, 'S')
    g.rect(3, 12, 12, 12, 'D')
    for (x, y) in ((4, 4), (5, 4), (4, 5), (3, 6)):
        g.px(x, y, 'W')
    g.px(12, 13, 'D'); g.px(13, 12, 'D')
    reg('ab_disciplina_ferro', g)

def uivo_real():
    g = Img(16)
    g.ellipse(2, 6, 9, 14, fill='n')
    g.poly([(8, 7), (13, 2), (15, 4), (11, 10), (9, 11)], 'n')
    g.poly([(11, 9), (15, 5), (15, 7), (12, 11)], 'N')
    g.poly([(2, 7), (1, 3), (5, 6)], 'N')
    g.rect(3, 10, 8, 13, 't')
    g.px(14, 3, 'k'); g.px(15, 4, 'k')
    g.px(6, 8, 'k'); g.px(7, 8, 'k')
    g.px(10, 8, 'r'); g.px(11, 7, 'r')
    g.poly([(4, 5), (4, 2), (6, 4), (7, 1), (9, 4), (10, 2), (10, 5)], 'y')
    g.rect(4, 5, 10, 5, 'Y')
    g.px(7, 3, 'w')
    for (x, y) in ((12, 0), (14, 0), (15, 1), (13, 1)):
        g.px(x, y, 'W')
    reg('ab_uivo_real', g)

def olho_sentinela():
    g = Img(16)
    for (x0, y0, x1, y1) in ((2, 1, 4, 3), (8, 0, 8, 2), (13, 1, 11, 3)):
        g.line(x0, y0, x1, y1, 'y')
    g.poly([(0, 8), (4, 4), (11, 4), (15, 8), (11, 12), (4, 12)], 'W')
    g.line(0, 8, 4, 4, 'S'); g.line(4, 4, 11, 4, 'S'); g.line(11, 4, 15, 8, 'S')
    g.line(0, 8, 4, 12, 's'); g.line(4, 12, 11, 12, 's'); g.line(11, 12, 15, 8, 's')
    g.ellipse(5, 5, 10, 11, fill='B')
    g.ellipse(5, 5, 10, 10, fill='b')
    g.rect(7, 7, 8, 9, 'k')
    g.px(6, 6, 'w'); g.px(9, 6, 'c')
    reg('ab_olho_sentinela', g)

def rota_real():
    g = Img(16)
    g.rect(0, 13, 15, 15, 'b')
    for x in (1, 5, 9, 13):
        g.px(x, 13, 'c'); g.px(x + 1, 14, 'c')
    g.poly([(1, 10), (14, 10), (12, 13), (4, 13)], 'n')
    g.poly([(2, 11), (13, 11), (12, 13), (4, 13)], 'N')
    g.rect(7, 3, 8, 10, 'N')
    g.poly([(9, 4), (14, 9), (9, 9)], 'W')
    g.poly([(6, 5), (2, 9), (6, 9)], 's')
    g.poly([(5, 1), (5, 0), (6, 1), (7, 0), (8, 1), (9, 0), (10, 1), (10, 2), (5, 2)], 'y')
    g.px(7, 1, 'w')
    reg('ab_rota_real', g)

def medalha():
    g = Img(16)
    g.poly([(3, 0), (7, 0), (9, 6), (5, 8)], 'r')
    g.poly([(8, 0), (12, 0), (10, 8), (6, 6)], 'b')
    g.ellipse(3, 6, 12, 15, fill='Y')
    g.ellipse(4, 6, 11, 14, fill='y')
    starburst(g, 7.5, 10.5, 3.6, 1.5, 5, 'w', rot=-math.pi / 2)
    g.px(7, 10, 'o'); g.px(8, 10, 'o')
    reg('ab_medalha', g)

def osso():
    g = Img(16)
    for k in range(9):
        g.px(4 + k, 11 - k, 'W'); g.px(5 + k, 11 - k, 'W'); g.px(4 + k, 12 - k, 's')
    g.ellipse(1, 9, 5, 13, fill='W'); g.ellipse(3, 11, 7, 15, fill='W')
    g.ellipse(8, 0, 12, 4, fill='W'); g.ellipse(10, 2, 14, 6, fill='W')
    g.px(3, 13, 's'); g.px(5, 14, 's'); g.px(1, 12, 's'); g.px(13, 5, 's'); g.px(11, 3, 's'); g.px(12, 5, 's')
    reg('ab_osso', g)

def pata():
    g = Img(16)
    g.ellipse(4, 8, 11, 14, fill='N')
    g.ellipse(4, 8, 11, 13, fill='n')
    g.ellipse(5, 9, 8, 11, fill='t')
    for (x0, y0, x1, y1) in ((0, 5, 3, 8), (4, 1, 7, 5), (8, 1, 11, 5), (12, 5, 15, 8)):
        g.ellipse(x0, y0, x1, y1, fill='n')
        g.px(x0 + 1, y0 + 1, 't')
    reg('ab_pata', g)

def sup_veredito():
    g = Img(32)
    starburst(g, 16, 14, 15.5, 9.5, 14, 'Y', rot=0.05)
    starburst(g, 16, 14, 13, 8.5, 14, 'y', rot=0.3)
    # base do tribunal
    g.rect(5, 25, 26, 29, 'N'); g.rect(6, 25, 25, 26, 'n'); g.rect(8, 28, 23, 28, 'D')
    # cabo
    g.poly([(12, 13), (14, 11), (27, 24), (25, 26)], 'N'); g.poly([(13, 13), (14, 12), (26, 24), (25, 25)], 'n')
    # cabeça do martelo
    g.poly([(3, 9), (12, 2), (20, 9), (11, 17)], 'N')
    g.poly([(4, 9), (12, 3), (19, 9), (11, 16)], 'n')
    g.poly([(5, 8), (11, 4), (13, 5), (7, 10)], 't')
    # faixas de ferro
    g.poly([(3, 9), (6, 6), (9, 11), (6, 14)], 'S'); g.poly([(4, 9), (6, 7), (8, 11), (6, 13)], 's')
    g.poly([(14, 4), (17, 7), (20, 9), (17, 13), (14, 10)], 'S'); g.poly([(15, 6), (17, 8), (18, 9), (16, 11)], 's')
    # selo de cera
    g.ellipse(2, 18, 11, 27, fill='R'); g.ellipse(3, 18, 10, 26, fill='r')
    starburst(g, 6.5, 22.5, 3.4, 1.4, 5, 'y', rot=-math.pi / 2)
    # estrelas de impacto
    starburst(g, 26, 8, 4.5, 1.8, 4, 'w'); starburst(g, 29, 18, 3.5, 1.4, 4, 'w')
    reg('ab_sup_veredito_marcial', g)

def sup_matilha():
    g = Img(32)
    g.ellipse(5, 0, 27, 22, fill='Y'); g.ellipse(6, 1, 26, 21, fill='w')
    g.ellipse(9, 4, 14, 8, fill='y'); g.ellipse(19, 12, 23, 16, fill='y')
    # cães de trás (silhuetas)
    for (ox, flip) in ((1, 1), (22, -1)):
        g.ellipse(ox, 14, ox + 8, 24, fill='N')
        g.poly([(ox + 1, 15), (ox + 1, 10), (ox + 4, 14)] if flip == 1 else [(ox + 7, 15), (ox + 7, 10), (ox + 4, 14)], 'd')
        g.rect(ox + 2, 19, ox + 6, 21, 'n')
    # cão central
    g.poly([(8, 12), (6, 5), (13, 10)], 'N'); g.poly([(24, 12), (26, 5), (19, 10)], 'N')
    g.ellipse(8, 9, 23, 26, fill='N'); g.ellipse(8, 9, 23, 25, fill='n')
    g.ellipse(12, 17, 19, 25, fill='t')
    g.rect(15, 19, 16, 20, 'k'); g.line(15, 22, 16, 22, 'r')
    g.rect(11, 14, 12, 15, 'k'); g.rect(19, 14, 20, 15, 'k')
    g.px(11, 14, 'W'); g.px(19, 14, 'W')
    # coroa
    g.poly([(10, 9), (10, 3), (13, 6), (16, 1), (19, 6), (22, 3), (22, 9)], 'Y')
    g.poly([(11, 9), (11, 5), (13, 7), (16, 3), (19, 7), (21, 5), (21, 9)], 'y')
    g.px(16, 4, 'w'); g.px(11, 8, 'r'); g.px(16, 8, 'b'); g.px(21, 8, 'r')
    # ossos cruzados embaixo
    g.line(6, 29, 26, 29, 'W'); g.line(6, 30, 26, 30, 's')
    for x in (5, 27):
        g.ellipse(x - 2, 27, x + 1, 31, fill='W')
    reg('ab_sup_matilha_real', g)


# ---------------------------------------------------------------- lote 3: Tank e Ninja
def pele_de_rocha():
    g = Img(16)
    g.poly([(3, 3), (7, 1), (12, 2), (14, 6), (14, 11), (11, 14), (5, 14), (2, 10), (2, 6)], 'S')
    g.poly([(4, 4), (7, 2), (11, 3), (13, 6), (13, 10), (10, 13), (5, 13), (3, 10), (3, 6)], 's')
    g.poly([(3, 9), (5, 13), (10, 13), (13, 10), (13, 8), (8, 11)], 'S')
    g.line(6, 3, 8, 6, 'D'); g.line(8, 6, 7, 9, 'D'); g.line(8, 6, 11, 7, 'D')
    g.px(7, 5, 'o'); g.px(8, 6, 'y'); g.px(7, 7, 'o'); g.px(7, 8, 'r'); g.px(9, 6, 'o'); g.px(10, 7, 'r')
    for (x, y) in ((4, 4), (5, 4), (4, 5)):
        g.px(x, y, 'W')
    reg('ab_pele_de_rocha', g)

def posto_firme():
    g = Img(16)
    g.rect(2, 13, 13, 15, 'D'); g.rect(3, 13, 12, 14, 'S')
    g.rect(5, 4, 10, 13, 'S'); g.rect(6, 4, 9, 13, 's'); g.rect(9, 5, 10, 12, 'D')
    g.rect(4, 2, 11, 4, 'S'); g.rect(5, 2, 10, 3, 's')
    g.line(6, 6, 6, 11, 'W')
    g.rect(7, 0, 7, 2, 'N')
    g.poly([(8, 0), (13, 1), (8, 3)], 'r'); g.px(9, 1, 'p')
    g.line(6, 8, 9, 8, 'D')
    reg('ab_posto_firme', g)

def mao_leve():
    g = Img(16)
    g.ellipse(2, 7, 11, 15, fill='f')
    for (x0, y0, x1, y1) in ((2, 3, 4, 9), (5, 1, 7, 8), (8, 2, 10, 8), (11, 5, 13, 11)):
        g.rect(x0, y0, x1, y1, 'f')
    g.rect(2, 12, 11, 14, 'f')
    g.line(5, 3, 5, 7, 't'); g.line(8, 4, 8, 7, 't'); g.line(11, 7, 11, 10, 't')
    g.ellipse(8, 8, 14, 14, fill='Y'); g.ellipse(8, 8, 13, 13, fill='y')
    g.px(10, 10, 'w'); g.px(11, 10, 'w'); g.rect(10, 11, 11, 12, 'o')
    reg('ab_mao_leve', g)

def passo_sombra():
    g = Img(16)
    for (x, y) in ((0, 3), (1, 3), (0, 6), (1, 6), (0, 9), (1, 9)):
        g.px(x, y, 'V')
    g.ellipse(5, 8, 11, 15, fill='V')
    g.ellipse(5, 8, 10, 14, fill='v')
    g.rect(4, 7, 11, 9, 'V')
    for (x, y) in ((5, 3), (7, 2), (9, 3), (11, 4)):
        g.ellipse(x, y, x + 1, y + 1, fill='v')
    g.px(7, 12, 'V'); g.px(8, 11, 'V')
    g.line(12, 5, 15, 5, 'c'); g.line(12, 8, 15, 8, 'c'); g.line(12, 11, 15, 11, 'c')
    reg('ab_passo_sombra', g)

def diario():
    g = Img(16)
    g.rect(2, 1, 12, 14, 'N'); g.rect(3, 1, 12, 13, 'n')
    g.rect(2, 1, 3, 14, 'N')
    g.rect(5, 3, 10, 5, 't'); g.line(6, 4, 9, 4, 'N')
    for y in (7, 9, 11):
        g.line(5, y, 10, y, 't')
    g.rect(11, 6, 13, 8, 'Y'); g.px(12, 7, 'w')
    g.px(10, 13, 'r'); g.px(11, 14, 'r')
    reg('ab_diario', g)

def shuriken():
    g = Img(16)
    g.poly([(8, 0), (10, 6), (8, 8), (6, 6)], 's')
    g.poly([(15, 8), (10, 10), (8, 8), (10, 6)], 'S')
    g.poly([(8, 15), (6, 10), (8, 8), (10, 10)], 's')
    g.poly([(0, 8), (6, 6), (8, 8), (6, 10)], 'S')
    g.ellipse(6, 6, 9, 9, fill='D'); g.px(7, 7, 'k'); g.px(8, 8, 'k'); g.px(7, 8, 'k'); g.px(8, 7, 'k')
    g.px(8, 2, 'W'); g.px(13, 8, 'W'); g.px(2, 8, 'W')
    reg('ab_shuriken', g)

def sup_erupcao():
    g = Img(32)
    # nuvem de cinza
    g.ellipse(3, 0, 15, 8, fill='S'); g.ellipse(11, 0, 26, 9, fill='s'); g.ellipse(8, 2, 22, 10, fill='S')
    # jato de lava
    g.poly([(13, 12), (16, 2), (19, 12)], 'r'); g.poly([(14, 12), (16, 5), (18, 12)], 'o'); g.poly([(15, 12), (16, 8), (17, 12)], 'y')
    for (x, y, c) in ((8, 8, 'o'), (23, 7, 'o'), (6, 4, 'r'), (26, 3, 'y'), (10, 3, 'y')):
        g.ellipse(x, y, x + 2, y + 2, fill=c)
    # montanha
    g.poly([(1, 30), (10, 12), (22, 12), (31, 30)], 'D')
    g.poly([(3, 30), (11, 14), (21, 14), (29, 30)], 'S')
    g.poly([(21, 14), (29, 30), (22, 30)], 'D')
    g.poly([(10, 12), (22, 12), (20, 15), (12, 15)], 'R')
    g.rect(12, 12, 20, 13, 'o')
    # rios de lava
    g.poly([(14, 15), (16, 15), (15, 22), (17, 30), (13, 30), (14, 22)], 'r')
    g.poly([(15, 16), (15, 16), (16, 22), (16, 29), (15, 29)], 'o')
    g.line(9, 22, 12, 30, 'r'); g.line(22, 20, 25, 28, 'r')
    reg('ab_sup_erupcao', g)

def sup_sombra():
    g = Img(32)
    # lua
    g.ellipse(2, 1, 30, 29, fill='V'); g.ellipse(3, 2, 29, 28, fill='v')
    g.ellipse(7, 1, 33, 27, fill='V')  # recorte aproximado (crescente)
    g.ellipse(9, 5, 24, 20, fill='D')
    # capuz do ninja
    g.ellipse(8, 8, 23, 24, fill='d'); g.ellipse(9, 9, 22, 23, fill='D')
    g.poly([(9, 10), (16, 4), (22, 10)], 'd')
    g.rect(10, 13, 21, 17, 'k')
    g.rect(11, 14, 14, 15, 'W'); g.rect(17, 14, 20, 15, 'W')
    g.px(13, 14, 'r'); g.px(18, 14, 'r')
    # faixa e bilhete
    g.rect(8, 11, 23, 12, 'R')
    g.poly([(21, 11), (27, 8), (28, 10), (23, 13)], 'r')
    # estrelas e assinatura apagada
    for (x, y) in ((4, 4), (27, 20), (5, 24), (26, 4)):
        g.px(x, y, 'w'); g.px(x + 1, y, 'y'); g.px(x, y + 1, 'y')
    g.line(10, 26, 21, 26, 'W'); g.line(12, 28, 19, 28, 's')
    reg('ab_sup_sombra', g)


# ---------------------------------------------------------------- lote 4: Mystic e Dragão Verde
def mente_aberta():
    g = Img(16)
    g.poly([(8, 3), (1, 5), (1, 14), (8, 12)], 'W'); g.poly([(8, 3), (15, 5), (15, 14), (8, 12)], 'W')
    g.line(8, 3, 8, 12, 'S')
    g.line(1, 5, 1, 14, 'S'); g.line(15, 5, 15, 14, 'S')
    for y in (6, 8, 10):
        g.line(3, y, 6, y, 's'); g.line(10, y, 13, y, 's')
    g.ellipse(5, 0, 10, 4, fill='y'); g.rect(6, 1, 9, 3, 'w')
    for (x, y) in ((3, 0), (12, 0), (8, -1)):
        g.px(x, y, 'y')
    g.px(7, 2, 'o')
    reg('ab_mente_aberta', g)

def notas_margens():
    g = Img(16)
    g.rect(2, 1, 12, 14, 'W'); g.rect(2, 1, 3, 14, 'S')
    g.rect(2, 14, 12, 14, 'S')
    for y in (3, 5, 7, 9, 11):
        g.line(5, y, 10, y, 's')
    g.line(5, 3, 8, 3, 'k'); g.line(5, 9, 7, 9, 'k')
    g.rect(10, 4, 11, 12, 'p')
    g.poly([(11, 8), (15, 4), (15, 6), (12, 10)], 'y'); g.px(15, 3, 'Y'); g.px(11, 10, 'r')
    g.px(13, 12, 'b'); g.px(12, 12, 'B')
    reg('ab_notas_margens', g)

def raizes_firmes():
    g = Img(16)
    g.rect(0, 11, 15, 15, 'N'); g.rect(0, 11, 15, 12, 'n')
    g.rect(6, 1, 9, 11, 'n'); g.rect(7, 1, 8, 11, 't'); g.rect(9, 3, 9, 10, 'N')
    g.ellipse(2, 0, 13, 5, fill='G'); g.ellipse(3, 0, 12, 4, fill='g'); g.px(5, 1, 'l'); g.px(9, 2, 'l')
    for (x0, y0, x1, y1) in ((6, 11, 2, 15), (7, 12, 5, 15), (9, 12, 11, 15), (9, 11, 14, 15)):
        g.line(x0, y0, x1, y1, 'N')
    reg('ab_raizes_firmes', g)

def seiva_viva():
    g = Img(16)
    g.poly([(8, 1), (13, 6), (12, 11), (8, 14), (4, 11), (3, 6)], 'g')
    g.poly([(8, 1), (13, 6), (12, 11), (8, 14)], 'G')
    g.poly([(8, 3), (11, 7), (10, 11), (8, 12)], 'l'); g.px(7, 5, 'w')
    g.line(8, 3, 8, 15, 'N')
    g.line(8, 7, 5, 5, 'G'); g.line(8, 9, 11, 7, 'G')
    g.ellipse(11, 11, 14, 14, fill='r'); g.px(12, 12, 'p')
    reg('ab_seiva_viva', g)

def livro():
    g = Img(16)
    g.rect(1, 3, 14, 13, 'V'); g.rect(2, 3, 13, 12, 'v')
    g.rect(1, 3, 3, 13, 'V')
    g.rect(5, 5, 11, 7, 'y'); g.line(6, 6, 10, 6, 'Y')
    g.line(5, 9, 11, 9, 'V'); g.line(5, 11, 9, 11, 'V')
    g.rect(12, 8, 13, 13, 'r')
    g.px(14, 1, 'w'); g.px(13, 0, 'y'); g.px(15, 2, 'y')
    reg('ab_livro', g)

def folha():
    g = Img(16)
    g.poly([(2, 13), (3, 6), (8, 1), (14, 2), (13, 8), (8, 13)], 'g')
    g.poly([(8, 1), (14, 2), (13, 8), (8, 13), (7, 7)], 'G')
    g.line(2, 14, 12, 4, 'N')
    for (x0, y0, x1, y1) in ((5, 11, 5, 8), (7, 9, 8, 6), (9, 7, 11, 6), (4, 10, 2, 9)):
        g.line(x0, y0, x1, y1, 'l')
    g.px(10, 3, 'w')
    reg('ab_folha', g)

def sup_palavra():
    g = Img(32)
    # livro aberto
    g.poly([(16, 14), (2, 10), (2, 28), (16, 30)], 'W'); g.poly([(16, 14), (30, 10), (30, 28), (16, 30)], 's')
    g.line(16, 14, 16, 30, 'S'); g.line(2, 10, 2, 28, 'S'); g.line(30, 10, 30, 28, 'S')
    for i, y in enumerate((14, 17, 20, 23)):
        g.line(4, y, 14, y + 2, 'S'); g.line(18, y + 2, 28, y, 'D')
    # letras brilhantes subindo
    for (x, y, c) in ((6, 12, 'y'), (12, 8, 'w'), (16, 3, 'y'), (20, 8, 'w'), (26, 12, 'y')):
        g.rect(x, y, x + 2, y + 2, c); g.px(x + 1, y + 1, 'o')
    # aura roxa
    g.line(16, 0, 16, 10, 'v'); g.line(10, 2, 13, 8, 'v'); g.line(22, 2, 19, 8, 'v')
    g.poly([(13, 4), (16, 0), (19, 4), (16, 9)], 'V'); g.poly([(14, 4), (16, 2), (18, 4), (16, 8)], 'w')
    reg('ab_sup_palavra', g)

def sup_replantio():
    g = Img(32)
    # chão
    g.ellipse(2, 24, 30, 31, fill='N'); g.ellipse(3, 24, 29, 29, fill='n')
    g.rect(2, 26, 30, 28, 'N')
    # tronco da muda
    g.rect(14, 12, 17, 26, 'N'); g.rect(15, 12, 16, 26, 'n')
    # copa em folhas
    g.ellipse(4, 2, 18, 14, fill='G'); g.ellipse(14, 0, 28, 12, fill='G'); g.ellipse(9, 5, 24, 17, fill='g')
    g.ellipse(11, 7, 20, 13, fill='l')
    g.px(8, 6, 'w'); g.px(22, 5, 'w'); g.px(16, 9, 'w')
    # raízes e brotos
    for (x0, y0, x1, y1) in ((15, 26, 8, 30), (16, 26, 24, 30), (15, 27, 15, 31)):
        g.line(x0, y0, x1, y1, 'N')
    for (x, y) in ((5, 22), (26, 21), (9, 20)):
        g.px(x, y, 'g'); g.px(x, y - 1, 'l'); g.px(x + 1, y - 2, 'g')
    # gotas de seiva
    g.ellipse(24, 18, 27, 21, fill='c'); g.px(25, 19, 'W')
    reg('ab_sup_replantio', g)

def toque_gelo():
    g = Img(16)
    # mão/pata azul tocando um cristal
    g.ellipse(2, 7, 9, 14, fill='B'); g.ellipse(3, 7, 8, 13, fill='b')
    for x in (3, 5, 7): g.rect(x, 5, x + 1, 8, 'b'); g.px(x, 4, 'c')
    g.px(4, 10, 'c'); g.px(6, 11, 'c')
    # cristal de gelo
    g.poly([(12, 0), (15, 4), (14, 10), (11, 10), (10, 4)], 'c'); g.poly([(12, 0), (15, 4), (14, 10), (12, 10)], 'b')
    g.px(11, 3, 'W'); g.px(12, 5, 'W')
    g.px(10, 12, 'c'); g.px(13, 13, 'W'); g.px(15, 11, 'c')
    reg('ab_toque_gelo', g)

def sede_sombra():
    g = Img(16)
    # gota roxa escura com presas
    g.poly([(8, 1), (13, 8), (12, 12), (8, 14), (4, 12), (3, 8)], 'V')
    g.poly([(8, 1), (13, 8), (12, 12), (8, 14)], 'D')
    g.poly([(8, 3), (6, 7), (5, 10), (7, 12)], 'v')
    g.px(6, 6, 'w')
    g.poly([(5, 9), (7, 9), (6, 12)], 'W'); g.poly([(9, 9), (11, 9), (10, 12)], 'W')
    g.px(2, 13, 'r'); g.px(13, 14, 'r'); g.px(1, 14, 'R')
    reg('ab_sede_sombra', g)

def tesouro_degelo():
    g = Img(16)
    # baú de gelo com moedas
    g.rect(1, 7, 14, 14, 'B'); g.rect(2, 7, 13, 13, 'b'); g.rect(2, 7, 13, 9, 'c')
    g.line(1, 10, 14, 10, 'B'); g.rect(7, 9, 8, 12, 'y'); g.px(7, 11, 'Y')
    g.rect(2, 4, 13, 7, 'c'); g.poly([(2, 7), (13, 7), (11, 4), (4, 4)], 'c')
    g.px(5, 5, 'W'); g.px(9, 5, 'W')
    g.ellipse(4, 0, 7, 3, fill='y'); g.ellipse(9, 1, 12, 4, fill='y'); g.px(5, 1, 'w'); g.px(10, 2, 'w')
    reg('ab_tesouro_degelo', g)

def banquete():
    g = Img(16)
    # prato com biscoito e vela roxa
    g.ellipse(1, 10, 14, 15, fill='S'); g.ellipse(2, 10, 13, 14, fill='W')
    g.ellipse(4, 6, 11, 12, fill='n'); g.ellipse(5, 6, 10, 11, fill='t')
    g.px(6, 8, 'N'); g.px(8, 9, 'N'); g.px(9, 7, 'N'); g.px(7, 10, 'N')
    g.rect(7, 0, 8, 4, 'v'); g.px(7, 0, 'y'); g.px(8, 0, 'o'); g.px(7, 1, 'w')
    g.rect(1, 3, 2, 5, 'V'); g.rect(13, 3, 14, 5, 'V')
    reg('ab_banquete', g)

def floco():
    g = Img(16)
    for (x0, y0, x1, y1) in ((8, 0, 8, 15), (1, 4, 14, 11), (1, 11, 14, 4)):
        g.line(x0, y0, x1, y1, 'c')
    for (x, y) in ((8, 1), (8, 14), (2, 4), (13, 11), (2, 11), (13, 4)):
        g.px(x - 1, y, 'b'); g.px(x + 1, y, 'b')
    g.rect(7, 7, 9, 9, 'W'); g.px(8, 8, 'c')
    reg('ab_floco', g)

def lanterna():
    g = Img(16)
    g.rect(6, 0, 9, 1, 'D'); g.line(7, 0, 8, 0, 'S')
    g.ellipse(2, 2, 13, 13, fill='V'); g.ellipse(3, 2, 12, 12, fill='v')
    g.ellipse(5, 4, 10, 10, fill='y'); g.rect(6, 5, 9, 9, 'w'); g.px(7, 6, 'W')
    g.line(2, 7, 13, 7, 'V'); g.rect(6, 13, 9, 14, 'D')
    g.px(4, 15, 'v'); g.px(8, 15, 'v'); g.px(11, 15, 'v')
    reg('ab_lanterna', g)

def sup_degelo():
    g = Img(32)
    # cristal central com casca em camadas e gota
    g.poly([(16, 1), (26, 10), (24, 24), (16, 30), (8, 24), (6, 10)], 'B')
    g.poly([(16, 3), (24, 11), (22, 23), (16, 28), (10, 23), (8, 11)], 'b')
    g.poly([(16, 6), (21, 12), (20, 21), (16, 25), (12, 21), (11, 12)], 'c')
    g.poly([(16, 8), (19, 13), (18, 19), (16, 22)], 'W')
    g.line(9, 12, 15, 4, 'W'); g.px(12, 10, 'W')
    # gotas do degelo
    g.ellipse(24, 22, 28, 27, fill='c'); g.px(25, 23, 'W'); g.ellipse(3, 24, 6, 28, fill='c'); g.px(4, 25, 'W')
    # flocos
    for (x, y) in ((3, 4), (28, 4), (29, 15), (2, 15)):
        g.px(x, y, 'W'); g.px(x - 1, y, 'c'); g.px(x + 1, y, 'c'); g.px(x, y - 1, 'c'); g.px(x, y + 1, 'c')
    reg('ab_sup_degelo', g)

def sup_convite():
    g = Img(32)
    # envelope roxo com lacre e lanternas
    g.rect(3, 12, 28, 28, 'V'); g.rect(4, 12, 27, 27, 'v')
    g.poly([(3, 12), (28, 12), (15, 22)], 'V'); g.poly([(5, 13), (26, 13), (15, 21)], 'W')
    g.line(3, 28, 14, 19, 'V'); g.line(28, 28, 17, 19, 'V')
    g.ellipse(12, 17, 19, 24, fill='r'); g.ellipse(13, 17, 18, 23, fill='p'); g.px(15, 19, 'w'); g.px(15, 20, 'R')
    # lanternas acesas no alto
    for (x, y) in ((4, 2), (14, 0), (24, 2)):
        g.rect(x + 1, y, x + 3, y, 'D')
        g.ellipse(x, y + 1, x + 4, y + 8, fill='V'); g.ellipse(x + 1, y + 2, x + 3, y + 7, fill='y'); g.px(x + 2, y + 3, 'w')
    # estrela sombria
    g.px(1, 20, 'y'); g.px(30, 20, 'y'); g.px(1, 24, 'w')
    reg('ab_sup_convite', g)

def pegadinha():
    g = Img(16)
    # rosto de troll sorridente com bolinha de confete
    g.ellipse(1, 2, 14, 14, fill='W'); g.ellipse(1, 2, 14, 14, ring='S')
    g.rect(4, 5, 5, 7, 'k'); g.rect(10, 5, 11, 7, 'k')
    g.line(3, 4, 6, 4, 'S'); g.line(9, 4, 12, 4, 'S')
    g.line(3, 9, 4, 11, 'k'); g.line(4, 11, 11, 11, 'k'); g.line(11, 11, 12, 9, 'k')
    g.px(5, 10, 'W'); g.px(6, 10, 'W'); g.px(9, 10, 'W'); g.px(10, 10, 'W')
    g.px(1, 1, 'y'); g.px(14, 1, 'r'); g.px(0, 8, 'b'); g.px(15, 9, 'g')
    reg('ab_pegadinha', g)

def paisagem():
    g = Img(16)
    # moldura com montanhas, sol baixo e lua: a cara de paisagem
    g.rect(1, 2, 14, 13, 'N'); g.rect(2, 3, 13, 12, 'c')
    g.poly([(2, 12), (6, 6), (9, 10), (11, 7), (13, 12)], 'G'); g.poly([(2, 12), (6, 7), (8, 11)], 'g')
    g.px(6, 6, 'W'); g.px(11, 7, 'W')
    g.ellipse(10, 3, 12, 5, fill='y')
    g.rect(2, 12, 13, 12, 'H')
    reg('ab_paisagem', g)

def ficha():
    g = Img(16)
    # ficha de cassino vista de cima
    g.ellipse(1, 1, 14, 14, fill='R'); g.ellipse(2, 2, 13, 13, fill='r')
    for (x, y) in ((7, 1), (7, 13), (1, 7), (13, 7), (3, 3), (11, 3), (3, 11), (11, 11)):
        g.rect(x, y, x + 1, y + 1, 'W')
    g.ellipse(4, 4, 11, 11, fill='W'); g.ellipse(5, 5, 10, 10, fill='R')
    g.px(7, 7, 'y'); g.px(8, 7, 'y'); g.px(7, 8, 'y'); g.px(8, 8, 'Y')
    reg('ab_ficha', g)

def zzz():
    g = Img(16)
    # lua crescente com Zs
    g.ellipse(0, 3, 10, 13, fill='y'); g.ellipse(3, 1, 12, 11, fill=(0, 0, 0, 0))
    g.rect(9, 1, 14, 1, 'W'); g.line(14, 1, 9, 5, 'W'); g.rect(9, 5, 14, 5, 'W')
    g.rect(11, 8, 14, 8, 'c'); g.line(14, 8, 11, 11, 'c'); g.rect(11, 11, 14, 11, 'c')
    reg('ab_zzz', g)

def sup_casa():
    g = Img(32)
    # fichas empilhadas e dado de jackpot com estrelas
    for i, y in enumerate((24, 20, 16)):
        g.ellipse(4, y, 20, y + 6, fill='R'); g.ellipse(5, y, 19, y + 4, fill='r'); g.line(8, y + 2, 16, y + 2, 'W')
    g.rect(15, 4, 28, 17, 'W'); g.rect(15, 4, 28, 17, 'W'); g.line(15, 4, 28, 4, 'S'); g.line(15, 17, 28, 17, 'S')
    g.line(15, 4, 15, 17, 'S'); g.line(28, 4, 28, 17, 'S')
    for (x, y) in ((18, 7), (25, 7), (21, 10), (18, 14), (25, 14)):
        g.rect(x, y, x + 1, y + 1, 'k')
    for (x, y) in ((3, 4), (10, 2), (29, 22), (27, 27)):
        g.px(x, y, 'y'); g.px(x - 1, y, 'w'); g.px(x + 1, y, 'w'); g.px(x, y - 1, 'w'); g.px(x, y + 1, 'w')
    reg('ab_sup_casa', g)

def sup_soneca():
    g = Img(32)
    # travesseiro azul, lua grande e Zs do silêncio
    g.ellipse(2, 18, 29, 29, fill='B'); g.ellipse(3, 18, 28, 27, fill='b'); g.ellipse(6, 19, 20, 24, fill='c')
    g.ellipse(4, 2, 18, 16, fill='y'); g.ellipse(9, 0, 22, 13, fill=(0, 0, 0, 0));
    g.rect(20, 3, 28, 4, 'W'); g.line(28, 4, 20, 11, 'W'); g.rect(20, 11, 28, 12, 'W')
    g.rect(23, 15, 28, 15, 'c'); g.line(28, 15, 23, 19, 'c'); g.rect(23, 19, 28, 19, 'c')
    for (x, y) in ((2, 12), (30, 8), (13, 30)):
        g.px(x, y, 'W')
    reg('ab_sup_soneca', g)

def tambor():
    g = Img(16)
    # tambor laranja de tronco com duas baquetas
    g.ellipse(1, 4, 14, 8, fill='W'); g.ellipse(1, 4, 14, 8, ring='S')
    g.rect(1, 6, 14, 12, 'o'); g.rect(1, 6, 2, 12, 'O'); g.rect(13, 6, 14, 12, 'O')
    g.ellipse(1, 10, 14, 14, fill='o'); g.rect(2, 6, 13, 11, 'o')
    g.line(2, 7, 6, 12, 'O'); g.line(6, 7, 10, 12, 'O'); g.line(10, 7, 13, 11, 'O')
    g.ellipse(1, 4, 14, 8, fill='t'); g.line(3, 6, 12, 6, 'W')
    g.line(3, 0, 7, 4, 'N'); g.line(12, 0, 8, 4, 'N'); g.px(2, 0, 'y'); g.px(13, 0, 'y')
    reg('ab_tambor', g)

def cache_festa():
    g = Img(16)
    # tambor pequeno com moeda dourada na frente
    g.ellipse(0, 2, 10, 6, fill='t'); g.rect(0, 4, 10, 10, 'o'); g.ellipse(0, 8, 10, 12, fill='o'); g.rect(1, 4, 9, 9, 'o')
    g.line(2, 5, 5, 10, 'O'); g.line(6, 5, 9, 9, 'O'); g.ellipse(0, 2, 10, 6, ring='O')
    g.ellipse(7, 7, 15, 15, fill='Y'); g.ellipse(8, 8, 14, 14, fill='y'); g.rect(10, 9, 11, 13, 'Y'); g.px(9, 9, 'w')
    g.px(13, 1, 'y'); g.px(12, 2, 'w'); g.px(14, 2, 'w'); g.px(13, 3, 'y')
    reg('ab_cache_festa', g)

def halo():
    g = Img(16)
    # halo dourado sobre um escudo de luz
    g.ellipse(2, 0, 13, 4, ring='y'); g.ellipse(3, 1, 12, 3, ring='Y')
    g.poly([(2, 6), (13, 6), (13, 10), (7.5, 15), (2, 10)], 'W')
    g.poly([(4, 7), (11, 7), (11, 10), (7.5, 13), (4, 10)], 'y')
    g.line(7, 7, 7, 12, 'w'); g.line(5, 9, 10, 9, 'w')
    reg('ab_halo', g)

def asa():
    g = Img(16)
    # asa branca com penas e brilho dourado
    g.poly([(1, 12), (3, 6), (7, 2), (12, 1), (14, 3), (11, 4), (13, 6), (10, 7), (12, 9), (8, 10), (9, 13), (5, 12)], 'W')
    g.line(3, 11, 8, 4, 's'); g.line(5, 11, 10, 6, 's'); g.line(7, 12, 11, 8, 's')
    g.px(14, 0, 'y'); g.px(2, 3, 'y'); g.px(1, 3, 'w'); g.px(3, 3, 'w'); g.px(2, 2, 'w'); g.px(2, 4, 'w')
    reg('ab_asa', g)

def sup_tum():
    g = Img(32)
    # tambor grande laranja com ondas de som e nota "TUM"
    g.ellipse(3, 12, 28, 21, fill='t'); g.rect(3, 17, 28, 27, 'o'); g.ellipse(3, 22, 28, 30, fill='o'); g.rect(4, 17, 27, 26, 'o')
    for x in (6, 12, 18, 24):
        g.line(x, 18, x + 5, 27, 'O')
    g.ellipse(3, 12, 28, 21, ring='O'); g.ellipse(6, 14, 25, 19, ring='W')
    g.line(6, 1, 13, 11, 'N'); g.line(25, 1, 18, 11, 'N'); g.ellipse(4, 0, 8, 4, fill='y'); g.ellipse(23, 0, 27, 4, fill='y')
    for (x, y) in ((1, 8), (30, 8), (0, 15), (31, 15)):
        g.px(x, y, 'w'); g.px(x, y + 1, 'y')
    reg('ab_sup_tum', g)

def sup_peso():
    g = Img(32)
    # sol de luz com borda escura: dourado e sombra (o equilíbrio dos três troncos)
    starburst(g, 15.5, 15.5, 15, 9, 12, 'y', rot=0)
    g.ellipse(6, 6, 25, 25, fill='Y'); g.ellipse(7, 7, 24, 24, fill='y'); g.ellipse(10, 10, 21, 21, fill='w')
    g.ellipse(13, 7, 27, 25, fill='V'); g.ellipse(9, 5, 25, 27, fill=(0, 0, 0, 0))
    g.ellipse(6, 6, 25, 25, ring='D')
    g.ellipse(10, 10, 21, 21, fill='w'); g.ellipse(12, 12, 19, 19, fill='W')
    g.px(3, 3, 'W'); g.px(28, 4, 'W'); g.px(4, 28, 'W')
    reg('ab_sup_peso', g)

def olhar_vilao():
    g = Img(16)
    # olho de vilão: esclera, íris laranja de brasa, pupila fina e sobrancelha pesada
    g.poly([(0, 9), (4, 5), (11, 5), (15, 9), (11, 13), (4, 13)], 'W')
    g.ellipse(5, 6, 10, 12, fill='o'); g.ellipse(6, 7, 9, 11, fill='r'); g.line(7, 6, 7, 12, 'k'); g.line(8, 6, 8, 12, 'k')
    g.px(9, 7, 'w')
    g.line(0, 4, 6, 3, 'N'); g.line(6, 3, 14, 5, 'N'); g.line(1, 5, 7, 4, 'N'); g.line(7, 4, 13, 6, 'N')
    g.line(0, 9, 4, 13, 'D'); g.line(4, 13, 11, 13, 'D'); g.line(11, 13, 15, 9, 'D')
    reg('ab_olhar_vilao', g)

def pulo_pipa():
    g = Img(16)
    # pipa (papagaio) em losango com rabo e linha, subindo
    g.poly([(8, 0), (14, 5), (8, 11), (2, 5)], 'r'); g.poly([(8, 0), (14, 5), (8, 5)], 'o'); g.poly([(8, 5), (2, 5), (8, 11)], 'y')
    g.line(8, 0, 8, 11, 'w'); g.line(2, 5, 14, 5, 'w')
    g.line(8, 11, 6, 13, 'b'); g.px(5, 13, 'b'); g.px(6, 14, 'c'); g.px(7, 15, 'b'); g.px(4, 15, 'b')
    reg('ab_pulo_pipa', g)

def sup_coroa():
    g = Img(32)
    # coroa de ouro em brasa: cinco espinhos com chamas e gema vermelha
    g.poly([(3, 26), (3, 10), (9, 17), (12, 5), (16, 15), (20, 5), (23, 17), (29, 10), (29, 26)], 'Y')
    g.poly([(5, 25), (5, 13), (10, 19), (12, 8), (16, 17), (20, 8), (22, 19), (27, 13), (27, 25)], 'y')
    g.rect(3, 23, 28, 28, 'Y'); g.rect(4, 24, 27, 26, 'o')
    g.ellipse(13, 18, 18, 23, fill='R'); g.ellipse(14, 19, 17, 22, fill='r'); g.px(15, 19, 'p')
    for (x, y) in ((12, 2), (20, 2), (3, 7), (29, 7)):
        g.poly([(x, y + 3), (x - 2, y + 1), (x, y - 2), (x + 2, y + 1)], 'o'); g.px(x, y + 1, 'w')
    g.rect(3, 28, 28, 29, 'O')
    reg('ab_sup_coroa', g)

def sup_torcida():
    g = Img(32)
    # praça em festa: três cabeças com braços para cima e uma bandeirinha amarela
    for (cx, col) in ((8, 'o'), (16, 'f'), (24, 't')):
        g.ellipse(cx - 4, 12, cx + 4, 20, fill=col); g.ellipse(cx - 4, 12, cx + 4, 20, ring='N')
        g.px(cx - 2, 15, 'k'); g.px(cx + 2, 15, 'k'); g.line(cx - 2, 18, cx + 2, 18, 'R')
        g.rect(cx - 6, 21, cx + 6, 29, 'b'); g.rect(cx - 6, 21, cx + 6, 22, 'B')
        g.line(cx - 6, 21, cx - 8, 10, col); g.line(cx + 6, 21, cx + 8, 10, col)
    g.line(16, 11, 16, 1, 'N'); g.poly([(16, 1), (25, 4), (16, 7)], 'y'); g.px(19, 4, 'r')
    g.px(2, 4, 'w'); g.px(3, 5, 'y'); g.px(29, 12, 'w'); g.px(1, 14, 'y')
    reg('ab_sup_torcida', g)

def mare_contraria():
    g = Img(16)
    # onda azul que se enrola, com escudo de espuma
    g.ellipse(1, 3, 14, 15, fill='B'); g.ellipse(2, 4, 13, 14, fill='b')
    g.rect(0, 9, 15, 15, 'b'); g.rect(0, 12, 15, 15, 'B')
    g.ellipse(4, 2, 12, 10, fill='c'); g.ellipse(6, 4, 10, 8, fill='b')
    g.line(2, 8, 5, 5, 'W'); g.line(5, 5, 9, 4, 'W'); g.px(10, 5, 'W'); g.px(11, 7, 'W')
    g.px(3, 10, 'W'); g.px(7, 11, 'W'); g.px(12, 10, 'W')
    reg('ab_mare_contraria', g)

def maior_folego():
    g = Img(16)
    # bolha de ar grande com brilho e duas bolhas pequenas subindo
    g.ellipse(2, 4, 13, 15, fill='c'); g.ellipse(2, 4, 13, 15, ring='B')
    g.ellipse(3, 5, 12, 14, fill='W'); g.ellipse(4, 6, 11, 13, fill='c')
    g.px(5, 7, 'W'); g.px(6, 7, 'W'); g.px(5, 8, 'W')
    g.ellipse(10, 1, 12, 3, ring='c'); g.px(11, 2, 'W'); g.ellipse(7, 0, 8, 1, ring='c')
    reg('ab_maior_folego', g)

def sup_tsunami():
    g = Img(32)
    # grande onda real: crista azul com espuma branca e um pequeno tridente dourado
    g.poly([(0, 31), (0, 14), (6, 7), (14, 4), (22, 5), (28, 9), (31, 16), (24, 14), (20, 19), (27, 24), (31, 31)], 'B')
    g.poly([(2, 31), (2, 17), (7, 10), (14, 7), (21, 8), (26, 12), (22, 12), (17, 16), (14, 22), (20, 31)], 'b')
    g.poly([(6, 13), (11, 9), (17, 8), (22, 10), (17, 11), (11, 14)], 'c')
    for (x, y) in ((8, 9), (13, 6), (19, 6), (24, 9), (27, 13), (5, 12)):
        g.ellipse(x - 1, y - 1, x + 1, y + 1, fill='W')
    g.line(16, 29, 16, 15, 'Y'); g.line(11, 15, 21, 15, 'Y'); g.line(11, 15, 11, 12, 'Y'); g.line(21, 15, 21, 12, 'Y'); g.line(16, 15, 16, 11, 'Y')
    g.px(11, 11, 'y'); g.px(16, 10, 'y'); g.px(21, 11, 'y')
    reg('ab_sup_tsunami', g)

ORDER = [soco_certeiro, pe_madrugada, casca_grossa, costas_largas, sup_trofeu, sup_ordem,
         combo, crosshair, notebook, club, pot, soup, boot_march, fury,
         disciplina_ferro, uivo_real, olho_sentinela, rota_real, medalha, osso, pata, sup_veredito, sup_matilha,
         pele_de_rocha, posto_firme, mao_leve, passo_sombra, diario, shuriken, sup_erupcao, sup_sombra,
         mente_aberta, notas_margens, raizes_firmes, seiva_viva, livro, folha, sup_palavra, sup_replantio,
         toque_gelo, sede_sombra, tesouro_degelo, banquete, floco, lanterna, sup_degelo, sup_convite,
         pegadinha, paisagem, ficha, zzz, sup_casa, sup_soneca,
         tambor, cache_festa, halo, asa, sup_tum, sup_peso,
         olhar_vilao, pulo_pipa, sup_coroa, sup_torcida,
         mare_contraria, maior_folego, sup_tsunami]
for f in ORDER:
    f()

def write_all():
    os.makedirs(OUT, exist_ok=True)
    for name, im in ICONS.items():
        im.save(os.path.join(OUT, name + '.png'))
    print(len(ICONS), 'ícones ab_*')

def contact(path):
    names = list(ICONS)
    cols = 8
    rows = (len(names) + cols - 1) // cols
    S = 128
    sheet = Image.new('RGBA', (cols * (S + 8) + 8, rows * (S + 8) + 8 + 40), (50, 52, 64, 255))
    for i, n in enumerate(names):
        x = 8 + (i % cols) * (S + 8); y = 8 + (i // cols) * (S + 8)
        sheet.alpha_composite(ICONS[n].resize((S, S), Image.NEAREST), (x, y))
    # linha em 24px
    for i, n in enumerate(names):
        x = 8 + i * 36; y = rows * (S + 8) + 8 + 8
        sheet.alpha_composite(ICONS[n].resize((24, 24), Image.NEAREST), (x, y))
    sheet.save(path)

if __name__ == '__main__':
    write_all()
    if SHEET:
        contact(SHEET)
