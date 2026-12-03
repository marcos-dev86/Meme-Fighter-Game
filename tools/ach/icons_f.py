"""Conquistas da Parte 5: combate (combo, vitória perfeita, sequência, defesa, ultimate), missões e as SECRETAS."""
from .kit import *  # noqa: F401,F403
from .kit import icon


@icon('combo_5')   # faísca de impacto pequena
def _(p):
    p.star(8, 8, 6, Y, 2.4)
    p.star(8, 8, 3.2, W, 1.4)
    p.pts(O, (2, 3), (13, 13), (13, 3), (2, 13))


@icon('combo_10')   # halter pesado
def _(p):
    p.rect(2, 4, 4, 11, DG); p.rect(11, 4, 13, 11, DG)
    p.rect(1, 6, 1, 9, G); p.rect(14, 6, 14, 9, G)
    p.rect(5, 7, 10, 8, LG)
    p.vline(3, 5, 6, G); p.vline(12, 5, 6, G)


@icon('combo_20')   # raio
def _(p):
    p.poly([(9, 1), (3, 9), (7, 9), (5, 14), (12, 6), (8, 6), (10, 1)], Y)
    p.poly([(9, 3), (6, 8), (9, 8), (7, 11), (10, 7), (7, 7)], W)


@icon('combo_30')   # liquidificador
def _(p):
    p.poly([(3, 2), (12, 2), (11, 10), (4, 10)], LB)
    p.poly([(4, 3), (6, 3), (6, 9), (5, 9)], W)
    p.rect(2, 1, 13, 2, DG)
    p.rect(4, 10, 11, 14, DG); p.rect(6, 11, 9, 12, R)
    p.pts(Y, (7, 6), (8, 5), (9, 7), (6, 8))


@icon('combo_50')   # infinito (arte em texto)
def _(p):
    art = ['..XXX..XXX..',
           '.X...XX...X.',
           'X.....X.....X'[:12],
           '.X...XX...X.',
           '..XXX..XXX..']
    for y, row in enumerate(art):
        for x, ch in enumerate(row):
            if ch == 'X':
                p.px(2 + x, 5 + y, LP if (x + y) % 2 else P)
                p.px(2 + x, 6 + y, P)
    p.pts(Y, (2, 3), (13, 3), (2, 12), (13, 12))




@icon('perfect_1')   # escudo com visto
def _(p):
    p.poly([(2, 2), (13, 2), (13, 8), (8, 14), (2, 8)], B)
    p.poly([(4, 3), (12, 3), (12, 8), (8, 12), (4, 8)], LB)
    p.pts(W, (5, 8), (6, 9), (7, 10), (8, 9), (9, 8), (10, 7), (11, 6))
    p.pts(DB, (5, 7), (6, 8), (7, 9))


@icon('perfect_10')   # fantasma intocável
def _(p):
    p.oval(3, 1, 12, 9, W)
    p.rect(3, 5, 12, 13, W)
    p.pts((0, 0, 0, 0), (4, 13), (7, 13), (10, 13))
    p.pts(LG, (5, 13), (6, 13), (8, 13), (9, 13))
    p.rect(5, 5, 6, 7, BK); p.rect(9, 5, 10, 7, BK)
    p.rect(7, 9, 8, 9, DG)
    p.pts(CY, (2, 2), (13, 3), (14, 10))


@icon('streak_5')   # chama
def _(p):
    p.poly([(8, 1), (12, 7), (12, 11), (9, 14), (6, 14), (3, 11), (3, 7), (6, 5)], O)
    p.poly([(8, 5), (10, 9), (10, 11), (8, 13), (6, 13), (5, 11), (6, 8)], Y)
    p.rect(7, 11, 8, 13, W)


@icon('streak_10')   # chama grande vermelha
def _(p):
    p.poly([(8, 0), (13, 6), (14, 10), (11, 14), (5, 14), (2, 10), (3, 6), (6, 4)], DR)
    p.poly([(8, 3), (12, 8), (12, 11), (10, 13), (6, 13), (4, 11), (5, 8), (7, 6)], R)
    p.poly([(8, 7), (10, 10), (9, 13), (7, 13), (6, 10)], O)
    p.rect(7, 11, 8, 13, Y)


@icon('streak_25')   # chama azul com estrela
def _(p):
    p.poly([(8, 2), (12, 7), (12, 11), (9, 14), (6, 14), (3, 11), (3, 7), (6, 5)], B)
    p.poly([(8, 6), (10, 9), (10, 11), (8, 13), (6, 13), (5, 11), (6, 9)], CY)
    p.rect(7, 10, 8, 13, W)
    p.star(8, 3, 3, Y, 1.2)


@icon('wins_250')   # engrenagem
def _(p):
    p.oval(3, 3, 12, 12, G)
    for x, y in ((7, 0), (7, 13), (0, 7), (13, 7), (2, 2), (12, 2), (2, 12), (12, 12)):
        p.rect(x, y, x + 1, y + 1, DG)
    p.oval(5, 5, 10, 10, DG)
    p.oval(6, 6, 9, 9, Y)


@icon('wins_500')   # cinturão de campeão
def _(p):
    p.rect(1, 5, 14, 10, DBR)
    p.rect(1, 6, 14, 9, BR)
    p.oval(4, 3, 11, 12, Y)
    p.oval(5, 4, 10, 11, DY)
    p.star(7.5, 7.5, 3, W, 1.3)
    p.pts(Y, (2, 7), (13, 8))


@icon('hits_500')   # punho
def _(p):
    p.rect(4, 5, 12, 11, SK)
    p.vline(7, 5, 7, DO); p.vline(9, 5, 7, DO); p.vline(11, 5, 7, DO)
    p.rect(3, 8, 5, 10, SK)
    p.rect(5, 11, 11, 14, DBR)
    p.hline(4, 12, 11, BR)
    p.pts(Y, (1, 4), (1, 7), (2, 2))


@icon('hits_5000')   # nuvem chovendo golpes
def _(p):
    p.oval(2, 2, 9, 8, LG); p.oval(6, 1, 13, 8, G); p.rect(3, 5, 12, 8, LG)
    for x, y in ((3, 10), (6, 11), (9, 10), (12, 11), (4, 13), (8, 13)):
        p.pts(R, (x, y), (x, y + 1))
    p.pts(Y, (11, 12), (13, 13))


@icon('blocks_100')   # parede de tijolos
def _(p):
    p.rect(1, 2, 14, 13, BR)
    for y in (5, 8, 11):
        p.hline(1, 14, y, DBR)
    for x in (5, 10):
        p.vline(x, 2, 4, DBR); p.vline(x, 8, 10, DBR)
    for x in (3, 8, 13):
        p.vline(x, 5, 7, DBR); p.vline(x, 11, 13, DBR)
    p.hline(1, 14, 2, LBR)


@icon('ults_10')   # explosão laranja
def _(p):
    p.star(8, 8, 7, O, 3.2)
    p.star(8, 8, 4.6, Y, 2.2)
    p.oval(6, 6, 9, 9, W)


@icon('ults_50')   # explosão vermelha com onda
def _(p):
    p.star(8, 8, 7.6, DR, 3.6)
    p.star(8, 8, 5.8, R, 2.8)
    p.star(8, 8, 3.8, Y, 1.8)
    p.pts(W, (7, 7), (8, 8))


@icon('comeback')   # seta para cima (virada)
def _(p):
    p.poly([(8, 1), (14, 8), (10, 8), (10, 14), (6, 14), (6, 8), (2, 8)], DGR)
    p.poly([(8, 3), (12, 7), (9, 7), (9, 13), (7, 13), (7, 7), (4, 7)], GR)
    p.vline(8, 5, 12, LGR)
    p.pts(Y, (1, 3), (14, 12), (13, 2))



@icon('clutch')   # coração quase vazio
def _(p):
    p.oval(2, 3, 7, 8, DR); p.oval(8, 3, 13, 8, DR)
    p.poly([(2, 7), (13, 7), (8, 13)], DR)
    p.rect(5, 9, 10, 10, R); p.pts(R, (7, 11), (8, 11))
    p.pts(W, (4, 4), (3, 5))
    p.vline(7, 3, 6, BK)


@icon('quick')   # cronômetro
def _(p):
    p.oval(2, 3, 13, 14, W)
    p.oval(3, 4, 12, 13, LG)
    p.rect(6, 1, 9, 2, DG); p.rect(7, 2, 8, 3, DG)
    p.line(8, 8, 8, 5, R); p.line(8, 8, 11, 9, BK)
    p.pts(Y, (13, 2), (14, 3))


@icon('sweep')   # vassoura
def _(p):
    p.line(12, 1, 6, 9, BR, 2)
    p.poly([(3, 9), (9, 8), (13, 13), (4, 14)], Y)
    p.poly([(4, 10), (9, 9), (12, 13), (5, 13)], DY)
    p.vline(5, 10, 13, Y); p.vline(8, 10, 13, Y)


@icon('finisher_ult')   # corte de katana
def _(p):
    p.line(2, 13, 12, 2, W, 2)
    p.line(3, 14, 13, 3, LG)
    p.rect(1, 12, 4, 14, DBR); p.pts(Y, (3, 11))
    p.spark(12, 12, 2, Y); p.spark(4, 4, 2, O)
    p.pts(R, (11, 6), (12, 5), (13, 4))


@icon('timeout_win')   # ampulheta
def _(p):
    p.rect(2, 1, 13, 2, BR); p.rect(2, 13, 13, 14, BR)
    p.poly([(3, 3), (12, 3), (8, 8), (12, 12), (3, 12), (7, 8)], LB)
    p.poly([(5, 4), (10, 4), (8, 7)], Y)
    p.poly([(5, 12), (10, 12), (8, 10)], Y)
    p.vline(8, 8, 10, Y)


@icon('lose_10')   # curativo
def _(p):
    p.poly([(2, 5), (4, 3), (13, 12), (11, 14)], SK)
    p.poly([(3, 5), (4, 4), (12, 12), (11, 13)], LBR)
    p.rect(6, 6, 9, 9, W)
    p.pts(DBR, (7, 7), (8, 8), (7, 8), (8, 7))
    p.pts(R, (11, 3), (12, 2), (13, 3), (3, 12), (2, 13), (3, 13))


@icon('lose_50')   # broto que não desiste
def _(p):
    p.rect(2, 11, 13, 14, DBR); p.rect(3, 10, 12, 11, BR)
    p.vline(8, 5, 10, GR); p.vline(7, 5, 10, DGR)
    p.poly([(8, 6), (13, 2), (13, 6), (9, 8)], LGR)
    p.poly([(7, 7), (2, 3), (2, 7), (6, 9)], GR)
    p.pts(W, (12, 3), (3, 4))


@icon('versus_100')   # joystick de fliperama
def _(p):
    p.oval(5, 1, 10, 6, R); p.pts(W, (6, 2))
    p.vline(7, 6, 9, G); p.vline(8, 6, 9, DG)
    p.rect(1, 9, 14, 14, DB); p.rect(2, 9, 13, 10, B)
    p.oval(10, 10, 12, 12, Y); p.oval(12, 11, 13, 13, GR)
    p.pts(W, (3, 12), (4, 12))


@icon('missions_10')   # prancheta
def _(p):
    p.rect(3, 2, 12, 14, BR); p.rect(4, 4, 11, 13, W)
    p.rect(6, 1, 9, 3, DG)
    p.hline(5, 10, 6, LG); p.hline(5, 10, 9, LG); p.hline(5, 10, 12, LG)
    p.pts(GR, (5, 5), (4, 5), (5, 8), (4, 8), (5, 11), (4, 11))


@icon('missions_50')   # distintivo de xerife
def _(p):
    p.star(8, 8, 7.4, DY, 4.2)
    p.star(8, 8, 6, Y, 3.4)
    p.oval(6, 6, 9, 9, DY)
    p.pts(W, (4, 5), (5, 4))


@icon('missions_150')   # chave da cidade
def _(p):
    p.oval(1, 2, 7, 8, Y); p.oval(3, 4, 5, 6, 0)
    p.rect(7, 5, 14, 6, Y); p.rect(7, 5, 14, 5, DY)
    p.rect(11, 7, 12, 9, Y); p.rect(14, 7, 14, 10, Y)
    p.pts(W, (2, 3), (3, 3))
    p.rect(3, 5, 4, 5, (0, 0, 0, 0)); p.rect(4, 4, 4, 5, DG)


@icon('diamonds_1000')   # diamante
def _(p):
    p.poly([(2, 5), (5, 2), (11, 2), (14, 5), (8, 14)], CY)
    p.poly([(2, 5), (14, 5), (8, 14)], B)
    p.poly([(5, 2), (8, 5), (11, 2)], LB)
    p.vline(8, 5, 12, LB)
    p.pts(W, (4, 4), (5, 3), (10, 3))


@icon('story_poseidon')   # máscara de ninja do mar
def _(p):
    p.oval(2, 1, 13, 13, DB)
    p.rect(2, 5, 13, 9, BK)
    p.rect(4, 6, 6, 7, W); p.rect(9, 6, 11, 7, W)
    p.pts(CY, (5, 6), (10, 6))
    p.pts(LB, (3, 12), (4, 13), (6, 13), (7, 12), (9, 12), (10, 13), (12, 13), (13, 12))
    p.pts(B, (3, 3), (12, 3))


@icon('sec_night')   # coruja
def _(p):
    p.oval(3, 2, 12, 13, BR)
    p.poly([(3, 2), (5, 0), (6, 3)], DBR); p.poly([(12, 2), (10, 0), (9, 3)], DBR)
    p.oval(4, 4, 7, 8, Y); p.oval(8, 4, 11, 8, Y)
    p.rect(5, 5, 6, 7, BK); p.rect(9, 5, 10, 7, BK)
    p.poly([(7, 8), (9, 8), (8, 10)], O)
    p.hline(5, 10, 11, LBR); p.hline(6, 9, 12, LBR)
    p.pts(Y, (14, 1), (1, 1))


@icon('sec_pause')   # botão de pausa
def _(p):
    p.oval(1, 1, 14, 14, DG)
    p.oval(2, 2, 13, 13, G)
    p.rect(5, 4, 6, 11, W); p.rect(9, 4, 10, 11, W)


@icon('sec_1hp')   # coração por um fio
def _(p):
    p.vline(8, 0, 4, W)
    p.oval(4, 5, 7, 8, R); p.oval(8, 5, 11, 8, R)
    p.poly([(4, 7), (11, 7), (8, 13)], R)
    p.pts(W, (5, 6), (4, 7))
    p.pts(Y, (13, 12), (2, 11))


@icon('sec_flawless3')   # medalha de 3 estrelas
def _(p):
    p.poly([(4, 0), (7, 0), (8, 6), (5, 6)], B); p.poly([(8, 0), (11, 0), (10, 6), (7, 6)], R)
    p.oval(3, 6, 12, 15, Y); p.oval(4, 7, 11, 14, DY)
    p.pts(W, (6, 10), (8, 9), (10, 10), (8, 12))
    p.pts(W, (7, 11), (9, 11))


@icon('sec_wall')   # torre de pedra
def _(p):
    p.rect(3, 4, 12, 14, G)
    for x in (3, 6, 9, 12):
        p.rect(x, 1, x + 1, 4, G)
    p.hline(3, 12, 8, DG); p.hline(3, 12, 11, DG)
    p.vline(7, 5, 7, DG); p.vline(5, 9, 10, DG); p.vline(10, 9, 10, DG)
    p.rect(6, 11, 9, 14, BK)
    p.pts(LG, (4, 5), (4, 6))


@icon('sec_triple_ult')   # três estrelas
def _(p):
    p.star(8, 4, 4, Y, 1.8)
    p.star(4, 11, 4, O, 1.8)
    p.star(12, 11, 4, R, 1.8)
    p.pts(W, (8, 4), (4, 11), (12, 11))


@icon('sec_glory')   # louros com estrela
def _(p):
    for k in range(6):
        p.pts(GR, (2 + (k % 2), 12 - 2 * k)); p.pts(DGR, (3 + (k % 2), 11 - 2 * k))
        p.pts(GR, (13 - (k % 2), 12 - 2 * k)); p.pts(DGR, (12 - (k % 2), 11 - 2 * k))
    p.star(8, 7, 4.6, Y, 2.0)
    p.pts(W, (8, 6), (7, 7))
    p.rect(6, 13, 9, 14, DY)


@icon('sec_hardcore_perfect')   # caveira com auréola
def _(p):
    p.oval(5, 0, 10, 2, Y); p.oval(6, 1, 9, 1, 0)
    p.oval(3, 3, 12, 11, W)
    p.rect(5, 10, 10, 13, W)
    p.rect(4, 6, 6, 8, BK); p.rect(9, 6, 11, 8, BK)
    p.pts(R, (5, 7), (10, 7))
    p.pts(BK, (7, 9), (8, 9)); p.vline(6, 11, 13, LG); p.vline(9, 11, 13, LG)


@icon('sec_rematch')   # refazer (seta circular)
def _(p):
    T = (0, 0, 0, 0)
    p.oval(2, 3, 13, 14, B); p.oval(4, 5, 11, 12, T)
    p.rect(8, 2, 15, 7, T)
    p.poly([(7, 0), (14, 4), (7, 8)], LB)
    p.pts(Y, (7, 9), (8, 9), (7, 10), (8, 10))



@icon('sec_polyglot')   # globo
def _(p):
    p.oval(1, 1, 14, 14, B)
    p.oval(2, 2, 13, 13, DB)
    p.poly([(3, 4), (7, 3), (8, 6), (5, 8), (3, 7)], GR)
    p.poly([(9, 8), (12, 7), (12, 11), (10, 12)], GR)
    p.hline(2, 13, 8, LB); p.vline(8, 2, 13, LB)
    p.pts(W, (4, 3), (5, 3), (3, 5))


@icon('sec_seabeast_flawless')   # shuriken azul
def _(p):
    p.poly([(8, 0), (10, 6), (8, 8), (6, 6)], B)
    p.poly([(15, 8), (9, 10), (8, 8), (9, 6)], DB)
    p.poly([(8, 15), (6, 10), (8, 8), (10, 10)], B)
    p.poly([(0, 8), (6, 6), (8, 8), (6, 10)], DB)
    p.oval(6, 6, 9, 9, BK); p.pts(CY, (7, 7), (8, 8))
    p.pts(LB, (8, 2), (13, 8), (8, 13), (2, 8))
