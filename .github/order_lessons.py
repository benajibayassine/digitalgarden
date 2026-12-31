"""Runs after the website is built: puts the lists of the Beni Makada Project in order, Level 1 first and Lesson 1 first. (The website builder can only list the newest first.)
usage: order_lessons.py BUILT_SITE"""
import glob,re,sys
LI='<li class="section-li">'
def order(h):
    a=h.find('<ul class="section-ul">')
    if a<0: return h
    a=h.index(LI,a) if LI in h[a:] else -1
    if a<0: return h
    parts=h[a:].split(LI)[1:]; end=parts[-1].index('</div></li>')+len('</div></li>'); tail=parts[-1][end:]; parts[-1]=parts[-1][:end]
    n=[re.search(r'>\s*(?:Lesson|Level) (\d+)\b',p) for p in parts]
    if not all(n): return h # another kind of list: leave it
    return h[:a]+''.join(LI+p for _,p in sorted(zip([int(m[1]) for m in n],parts),key=lambda x:x[0]))+tail
if __name__=='__main__':
    for f in sorted(glob.glob(sys.argv[1]+'/beni-makada-project/**/*.html',recursive=True)):
        h=open(f,encoding='utf-8').read(); o=order(h)
        if o!=h: assert len(o)==len(h) and sorted(o)==sorted(h); open(f,'w',encoding='utf-8').write(o); print('in order:',f[len(sys.argv[1]):])
