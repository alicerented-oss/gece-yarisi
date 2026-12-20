# src/ içindeki parçaları ve görselleri tek index.html dosyasında birleştirir
import glob, os, re
D=os.path.dirname(os.path.abspath(__file__))
oku=lambda *p: open(os.path.join(D,*p),encoding='utf-8').read()
js=sorted(glob.glob(os.path.join(D,'src','*.js')),key=lambda p:int(re.match(r'\d+',os.path.basename(p))[0]))
s=oku('src','kabuk.html').replace('/*KOD*/','\n'.join(open(p,encoding='utf-8').read() for p in js))
open(os.path.join(D,'index.html'),'w',encoding='utf-8').write(s); print('index.html',len(s)//1024,'KB')
