#!/bin/bash
# ══════════════════════════════════════════════════════════════
#  MOJI sichern
#
#  Der Gratis-Tarif von Supabase sichert nichts. Dieses Skript holt alle
#  Tabellen (nur lesend) und legt sie VERSCHLUESSELT ausserhalb des
#  Projekts ab. Laeuft jede Woche als geplante Aufgabe.
#
#    bash sicherung.sh                 neue Sicherung, die letzten 12 bleiben
#    bash sicherung.sh pruefen [datei] entschluesselt und zaehlt nur
#    bash sicherung.sh oeffnen datei   gibt den Inhalt aus (Klartext!)
#
#  Das Kennwort wuerfelt der erste Lauf und legt es in den Schluesselbund
#  (Eintrag "moji-sicherung"). Es steht weder hier noch in der Datei.
#  Ohne dieses Kennwort ist eine Sicherung wertlos.
# ══════════════════════════════════════════════════════════════
set -euo pipefail
umask 077
ORT="${MOJI_SICHERUNGEN:-$HOME/STUDIO-MARU/MARU-Dev/MOJI-Sicherungen}"
BEHALTEN=12
EINTRAG=moji-sicherung
cd "$(dirname "$0")"
mkdir -p "$ORT"

kennwort(){ security find-generic-password -s "$EINTRAG" -w 2>/dev/null; }
# Das Kennwort geht ueber die Umgebung, nicht ueber die Befehlszeile —
# dort koennte es jedes andere Programm mitlesen.
zu(){  MOJI_KW="$(kennwort)" openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt -pass env:MOJI_KW; }
auf(){ MOJI_KW="$(kennwort)" openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass env:MOJI_KW -in "$1" | gunzip; }

# Zaehlt nur, nennt niemanden. Bricht ab, wenn etwas fehlt.
zaehlen(){ python3 -I -c '
import json, sys
s = json.load(sys.stdin)
muss = ["records", "mitglieder", "zugang", "firmen", "konten"]
fehlt = [k for k in muss if not s.get(k)]
if fehlt: sys.exit("FEHLER: leer oder fehlt: " + ", ".join(fehlt))
ohne = {r["user_id"] for r in s["records"]} - {k["id"] for k in s["konten"]}
if ohne: sys.exit("FEHLER: %d Profile ohne Konto" % len(ohne))
print("Stand " + s["stand"][:16] + ": " + ", ".join("%s %d" % (k, len(v)) for k, v in s.items() if isinstance(v, list)))
'; }

case "${1:-neu}" in
  pruefen)
    d="${2:-$(ls -1 "$ORT"/moji-*.json.gz.enc | tail -1)}"
    echo "$(basename "$d")"; auf "$d" | zaehlen; exit ;;
  oeffnen) auf "$2"; exit ;;
  neu) ;;
  *) echo "Unbekannt: $1"; exit 2 ;;
esac

if ! kennwort >/dev/null; then
  printf 'add-generic-password -a MOJI -s %s -l "MOJI Sicherung" -w %s\n' "$EINTRAG" "$(openssl rand -hex 32)" | security -i
  kennwort >/dev/null || { echo "FEHLER: Kennwort liess sich nicht im Schluesselbund ablegen"; exit 1; }
  echo "Neues Kennwort im Schluesselbund abgelegt (Eintrag MOJI Sicherung)."
fi

# Von den Konten nur, was man zum Wiederherstellen braucht — keine
# Kennwort-Hashes, keine Tokens, nichts aus dem Vault.
SQL="select jsonb_build_object(
  'stand', now(),
  'records',         (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.records t),
  'mitglieder',      (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.mitglieder t),
  'tee',             (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.tee t),
  'tee_log',         (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.tee_log t),
  'mail_log',        (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.mail_log t),
  'mail_zustimmung_vorher', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.mail_zustimmung_vorher t),
  'firmen',          (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.firmen t),
  'zugang',          (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.zugang t),
  'konten',          (select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'email', u.email, 'created_at', u.created_at,
                        'email_confirmed_at', u.email_confirmed_at, 'last_sign_in_at', u.last_sign_in_at,
                        'raw_app_meta_data', u.raw_app_meta_data, 'raw_user_meta_data', u.raw_user_meta_data)), '[]') from auth.users u)
) as alles"

ZIEL="$ORT/moji-$(date +%Y-%m-%d).json.gz.enc"
NEU="$ZIEL.neu"
trap 'rm -f "$NEU"' EXIT
# Der Klartext beruehrt die Platte nie: alles laeuft durch die Leitung.
npx --yes supabase db query --remote --read-only --output-format json "$SQL" 2>/dev/null \
  | python3 -I -c 'import json,sys; json.dump(json.load(sys.stdin)["rows"][0]["alles"], sys.stdout, ensure_ascii=False)' \
  | gzip -9 | zu > "$NEU"

# Erst wieder aufmachen und zaehlen, dann gilt sie als Sicherung.
auf "$NEU" | zaehlen
mv "$NEU" "$ZIEL"
echo "Gesichert: $(basename "$ZIEL"), $(( $(stat -f %z "$ZIEL") / 1024 )) KB"

# Nur eigene Dateien nach diesem Muster, die aeltesten zuerst.
ls -1 "$ORT"/moji-????-??-??.json.gz.enc | sort -r | tail -n +$((BEHALTEN + 1)) | while read -r alt; do
  rm -f "$alt"; echo "Aelteste entfernt: $(basename "$alt")"
done
