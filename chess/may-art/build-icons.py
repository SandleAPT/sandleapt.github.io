"""Original JIHO CHESS LAB May edition icons, drawn on a 24×24 grid.
Build: python may-art/build-icons.py (requires fonttools).
The font deliberately contains symbols only; Korean/English text and gameplay
pieces continue to use the site's existing typefaces.
"""
from pathlib import Path
from math import sin, cos, pi, hypot
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import newTable
from fontTools.ttLib.tables._c_m_a_p import CmapSubtable
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.colorLib.builder import buildCOLR,buildCPAL
import json

ROOT=Path(__file__).resolve().parent
ART={}
def points(s): return [tuple(map(float,a.split(','))) for a in s.split()]
def L(s): return ('stroke',points(s))
def F(s): return ('fill',points(s))
def E(x,y,rx,ry=None): return ('stroke',[(x+rx*cos(t*pi/12),y+(ry if ry is not None else rx)*sin(t*pi/12)) for t in range(25)])
def D(x,y,r): return ('fill',[(x+r*cos(t*pi/10),y+r*sin(t*pi/10)) for t in range(20)])
def A(x,y,rx,ry,start,end): return ('stroke',[(x+rx*cos((start+(end-start)*i/16)*pi/180),y+ry*sin((start+(end-start)*i/16)*pi/180)) for i in range(17)])
def R(x,y,w,h): return L(f'{x+2},{y} {x+w-2},{y} {x+w},{y+2} {x+w},{y+h-2} {x+w-2},{y+h} {x+2},{y+h} {x},{y+h-2} {x},{y+2} {x+2},{y}')
def S(x,y,r=5,inner=2.4): return ('stroke',[(x+(r if i%2==0 else inner)*cos(-pi/2+i*pi/5),y+(r if i%2==0 else inner)*sin(-pi/2+i*pi/5)) for i in range(11)])
def add(symbol,*shapes): ART[symbol]=shapes

# Navigation, learning, wallet and account.
add('♟',E(12,5.5,3),L('9.5,8 9,11 6.5,15 6.5,18 17.5,18 17.5,15 15,11 14.5,8'),L('5,18 5,21 19,21 19,18 5,18'))
add('👤',E(12,7,3.5),L('4,21 4,17 6,14.5 12,13 18,14.5 20,17 20,21 4,21'))
add('👥',E(9,7,3),A(15,7,3,3,-80,100),L('2,21 2,17 4.5,14 9,13 13.5,14 16,17 16,21 2,21'),L('17,13 20,15 22,18 22,21 19,21'))
add('🎓',L('2,8 12,3 22,8 12,13 2,8'),L('6,10 6,16 12,19 18,16 18,10'),L('22,8 22,16'),D(22,18,1))
add('🪙',E(12,12,9),E(12,12,6),L('12,8 12,16'),L('10,10 12,8 14,10'))
add('💎',L('3,8 7,3.5 17,3.5 21,8 12,21 3,8 21,8'),L('7,3.5 9,8 12,21 15,8 17,3.5'))
add('🛒',L('2,4 5,4 8,16 19,16 22,7 6,7'),L('10,11 18,11'),E(9,20,1.5),E(18,20,1.5))
add('🔒',R(5,10,14,11),A(12,10,5,6,180,360),D(12,14,1),L('12,15 12,17'))
add('🎟',L('3,6 21,6 21,9 18.5,10 18.5,14 21,15 21,18 3,18 3,15 5.5,14 5.5,10 3,9 3,6'),L('14,7 14,9'),L('14,11 14,13'),L('14,15 14,17'))
add('✅',R(3,3,18,18),L('7,12 10.5,15.5 17,8.5'))
add('🚫',E(12,12,9),L('5.7,5.7 18.3,18.3'))
add('⚠',L('12,3 22,21 2,21 12,3'),L('12,9 12,14'),D(12,17.5,1))
add('🔍',E(10,10,6),L('14.5,14.5 21,21'))
add('⚙',E(12,12,6.5),E(12,12,2.5),*[L(f'{12+6.5*cos(i*pi/4)},{12+6.5*sin(i*pi/4)} {12+9.6*cos(i*pi/4)},{12+9.6*sin(i*pi/4)}') for i in range(8)])
add('👑',L('3,7 7.5,12 12,4 16.5,12 21,7 19,18 5,18 3,7'),L('5,21 19,21'),D(3,5,1),D(12,2.3,.8),D(21,5,1))
add('🏆',L('7,4 17,4 17,10 15,14 12,16 9,14 7,10 7,4'),L('7,6 3,6 3,10 6,12 8,12'),L('17,6 21,6 21,10 18,12 16,12'),L('12,16 12,20 7,20 17,20'))
add('🏅',E(12,15,6),S(12,15,3,1.4),L('6,3 9.5,9 12,7 14.5,9 18,3'),L('9,3 12,7 15,3'))
add('🎖',L('7,3 17,3 17,8 12,11 7,8 7,3'),E(12,16,5),S(12,16,2.5,1.1))
add('📚',R(3,4,5,16),R(9,3,5,17),L('15,5 19,4 22,19 18,20 15,5'),L('4,15 7,15'),L('10,14 13,14'))
add('📖',L('12,6 7,3 2,4 2,19 7,18 12,21 17,18 22,19 22,4 17,3 12,6 12,21'),L('5,8 9,9'),L('5,12 9,13'),L('15,9 19,8'),L('15,13 19,12'))
add('🎒',R(5,6,14,15),A(12,6,3,3,180,360),R(8,13,8,5),L('5,10 19,10'),L('3,12 3,18'),L('21,12 21,18'))
add('🤖',R(4,6,16,14),L('12,6 12,3'),D(12,2.5,.8),E(8.5,11,1.2),E(15.5,11,1.2),L('8,16 16,16'),L('1.5,11 4,11'),L('20,11 22.5,11'))
add('🧩',L('3,4 9,4 9,7 11,9 13,7 13,4 20,4 20,10 17,10 15,12 17,14 20,14 20,21 13,21 13,18 11,16 9,18 9,21 3,21 3,14 6,14 8,12 6,10 3,10 3,4'))
add('🎮',L('7,6 17,6 20,9 22,17 20,19 16,15 8,15 4,19 2,17 4,9 7,6'),L('7,9 7,13'),L('5,11 9,11'),D(16,10,1),D(19,12,1))
add('🧠',L('12,5 9,3 6,4 4,7 2,10 3,15 6,17 7,20 10,21 12,19 14,21 17,20 18,17 21,15 22,10 20,7 18,4 15,3 12,5 12,19'),L('6,7 9,9 7,12 4,12'),L('18,7 15,9 17,12 20,12'),L('6,17 9,15 9,12'),L('18,17 15,15 15,12'))
add('🎯',E(12,12,9),E(12,12,5.5),E(12,12,2),L('12,12 21,3 21,7 17,7'))
add('🏹',A(7,12,10,10,-65,65),L('11,3 5,12 11,21'),L('3,12 22,12 18,9'),L('22,12 18,15'))
add('🔨',L('3,5 13,2 17,6 14,10 10,8 6,10 3,5'),L('11,9 14,12 5,21 2,18 11,9'))
add('⚔',L('3,3 7,4 19,16 16,19 4,7 3,3'),L('21,3 17,4 5,16 8,19 20,7 21,3'),L('14,18 19,13'),L('5,13 10,18'),L('17,19 20,22'),L('7,19 4,22'))
add('🥋',L('7,3 12,7 17,3 22,8 18,12 16,10 17,21 7,21 8,10 6,12 2,8 7,3'),L('7,3 16,12 9,14'),L('8,15 16,15'),L('12,15 10,19'),L('12,15 14,19'))
add('🏳',L('5,22 5,3 20,3 18,8 20,13 5,13'))
add('🧑',*ART['👤'])
add('🏫',L('3,21 3,8 12,3 21,8 21,21 3,21'),R(9,14,6,7),R(6,9,4,3),R(14,9,4,3))
add('🚀',L('8,15 7,9 12,3 17,2 21,3 20,8 15,16 9,17 8,15'),E(16,7,2),L('7,10 3,13 3,18 9,17'),L('15,16 14,21 9,21 10,17'),L('7,19 3,22'))
add('🧑‍🏫',E(6,7,3),L('2,21 2,16 6,13 10,15 10,21'),L('10,5 22,5 22,17 13,17'),L('12,13 18,9'),L('15,9 19,9'))
add('🧑‍🚀',E(12,9,6),R(7,7,10,6),L('6,21 6,17 9,15 15,15 18,17 18,21 6,21'),L('12,16 12,20'))

# Navigation arrows, status, documents and messaging.
add('▶',F('7,4 20,12 7,20'))
add('◀',F('17,4 4,12 17,20'))
add('↗',L('5,19 19,5 10,5'),L('19,5 19,14'))
add('⬇',L('12,3 12,19 5,12'),L('12,19 19,12'))
add('⬆',L('12,21 12,5 5,12'),L('12,5 19,12'))
add('🔖',L('6,3 18,3 18,21 12,17 6,21 6,3'),L('9,7 15,7'))
add('📁',L('3,6 10,6 12,8 21,8 21,20 3,20 3,6'),L('3,10 21,10'))
add('🗂',L('3,9 8,9 10,11 20,11 20,21 3,21 3,9'),L('5,9 5,5 12,5 14,7 21,7 21,10'),L('8,5 8,2 16,2 18,4 23,4 23,17'))
add('📋',R(5,5,14,16),R(9,2,6,5),L('8,11 16,11'),L('8,15 16,15'),L('8,18 14,18'))
add('📅',R(3,5,18,16),L('7,2.5 7,7'),L('17,2.5 17,7'),L('3,10 21,10'),D(8,14,1),D(12,14,1),D(16,14,1),D(8,18,1),D(12,18,1))
add('💾',L('4,3 17,3 21,7 21,21 4,21 4,3'),R(8,4,8,6),R(7,13,11,8),L('15,5 15,8'))
add('✏',L('3,21 5,15 17,3 21,7 9,19 3,21'),L('5,15 9,19'),L('14,6 18,10'))
add('🗑',L('4,6 20,6'),L('8,6 8,3 16,3 16,6'),L('6,6 7,21 17,21 18,6'),L('10,10 10,17'),L('14,10 14,17'))
add('📱',R(6,2,12,20),L('10,5 14,5'),D(12,19,1))
add('✉',R(3,5,18,14),L('3,6 12,13 21,6'),L('3,18 9,12'),L('21,18 15,12'))
add('📧',R(2.5,6,19,13),L('3,7 9,12'),E(14,12,4),E(14,12,1.5),L('15.5,10.5 15.5,14 18,14'))
add('📨',R(3,8,18,12),L('3,9 12,15 21,9'),L('12,2 12,8 8,4'),L('12,8 16,4'))
add('💌',R(3,6,18,14),L('3,7 12,14 21,7'),L('12,8 9,5 6,7 6,10 12,15 18,10 18,7 15,5 12,8'))
add('💬',L('4,4 20,4 22,6 22,16 19,18 10,18 5,22 5,18 2,16 2,6 4,4'),D(7,11,1),D(12,11,1),D(17,11,1))
add('📤',L('3,13 3,21 21,21 21,13'),L('12,16 12,3 7,8'),L('12,3 17,8'))
add('📥',L('3,13 3,21 21,21 21,13'),L('12,3 12,16 7,11'),L('12,16 17,11'))
add('☁',L('6,18 3,16 2,12 4,9 7,9 9,5 13,4 17,6 18,10 21,11 22,14 20,18 6,18'))
add('🌐',E(12,12,9),E(12,12,4.5,9),L('3,12 21,12'),A(12,8,8,2,0,180),A(12,16,8,2,180,360))
add('🌍',E(12,12,9),L('7,4 6,8 10,10 8,13 11,17 12,21'),L('17,5 14,7 16,11 20,11'),L('15,13 17,17 16,20'))
add('⏱',E(12,13,8),L('9,2 15,2'),L('12,2 12,5'),L('19,5 21,3'),L('12,8 12,13 16,15'))
add('🎵',L('10,17 10,4 20,2 20,15'),L('10,8 20,6'),E(7,18,3,2),E(17,16,3,2))
add('🎼',L('3,6 21,6'),L('3,10 21,10'),L('3,14 21,14'),L('3,18 21,18'),L('10,21 8,17 8,8 12,3 15,7 12,12 8,15 12,17 16,15 17,11'),D(13,21,1))
add('🧽',L('3,8 5,5 19,5 21,8 21,18 19,20 5,20 3,18 3,8'),L('3,10 21,10'),D(8,14,.8),D(15,15,.8),D(11,18,.8))

# Celebration and seasonal illustrations.
add('✨',L('12,2 14.5,9 22,12 14.5,14.5 12,22 9.5,14.5 2,12 9.5,9 12,2'),L('4,2 4,6'),L('2,4 6,4'))
add('⭐',S(12,12,10,4.5))
add('🌟',S(12,12,7.5,3.5),L('2,3 4,5'),L('20,5 22,3'),L('2,20 4,18'),L('20,18 22,20'))
add('🎁',R(3,8,18,13),L('2,8 22,8 22,12 2,12 2,8'),L('12,8 12,21'),L('12,8 6,7 4,4 6,2 9,3 12,8 15,3 18,2 20,4 18,7 12,8'))
add('🎀',L('12,11 4,5 2,7 2,16 4,18 12,13 20,18 22,16 22,7 20,5 12,11'),R(10,10,4,4),L('10,14 7,22 12,19 15,22 14,14'))
add('🎉',L('3,21 7,8 16,17 3,21'),L('6,15 9,19'),L('11,6 9,3'),L('16,9 18,5'),L('19,13 22,12'),D(15,3,.9),D(22,6,.9))
add('🎂',R(3,12,18,9),L('3,15 6,17 9,15 12,17 15,15 18,17 21,15'),L('7,12 7,7 9,7 9,12'),L('15,12 15,7 17,7 17,12'),L('8,5 8,2'),L('16,5 16,2'))
add('🎈',E(12,9,6.5,8),L('12,17 10,19 14,19 12,17'),L('12,19 10,21 13,23'),A(12,8,3.5,4,190,260))
add('🕯',R(8,10,8,11),L('12,10 12,7'),L('12,2 15,6 14,8 10,8 9,6 12,2'),L('8,15 11,15 11,18'))
add('❄',*[L(f'12,12 {12+9*cos(i*pi/3)},{12+9*sin(i*pi/3)}') for i in range(6)],*[L(f'{12+5*cos(i*pi/3+0.35)},{12+5*sin(i*pi/3+0.35)} {12+7.2*cos(i*pi/3)},{12+7.2*sin(i*pi/3)} {12+5*cos(i*pi/3-0.35)},{12+5*sin(i*pi/3-0.35)}') for i in range(6)])
add('⛄',E(12,8,4),E(12,17,6),L('7,3 17,3'),L('9,3 9,1 15,1 15,3'),D(10.5,7.5,.65),D(13.5,7.5,.65),L('12,9 15,10 12,10'),D(12,16,.8),D(12,20,.8),L('6,17 2,13'),L('18,17 22,13'))
add('🎄',L('12,2 6,9 9,9 4,15 8,15 2,20 22,20 16,15 20,15 15,9 18,9 12,2'),L('12,20 12,23'),D(10,12,.75),D(15,17,.75),D(7,18,.75))
add('🌲',L('12,2 6,10 9,10 4,16 8,16 2,20 22,20 16,16 20,16 15,10 18,10 12,2'),L('12,20 12,23'))
add('🌳',L('10,21 10,14 6,12'),L('14,21 14,14 18,11'),L('9,14 5,15 2,12 3,8 6,6 7,3 12,2 16,3 18,5 22,9 21,13 18,15 15,14'),L('6,22 18,22'))
add('🌿',L('4,22 19,3'),L('7,17 3,12 3,7 8,10 10,14'),L('12,11 11,5 13,2 16,5 16,8'),L('10,15 17,15 21,11 16,10 13,12'))
add('🪵',E(6,13,4,6),E(6,13,1.8,3),L('7,7 18,4 22,8 21,15 7,19'),L('12,10 19,8'),L('12,15 19,13'))
add('🌊',A(8,13,6,7,180,355),L('14,12 10,12 9,15 13,17 21,17'),L('2,20 7,18 12,20 17,18 22,20'))
add('🌌',E(12,12,9),A(12,12,5,3,0,310),S(7,6,2,1),D(16,8,.8),D(8,17,.8),D(18,15,.8))
add('🌑',E(12,12,9),F('12,3 16,4 19,7 21,12 19,17 16,20 12,21 8,20 5,17 3,12 5,7 8,4'))
add('💗',L('12,21 3,12 2,7 5,3 9,3 12,6 15,3 19,3 22,7 21,12 12,21'),L('12,15 8,11 8,8 10,7 12,9 14,7 16,8 16,11 12,15'))
add('💚',L('12,21 3,12 2,7 5,3 9,3 12,6 15,3 19,3 22,7 21,12 12,21'),L('6,12 10,12 12,9 14,14 16,12 19,12'))
add('🔥',L('12,2 17,8 17,12 20,9 22,14 20,19 16,22 8,22 4,19 2,14 5,9 8,12 8,7 12,2'),L('12,12 16,17 14,21 10,21 8,17 12,12'))
add('💥',L('12,2 15,8 21,5 19,11 23,14 17,16 18,22 12,19 6,22 7,16 1,14 5,11 3,5 9,8 12,2'),D(12,13,1.5))
add('⚡',F('14,2 4,14 11,14 9,22 20,10 13,10 14,2'))
add('🌀',A(12,12,9,9,20,340),A(12,12,5.5,5.5,340,650),A(12,12,2.5,2.5,10,270),D(12,12,.7))
add('🕳',E(12,14,10,6),E(12,14,6,3),E(12,14,2.5,1.3))
add('🪄',L('4,21 18,7 21,10 7,24 4,21'),L('14,11 17,14'),L('5,2 5,8'),L('2,5 8,5'),L('20,1 20,5'),L('18,3 22,3'))
add('🎨',L('12,3 18,4 21,7 22,12 19,14 15,13 13,15 14,19 12,21 6,20 3,16 2,10 6,5 12,3'),D(7,9,1.1),D(11,6.5,1.1),D(16,7,1.1),D(19,10,1.1),E(7,15,2,1.5))
add('👍',L('3,10 7,10 7,20 3,20 3,10'),L('7,11 11,7 12,3 15,3 16,6 15,10 20,10 22,13 19,20 7,20'))
add('🤝',L('2,9 6,5 10,8 14,5 22,10 18,18 15,20 12,19 9,21 2,14 2,9'),L('7,9 10,12 13,9 19,15'),L('7,15 11,19'),L('10,13 15,18'))
add('💣',E(11,14,8),L('14,7 16,4 19,4 21,2'),L('19,4 22,7'),L('18,2 18,0'),L('22,4 24,4'))
add('🐾',E(12,16,5,4),E(4,10,2.1,2.7),E(9,5,2.2,2.7),E(15,5,2.2,2.7),E(20,10,2.1,2.7))
add('⛺',L('2,21 12,3 22,21 2,21'),L('7,21 12,12 17,21'),L('12,3 15,3'))
add('🥩',L('2,12 5,7 11,3 18,4 21,8 22,14 18,20 10,21 4,18 2,12'),L('6,12 10,7 16,7 18,11 16,16 10,18 6,15 6,12'),E(12,12,2.5,2))
add('🍖',L('5,4 12,3 18,7 19,12 15,16 10,16 6,12 5,4'),L('14,16 16,19 19,18 21,20 19,22 16,21 14,23 12,21 13,19 11,16'))
add('🍞',L('3,19 3,9 5,5 10,3 17,4 21,8 21,19 3,19'),L('8,7 10,10'),L('13,6 15,9'),L('17,7 19,10'))
add('🫘',L('3,8 8,5 12,7 12,12 8,16 3,15 2,12 3,8'),L('13,11 18,8 22,11 22,16 18,21 13,20 12,16 13,11'),L('6,9 8,11 7,13'),L('16,12 18,14 17,17'))
add('🦴',L('7,7 5,3 2,3 1,6 4,9 3,12 6,13 9,10 14,15 13,18 16,21 19,21 21,18 19,15 22,12 20,9 17,9 15,12 10,7 11,4 8,2 5,3'))

# Space, fantasy and creatures: distinguish every original symbol.
add('🛸',A(12,10,6,6,180,360),E(12,12,10,4),A(12,12,7.5,6,0,180),D(7,12,1),D(12,12,1),D(17,12,1),L('9,19 7,22'),L('15,19 17,22'))
add('👽',L('12,2 18,4 21,9 19,15 15,20 12,22 9,20 5,15 3,9 6,4 12,2'),E(8,11,2.5,3),E(16,11,2.5,3),L('10,17 14,17'))
add('👾',L('4,20 4,16 2,16 2,10 5,10 5,6 8,6 8,3 10,6 14,6 16,3 16,6 19,6 19,10 22,10 22,16 20,16 20,20 16,20 16,17 8,17 8,20 4,20'),D(8,11,1.3),D(16,11,1.3))
add('🐙',A(12,10,7,8,180,360),L('5,10 5,15 2,18 4,20 8,17 8,21 10,22 12,18 14,22 16,21 16,17 20,20 22,18 19,15 19,10'),D(9,10,1),D(15,10,1),A(12,13,2,1.5,0,180))
add('🦕',L('3,18 2,13 6,15 9,10 10,4 13,2 17,3 19,6 15,7 14,12 20,13 22,17 20,21 16,21 16,17 10,17 9,21 5,21 5,18 3,18'),D(16,4.5,.8))
add('🐉',L('3,18 6,11 10,7 14,9 16,4 20,2 18,7 22,9 20,13 15,13 12,18 17,20 21,17 22,21 15,22 8,20 3,18'),L('10,7 6,3 5,9'),L('7,12 3,7 3,15'),D(19,8,.9),L('16,13 18,16'))
add('🦏',L('2,13 5,8 12,7 16,11 20,8 22,13 20,16 17,16 16,21 13,21 12,17 7,17 6,21 3,21 3,16 2,13'),L('19,11 20,4 22,12'),D(17.5,12,.8))
add('🐅',L('5,5 3,2 2,6 4,8 3,13 6,19 12,22 18,19 21,13 20,8 22,6 21,2 19,5 12,3 5,5'),L('12,4 12,8'),L('6,8 9,10'),L('18,8 15,10'),L('5,14 8,14'),L('19,14 16,14'),D(8,11,.9),D(16,11,.9),L('10,15 12,16 14,15 12,16 12,19'))
add('🐢',E(11,13,8,6),E(20,11,2.5,2.5),D(21,10.5,.5),L('7,18 5,21 3,20 4,16'),L('15,18 17,21 19,20 18,16'),L('3,13 1,16'),L('8,8 15,8 16,13 12,18 6,14 8,8'),L('8,8 12,12 16,13'))
add('🦜',L('12,3 17,3 20,6 23,8 18,10 17,14 14,17 11,22 8,18 4,17 6,13 5,8 8,4 12,3'),D(16,6,.9),L('6,13 10,8 15,11 14,15 10,17'),L('10,22 7,22'))
add('🦁',L('12,2 16,4 20,3 20,7 23,10 21,14 22,18 17,19 14,23 10,21 6,23 4,19 1,17 3,12 1,8 5,7 5,3 9,4 12,2'),E(12,12,6.5),D(9,10,.9),D(15,10,.9),L('10,14 12,15 14,14 12,15 12,18'))
add('🦉',L('4,4 9,6 12,4 15,6 20,4 22,12 19,19 12,22 5,19 2,12 4,4'),E(8,11,3.5),E(16,11,3.5),D(8,11,1),D(16,11,1),L('10,15 12,18 14,15'),L('6,20 6,23'),L('18,20 18,23'))
add('🥷',L('12,2 18,4 21,8 21,17 17,22 7,22 3,17 3,8 6,4 12,2'),L('3,9 21,9 21,14 3,14'),D(8,11.5,1),D(16,11.5,1),L('18,4 22,2 21,7'))
add('🐗',L('5,6 8,3 11,5 16,5 20,3 21,8 22,13 19,19 12,22 5,19 2,13 3,8 5,6'),E(12,16,5,3),D(10,16,.8),D(14,16,.8),D(7,10,.9),D(17,10,.9),L('6,17 3,18 3,14'),L('18,17 21,18 21,14'))
add('⚓',E(12,4,2),L('12,6 12,21'),L('7,10 17,10'),A(12,12,9,9,0,180),L('3,12 2,16 6,15'),L('21,12 22,16 18,15'))
add('⛵',L('12,2 12,17 2,17 12,2'),L('14,5 21,17 14,17 14,5'),L('2,19 22,19 19,22 5,22 2,19'))
add('🧭',E(12,12,9),L('16,7 14,14 7,17 10,10 16,7'),L('12,2 12,5'),L('12,19 12,22'))
add('🏴',L('4,22 4,3 19,5 19,14 4,12'))
add('☠',E(12,9,6),L('9,15 9,18 15,18 15,15'),D(9,9,1),D(15,9,1),L('7,20 17,23'),L('17,20 7,23'))
add('🏴‍☠',L('3,22 3,3 22,3 22,16 3,16'),E(12,8,3.5),D(10.8,8,.6),D(13.2,8,.6),L('11,11 11,12 13,12 13,11'),L('7,12 17,15'),L('17,12 7,15'))
# The colored status dots keep their original rank/status meanings; small
# secondary shapes also distinguish them in a monochrome fallback.
for symbol,inside in [
 ('⚪',()),('⚫',(D(12,12,5),)),('🟢',(L('7,12 10,15 17,8'),)),
 ('🔴',(L('8,8 16,16'),L('16,8 8,16'))),('🟡',(S(12,12,4.5,2),)),
 ('🔵',(E(12,12,4),)),('🟤',(L('8,9 16,9'),L('8,15 16,15')))]:
 add(symbol,E(12,12,9),*inside)
# A distinct rocket head is used in the astronaut ligature; the user's text
# remains unchanged including variation selectors and joined sequences.
# Matching navigation marks; no letters, digits or ordinary chess pieces.
add('↻',A(12,12,8.5,8.5,-35,285),L('12,3 19,3 19,10'))
add('⇅',L('7,20 7,4 3,8'),L('7,4 11,8'),L('17,4 17,20 13,16'),L('17,20 21,16'))
add('←',L('21,12 3,12 10,5'),L('3,12 10,19'))
add('→',L('3,12 21,12 14,5'),L('21,12 14,19'))
add('↓',*ART['⬇']);add('↑',*ART['⬆'])
add('✕',L('5,5 19,19'),L('19,5 5,19'))
add('✖',*ART['✕'])
add('✓',L('4,12 9,17 20,6'))
add('■',F('5,5 19,5 19,19 5,19'))

def glyph_name(symbol): return 'u'+'_'.join(f'{ord(c):X}' for c in symbol)
def rounded_polygon(pen, poly):
    if len(poly)<3:return
    # All contours have the same direction, so overlapping round line
    # segments form a single filled stroke under nonzero winding.
    area=sum(x1*y2-x2*y1 for (x1,y1),(x2,y2) in zip(poly,poly[1:]+poly[:1]))
    if area<0:poly=list(reversed(poly))
    coords=[(round(44+x*38),round((22-y)*38)) for x,y in poly]
    pen.moveTo(coords[0])
    for p in coords[1:]:pen.lineTo(p)
    pen.closePath()
def disk(pen,x,y,r,n=12):
    rounded_polygon(pen,[(x+r*cos(i*2*pi/n),y+r*sin(i*2*pi/n)) for i in range(n)])
def draw_glyph(shapes,width=1.65):
    pen=TTGlyphPen(None);r=width/2
    for kind,pts in shapes:
        if kind=='fill':
            rounded_polygon(pen,pts);continue
        for (x1,y1),(x2,y2) in zip(pts,pts[1:]):
            dx=x2-x1;dy=y2-y1;length=hypot(dx,dy)
            if length<.00001:continue
            nx=-dy/length*r;ny=dx/length*r
            rounded_polygon(pen,[(x1+nx,y1+ny),(x2+nx,y2+ny),(x2-nx,y2-ny),(x1-nx,y1-ny)])
        for x,y in (pts[:-1] if pts[0]==pts[-1] else pts):disk(pen,x,y,r,10)
    glyph=pen.glyph()
    if len(glyph.flags):glyph.flags[0]|=0x40 # TrueType OVERLAP_SIMPLE
    return glyph

def make_font():
    glyphs={'.notdef':draw_glyph((R(4,3,16,18),)), 'join':TTGlyphPen(None).glyph()}
    cmap={0x200D:'join'}
    for symbol,shapes in ART.items():
        name=glyph_name(symbol);glyphs[name]=draw_glyph(shapes)
        if len(symbol)==1:cmap[ord(symbol)]=name
    # Optional color stays limited to status categories; the original line
    # artwork elsewhere inherits the foreground, including dark dialogs.
    colors={'⚪':(0.96,0.96,0.93,1),'⚫':(.12,.16,.15,1),'🟢':(.35,.68,.44,1),'🔴':(.88,.37,.37,1),'🟡':(.94,.76,.30,1),'🔵':(.38,.64,.86,1),'🟤':(.65,.43,.26,1)}
    layers={};palette=[]
    for symbol,color in colors.items():
        base=glyph_name(symbol);fill=base+'_fill'
        glyphs[fill]=draw_glyph((D(12,12,8.25),))
        layers[base]=[(fill,len(palette)),(base,0xFFFF)]
        palette.append(color)
    fb=FontBuilder(1000,isTTF=True)
    names=list(glyphs)
    fb.setupGlyphOrder(names);fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics({n:(0,0) if n=='join' else (1000,glyphs[n].xMin) for n in names})
    fb.setupHorizontalHeader(ascent=880,descent=-160,lineGap=0)
    fb.setupNameTable({'familyName':'Jiho May Art','styleName':'Regular','uniqueFontIdentifier':'JIHO-May-Art-2027-1','fullName':'Jiho May Art','psName':'JihoMayArt','version':'Version 1.0'})
    fb.setupOS2(sTypoAscender=880,sTypoDescender=-160,sTypoLineGap=0,usWinAscent=950,usWinDescent=180)
    fb.setupPost()
    font=fb.font
    # Explicit Unicode variation mappings prevent the platform from swapping
    # our art out for its regular emoji on emoji/text presentation sequences.
    vs=CmapSubtable.newSubtable(14);vs.platformID=0;vs.platEncID=5;vs.language=0
    vs.cmap={}
    vs.uvsDict={v:[(cp,name) for cp,name in sorted(cmap.items()) if cp!=0x200D] for v in (0xFE0E,0xFE0F)}
    font['cmap'].tables.append(vs)
    ligatures=[s for s in ART if '\u200d' in s]
    features='languagesystem DFLT dflt; languagesystem latn dflt; languagesystem hang dflt; feature rlig {\n'
    for s in ligatures:
        features+='sub '+' '.join(cmap[ord(c)] for c in s)+' by '+glyph_name(s)+';\n'
    features+='} rlig;'
    addOpenTypeFeaturesFromString(font,features)
    font['COLR']=buildCOLR(layers,version=0,glyphMap=font.getReverseGlyphMap())
    font['CPAL']=buildCPAL([palette])
    # A WOFF v1 file is compressed by zlib and has broad browser support.
    font['head'].created=font['head'].modified=3880000000
    font.recalcTimestamp=False
    font.flavor='woff'
    font.save(ROOT/'may-icons.woff')
    (ROOT/'icons.json').write_text(json.dumps({'symbols':list(ART),'ligatures':ligatures,'version':1},ensure_ascii=False,indent=2)+'\n',encoding='utf8')

def preview_sheet():
    # Generated from the exact same hand-drawn geometric primitives.
    cols=10;cell=80;rows=(len(ART)+cols-1)//cols
    svg=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{cols*cell}" height="{rows*cell}" viewBox="0 0 {cols*cell} {rows*cell}"><rect width="100%" height="100%" fill="#f5f3eb"/>']
    for index,(symbol,shapes) in enumerate(ART.items()):
        x=(index%cols)*cell+17;y=(index//cols)*cell+12
        svg.append(f'<g transform="translate({x} {y}) scale(1.9)" stroke="#254d3e" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">')
        for kind,pts in shapes:
            p=' '.join(f'{a:.3f},{b:.3f}' for a,b in pts)
            svg.append(f'<polygon points="{p}" fill="#254d3e" stroke="none"/>' if kind=='fill' else f'<polyline points="{p}"/>')
        svg.append('</g>')
        svg.append(f'<text x="{x+22.5}" y="{y+57}" text-anchor="middle" font-size="8" fill="#55665b" font-family="sans-serif">{"+".join(f"{ord(c):X}" for c in symbol if ord(c)!=0x200d)}</text>')
    svg.append('</svg>')
    (Path('/tmp')/'jiho-may-icon-sheet.svg').write_text(''.join(svg),encoding='utf8')

if __name__=='__main__':
    make_font()
    preview_sheet()
