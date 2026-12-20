from PIL import Image, ImageEnhance, ImageFilter, ImageDraw
import numpy as np, os
SRC='/home/hatch/workspace/projects/bencraft-reels/assets'
OUT=SRC+'/sprites'; os.makedirs(OUT,exist_ok=True)

def enhance(im,color=1.12,contrast=1.08,sharp=1.25,bright=1.02):
    im=ImageEnhance.Color(im).enhance(color)
    im=ImageEnhance.Contrast(im).enhance(contrast)
    im=ImageEnhance.Brightness(im).enhance(bright)
    im=ImageEnhance.Sharpness(im).enhance(sharp)
    return im

def disc_bbox(a,th=18):
    ys,xs=np.where(a>th)
    # robust percentiles to ignore stray stars
    x0,x1=np.percentile(xs,[0.05,99.95]); y0,y1=np.percentile(ys,[0.05,99.95])
    return x0,y0,x1,y1

def planet(name,size=512,zoom=1.0,feather=3):
    im=Image.open(f'{SRC}/{name}.jpg').convert('RGB')
    a=np.asarray(im.convert('L')).astype(float)
    x0,y0,x1,y1=disc_bbox(a)
    cx,cy=(x0+x1)/2,(y0+y1)/2
    d=max(x1-x0,y1-y0)
    # full-bleed textures: disc larger than frame -> use frame as diameter
    d=min(d, min(im.size)*1.02)
    half=d/2*zoom
    # crop with padding (black) if needed
    box=(int(cx-half),int(cy-half),int(cx+half),int(cy+half))
    crop=Image.new('RGB',(box[2]-box[0],box[3]-box[1]),(0,0,0))
    sx0,sy0=max(0,box[0]),max(0,box[1]); sx1,sy1=min(im.width,box[2]),min(im.height,box[3])
    crop.paste(im.crop((sx0,sy0,sx1,sy1)),(sx0-box[0],sy0-box[1]))
    crop=enhance(crop.resize((size,size),Image.LANCZOS))
    # circular alpha, feathered; also kill near-black fringe inside rim
    yy,xx=np.mgrid[0:size,0:size]
    r=np.sqrt((xx-size/2+0.5)**2+(yy-size/2+0.5)**2)/(size/2)
    alpha=np.clip((0.995-r)/(feather*2/size),0,1)*255
    arr=np.dstack([np.asarray(crop),alpha.astype(np.uint8)])
    out=Image.fromarray(arr,'RGBA')
    out.save(f'{OUT}/{name}.png',optimize=True)
    print(name,out.size,os.path.getsize(f'{OUT}/{name}.png'))

for n in ['earth','moon','sun','mercury','venus','mars','jupiter','uranus','neptune']:
    planet(n)

# Saturn wide sprite: luminance-based alpha keeps rings, removes black rect
im=Image.open(f'{SRC}/saturn.jpg').convert('RGB')
im=enhance(im.resize((1024,512),Image.LANCZOS),color=1.1)
a=np.asarray(im.convert('L')).astype(float)
alpha=np.clip((a-6)/26,0,1)**0.75*255
# soft elliptical vignette to kill corners
yy,xx=np.mgrid[0:512,0:1024]
r=np.sqrt(((xx-512)/512)**2+((yy-256)/256)**2)
alpha*=np.clip((1.0-r)/0.06,0,1)
arr=np.dstack([np.asarray(im),alpha.astype(np.uint8)])
out=Image.fromarray(arr,'RGBA').filter(ImageFilter.GaussianBlur(0.6))
# re-apply alpha after blur of RGBA (blur softens alpha too, fine)
out.save(f'{OUT}/saturn.png',optimize=True)
print('saturn',out.size,os.path.getsize(f'{OUT}/saturn.png'))

def galaxy(name,w=1024,h=768,ellipse=True):
    im=Image.open(f'{SRC}/{name}.jpg').convert('RGB')
    # centre crop to aspect
    tw,th=w,h; s=max(tw/im.width,th/im.height)
    im=im.resize((int(im.width*s+0.5),int(im.height*s+0.5)),Image.LANCZOS)
    x=(im.width-tw)//2; y=(im.height-th)//2
    im=enhance(im.crop((x,y,x+tw,y+th)),color=1.15,contrast=1.06)
    lum=np.asarray(im.convert('L')).astype(float)
    # alpha from brightness: dark sky -> transparent, galaxy/stars -> opaque
    alpha=np.clip((lum-4)/34,0,1)**0.8
    yy,xx=np.mgrid[0:h,0:w]
    r=np.sqrt(((xx-w/2)/(w/2))**2+((yy-h/2)/(h/2))**2)
    alpha*=np.clip((1.0-r)/0.18,0,1)  # elliptical feather, no rectangle edge
    arr=np.dstack([np.asarray(im),(alpha*255).astype(np.uint8)])
    out=Image.fromarray(arr,'RGBA')
    out.save(f'{OUT}/{name}.png',optimize=True)
    print(name,out.size,os.path.getsize(f'{OUT}/{name}.png'))

galaxy('andromeda'); galaxy('triangulum'); galaxy('whirlpool',768,1024)
galaxy('deepfield'); galaxy('nebula',768,768); galaxy('pillars',768,768)
galaxy('milkyway',1280,640)
