#!/bin/bash
# Poly Haven dokularını paketler: renk + (normal x,y ve pürüzlülük tek görselde). Kullanım: doku.sh <jpg klasörü> <çıktı.js>
D=$1; T=$(mktemp -d); { echo '// Poly Haven (CC0): bkz. varlik/KAYNAK.md'; echo 'window.GY_DOKU={'; } > "$2"
while read ad kay kr kn; do
  ffmpeg -v error -y -i $D/$kay.Diffuse.jpg -vf "scale=$kr:$kr:flags=lanczos,format=rgb24" $T/r.png; cwebp -quiet -q 74 $T/r.png -o $T/r.webp
  ffmpeg -v error -y -i $D/$kay.nor_gl.jpg -i $D/$kay.Rough.jpg -filter_complex "[0]scale=$kn:$kn,setsar=1,format=gbrp,extractplanes=r+g[r][g];[1]scale=$kn:$kn,setsar=1,format=gray[b];[g][b][r]mergeplanes=0x001020:gbrp,format=rgb24" $T/n.png; cwebp -quiet -q 80 -sharp_yuv $T/n.png -o $T/n.webp
  echo "$ad:[\"$(base64 -i $T/r.webp | tr -d '\n')\",\"$(base64 -i $T/n.webp | tr -d '\n')\"]," >> "$2"; echo "$ad $(du -k $T/r.webp | cut -f1) $(du -k $T/n.webp | cut -f1)"
done <<L
asfalt asphalt_02 1024 512
camur brown_mud_leaves_01 512 512
kiremit clay_roof_tiles_02 512 512
tas cobblestone_floor_08 768 768
kaldirim concrete_pavement_02 768 512
sivaA damaged_plaster 1024 768
sivaB worn_plaster_wall 1024 768
sivaC worn_mossy_plasterwall 768 512
kepenk rusted_shutter 512 512
pas rusty_painted_metal 512 512
tahta wood_planks_dirt 768 512
L
echo '};' >> "$2"; ls -la "$2"
