#!/bin/sh
# Prints cv.html to the PDF that the site's "Download my CV" button serves.
cd "$(dirname "$0")" && "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --user-data-dir="$(mktemp -d)" --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf="../public/Anhelina_Buftiak_CV.pdf" "file://$PWD/cv.html"
