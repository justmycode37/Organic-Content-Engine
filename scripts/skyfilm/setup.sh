#!/bin/bash
# prepares a fresh Colab machine for skyfilm (safe to run again)
set -e; L=/content/mots/_lib; mkdir -p $L/fonts $L/sfx $L/music; cd $L
( command -v rsync ffmpeg tmux >/dev/null || { apt-get update -qq; DEBIAN_FRONTEND=noninteractive apt-get install -y -qq rsync ffmpeg tmux util-linux; } ) >/dev/null 2>&1 &
( python3 -c "import pyloudnorm, faster_whisper" 2>/dev/null || pip install -q pyloudnorm faster-whisper opencv-python-headless pillow ) >$L/pip.log 2>&1 &
( command -v nvidia-smi >/dev/null && pip install -q nvidia-cublas-cu12 "nvidia-cudnn-cu12>=9" ) >$L/cuda.log 2>&1 &
[ -s fonts/Archivo.ttf ] || curl -fsSL -o fonts/Archivo.ttf 'https://github.com/google/fonts/raw/main/ofl/archivo/Archivo%5Bwdth%2Cwght%5D.ttf'
wait
[ -d node_modules/playwright-core ] || { npm init -y >/dev/null; npm i --silent playwright playwright-core >$L/npm.log 2>&1; }
ls ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome >/dev/null 2>&1 || npx playwright install --with-deps chromium >$L/pw.log 2>&1
ln -sf "$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | tail -1)" $L/chrome
mkdir -p /content/mots/engine; ln -sfn $L/node_modules /content/mots/engine/node_modules
touch $L/ready; echo "ready: $(nproc) cores, $(free -g | awk '/Mem/{print $2}') GB, $(df -h /content | awk 'END{print $4}') free"
