#!/bin/bash
# MOJI · Post ans Büro veröffentlichen
#
# Kopiert buero-post.ts an die Stelle, an der die Supabase-CLI sie erwartet,
# und schickt sie ins Projekt. Quelle bleibt immer buero-post.ts im
# Wurzelverzeichnis — die Kopie unter supabase/functions/ ist Wegwerfware.
#
# Vorher muss die Migration 20261225230000_buero_post.sql eingespielt sein.
# Voraussetzung, einmalig:
#   npx supabase login
set -e
cd "$(dirname "$0")"

mkdir -p supabase/functions/buero-post
cp buero-post.ts supabase/functions/buero-post/index.ts

npx supabase functions deploy buero-post --remote=kzduwbmiytusvlbotrrr "$@"

echo
echo "Fertig. Wer die Post bekommt, steht in der Tabelle firmen."
