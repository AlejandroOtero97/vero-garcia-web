# Versiones de 800 px para celular y medidas de cada foto. Correr después de agregar o cambiar fotos en src/img.
import cv2,glob,json,os
D='/root/work/site/src/img/';os.makedirs(D+'800',exist_ok=True);M={}
no=('m-','lapiz','pintar','aro','borde','subrayado','textura','trazo','pincelada-')
for f in sorted(glob.glob(D+'*.webp')):
    n=os.path.basename(f)[:-5]
    if n.startswith(no):continue
    i=cv2.imread(f,-1);h,w=i.shape[:2];M[n]=[w,h]
    if w>960:cv2.imwrite(D+f'800/{n}.webp',cv2.resize(i,(800,round(h*800/w)),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,76])
json.dump(M,open(D+'medidas.json','w'),indent=0)
