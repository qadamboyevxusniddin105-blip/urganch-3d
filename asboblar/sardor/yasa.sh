#!/bin/bash
# Qahramon Sardorni qaytadan yasaydi va src/malumot/sardor.bin ga yozadi. O'yin yig'ilishida kerak emas.
#   bash asboblar/sardor/yasa.sh <assets> <ish papkasi> <russo-one.woff2> <meshopt_simplifier.js>
# assets — npm'dagi ara3d-data@1.4.0 paketining assets papkasi (MakeHuman bazasi, CC0 1.0).
# Yuz va gavda: 1-tana.py dagi W. Kurtka ranglari, naqshi, soqoli: 2-rasm.py. Uchburchaklar soni: 3-birlash.py.
# Kerak: python3 (numpy, Pillow), node, meshoptimizer.
set -e
D="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$2"
python3 "$D/1-tana.py" "$1" "$2" > "$2/1.txt"
python3 "$D/2-rasm.py" "$1" "$2" "$3"
python3 "$D/3-birlash.py" "$1" "$2"
node "$D/4-yengil.mjs" "$2" "$4"
