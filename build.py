# src/ içindeki parçaları ve görselleri tek index.html dosyasında birleştirir
import base64, glob, os, re
D=os.path.dirname(os.path.abspath(__file__))
oku=lambda *p: open(os.path.join(D,*p),encoding='utf-8').read()
js=sorted(glob.glob(os.path.join(D,'src','*.js')),key=lambda p:(int(re.match(r'\d+',os.path.basename(p))[0]),p))
yuz='const YUZ64={'+','.join('%s:"data:image/webp;base64,%s"'%(os.path.basename(p)[:-5],base64.b64encode(open(p,'rb').read()).decode()) for p in sorted(glob.glob(os.path.join(D,'src','yuz','*.webp'))))+'};\n'
s=oku('src','kabuk.html').replace('/*KOD*/',yuz+'\n'.join(open(p,encoding='utf-8').read() for p in js))
open(os.path.join(D,'index.html'),'w',encoding='utf-8').write(s); print('index.html',len(s)//1024,'KB')
