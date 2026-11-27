#!/usr/bin/env python3
"""Generates the Phakula M logo set as pure-path SVGs (no font dependency)."""
import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FD='/tmp/fonts/fontsource-cormorant-garamond/files/'
OUT=os.path.join(ROOT,'assets','img','logo')
NAVY,IVORY,BRASS,BRASS_L='#0F2A44','#FAF8F3','#8A6A1F','#D4B266'
fonts={w:TTFont(FD+f'cormorant-garamond-latin-{w}-normal.woff') for w in (600,700)}

def text_path(s,size,x,y,weight=700,track=0.0):
    f=fonts[weight];gs=f.getGlyphSet();cmap=f.getBestCmap();upm=f['head'].unitsPerEm;sc=size/upm
    pen=SVGPathPen(gs);cx=x
    for ch in s:
        g=cmap.get(ord(ch));
        if g is None: cx+=size*0.3;continue
        tp=TransformPen(pen,(sc,0,0,-sc,cx,y));gs[g].draw(tp)
        cx+=gs[g].width*sc+track*size
    return pen.getCommands(), cx-x-track*size

def width(s,size,weight=700,track=0.0): return text_path(s,size,0,0,weight,track)[1]

def mark(dark=False):
    """100x100 diamond: navy top, brass base, ivory column dividing P and M."""
    lo = BRASS_L if dark else BRASS
    p,_=text_path('P',30,17,61,700); m,_=text_path('M',30,58.5,61,700)
    outline = f'<path d="M50 3 97 50 50 97 3 50Z" fill="none" stroke="{BRASS_L}" stroke-width="2"/>' if dark else ''
    return (f'<path d="M50 2 98 50 50 98 2 50Z" fill="{NAVY}"/>'
            f'<path d="M24 76H76L50 98Z" fill="{lo}"/>'
            f'<path d="M41 24H59L57.5 28H42.5Z" fill="{BRASS_L}"/>'          # capital
            f'<path d="M45.5 29h9v31h-9z" fill="{BRASS_L}"/>'                    # shaft (brass, so it never reads as a letter "I")
            f'<path d="M48 31v27M50 31v27M52 31v27" stroke="{NAVY}" stroke-width=".8" opacity=".45"/>'
            f'<path d="M41.5 61h17v3.5h-17zM39 66h22v3H39z" fill="{BRASS_L}"/>'  # base
            f'<path d="{p}" fill="{IVORY}"/><path d="{m}" fill="{IVORY}"/>'+outline)

def mark_small():
    """Simplified mark for 16-48px: diamond + bold PM, no column."""
    t,tw=text_path('PM',46,0,0,700,-0.02)
    t,_=text_path('PM',46,50-tw/2,64,700,-0.02)
    return (f'<path d="M50 0 100 50 50 100 0 50Z" fill="{NAVY}"/><path d="M22 78H78L50 100Z" fill="{BRASS_L}"/>'
            f'<path d="{t}" fill="{IVORY}"/>')

def svg(w,h,body,title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.1f} {h:.1f}" width="{w:.0f}" height="{h:.0f}" role="img" aria-labelledby="t">'
            f'<title id="t">{title}</title>{body}</svg>\n')

TITLE='Phakula M Attorneys'
TAG='Protecting you at every stage'
def horizontal(dark):
    fg = IVORY if dark else NAVY; tg = BRASS_L if dark else BRASS
    s=1.0; wm,ww=text_path('PHAKULA M ATTORNEYS',30,0,0,700,0.06)
    tw=width(TAG,15,600,0.04)
    W=110+ww+6; tx=110
    wm,_=text_path('PHAKULA M ATTORNEYS',30,tx,52,700,0.06)
    tp,_=text_path(TAG,15,tx+(ww-tw)/2,76,600,0.04)
    body=f'<g transform="translate(2 2) scale(.96)">{mark(dark)}</g><path d="{wm}" fill="{fg}"/><path d="M{tx} 61h{ww:.1f}" stroke="{tg}" stroke-width="1"/><path d="{tp}" fill="{tg}"/>'
    return svg(W,100,body,TITLE+' – '+TAG)
def header_lockup(dark=False):  # compact one-line wordmark for the 72px header (no tagline)
    wm,ww=text_path('PHAKULA M ATTORNEYS',30,62,40,700,0.06)
    return svg(62+ww+2,56,f'<g transform="scale(.56)">{mark(dark)}</g><path d="{wm}" fill="{IVORY if dark else NAVY}"/>',TITLE)
def stacked(dark=False):
    fg = IVORY if dark else NAVY; tg = BRASS_L if dark else BRASS
    l1w=width('PHAKULA M',34,700,0.08); l2w=width('ATTORNEYS',22,700,0.22); tw=width(TAG,14,600,0.04)
    W=max(l1w,l2w,tw)+20; cx=W/2
    a,_=text_path('PHAKULA M',34,cx-l1w/2,150,700,0.08); b,_=text_path('ATTORNEYS',22,cx-l2w/2,178,700,0.22)
    t,_=text_path(TAG,14,cx-tw/2,204,600,0.04)
    body=f'<g transform="translate({cx-55:.1f} 4) scale(1.1)">{mark(dark)}</g><path d="{a}" fill="{fg}"/><path d="{b}" fill="{fg}"/><path d="{t}" fill="{tg}"/>'
    return svg(W,212,body,TITLE+' – '+TAG)
files={'logo-horizontal.svg':horizontal(False),'logo-horizontal-reversed.svg':horizontal(True),
 'logo-stacked.svg':stacked(False),'logo-stacked-reversed.svg':stacked(True),
 'logo-mark.svg':svg(100,100,mark(False),TITLE),'logo-header.svg':header_lockup(),'logo-header-reversed.svg':header_lockup(True)}
for n,c in files.items(): open(os.path.join(OUT,n),'w').write(c)
open(os.path.join(ROOT,'assets','img','favicon.svg'),'w').write(svg(100,100,mark_small(),TITLE))
open(os.path.join(OUT,'logo-mark-small.svg'),'w').write(svg(100,100,mark_small(),TITLE))
# inline snippets for build.py
open(os.path.join(ROOT,'build','_mark_inline.txt'),'w').write(mark(False))
print('ok',list(files))
