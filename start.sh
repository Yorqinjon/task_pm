#!/bin/sh
# Railway PORT o'zgaruvchisini beradi (odatda 8080) — Apache shu portni tinglaydi.
set -e
PORT="${PORT:-8080}"
sed -ri "s/^Listen [0-9]+/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:[0-9]+>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Ma'lumotlar papkasi: Railway Volume ulangan bo'lsa — o'sha yerda, aks holda /var/www/app/data
DATA="${RAILWAY_VOLUME_MOUNT_PATH:-${DATA_DIR:-/var/www/app/data}}"
mkdir -p "$DATA"
chown -R www-data:www-data "$DATA"

echo "Ustaxona ${PORT}-portda ishga tushdi. Ma'lumotlar: ${DATA}"
exec apache2-foreground
