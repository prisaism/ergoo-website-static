#!/bin/bash
set -e
OUT="ergoo-website-static-cpanel.zip"
rm -f "$OUT"
zip -r "$OUT" .htaccess 404.html index.html katalog linkbio assets -x "*.DS_Store"
echo "Created $OUT ($(du -h "$OUT" | cut -f1)) ready to upload & extract in cPanel public_html"
