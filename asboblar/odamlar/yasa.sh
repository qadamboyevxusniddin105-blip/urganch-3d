#!/bin/bash
# Shahar odamlarini (piyodalar) qaytadan yasaydi va src/malumot/odamlar.bin ga yozadi. O'yin yig'ilishida kerak emas.
#   bash asboblar/odamlar/yasa.sh <assets> <ish papkasi> <meshopt_simplifier.js>
# assets — npm'dagi ara3d-data@1.4.0 paketining assets papkasi (MakeHuman bazasi, CC0 1.0).
# Kim qanaqa: 1-tana.py dagi ODAM ro'yxati. Kiyim naqshi, teri, soqol: 2-rasm.py. Uchburchaklar soni: 3-yengil.py.
# Kerak: python3 (numpy, Pillow), node, meshoptimizer.
set -e
D="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$2"
python3 "$D/1-tana.py" "$1" "$2"
python3 "$D/2-rasm.py" "$1" "$2"
python3 "$D/3-yengil.py" "$1" "$2"
node "$D/4-yengil.mjs" "$2" "$3"
