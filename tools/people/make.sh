#!/bin/sh
# 人のデータを作り直す： make.sh <mpfb2 データの場所> <作業用フォルダ>
set -e; cd "$(dirname "$0")"; mkdir -p "$2" ../../assets
python3 build.py "$1" "$2"; node simplify.mjs "$2" ../../assets; cp "$2"/*.webp ../../assets/
