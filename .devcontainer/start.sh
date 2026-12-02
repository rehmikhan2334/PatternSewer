#!/usr/bin/env bash
# =========================================================
#  PatternSewer — one-command live preview (Codespaces / Linux)
#    bash .devcontainer/start.sh          start the site
#    bash .devcontainer/start.sh --reset  re-import the demo database
#
#  Same setup as XAMPP: a MySQL-compatible database server (MariaDB,
#  exactly what XAMPP ships as "MySQL") + phpMyAdmin to manage it.
#  phpMyAdmin opens at  <your preview link>/phpmyadmin/
# =========================================================
set -e
cd "$(dirname "$0")/.."
PORT="${PORT:-8000}"
DB=patternsewer_db; DBU=ps_user; DBP=ps_pass123
say() { printf "\n\033[1;35m==> %s\033[0m\n" "$1"; }
APT_UPDATED=0
apt_install() { [ $APT_UPDATED = 1 ] || { sudo apt-get update -y -q >/dev/null; APT_UPDATED=1; }; sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -q "$@" >/dev/null; }

say "1/7 MySQL server (MariaDB — same as XAMPP)"
if ! command -v mariadbd >/dev/null 2>&1 && ! command -v mysqld >/dev/null 2>&1; then echo "Installing MariaDB…"; apt_install mariadb-server; fi
sudo service mariadb start >/dev/null 2>&1 || sudo service mysql start >/dev/null 2>&1 || true
for i in 1 2 3 4 5 6 7 8 9 10; do sudo mysqladmin ping >/dev/null 2>&1 && break; sleep 1; done
sudo mysqladmin ping >/dev/null 2>&1 && echo "MySQL server is running" || { echo "MySQL server did not start"; exit 1; }

say "2/7 PHP with mysqli + mbstring"
PHP=php
has_ext() { "$1" -m 2>/dev/null | grep -qi "^$2$"; }
if ! command -v php >/dev/null 2>&1 || ! has_ext php mysqli || ! has_ext php mbstring; then
  echo "Installing PHP extensions…"; apt_install php-cli php-mysql php-mbstring php-xml php-zip php-curl php-gd
  PHP=/usr/bin/php
fi
has_ext "$PHP" mysqli && has_ext "$PHP" mbstring || { echo "PHP mysqli/mbstring missing"; exit 1; }
echo "Using $($PHP -r 'echo PHP_BINARY, " (PHP ", PHP_VERSION, ")";')"

say "3/7 Database + user"
sudo mysql -e "CREATE DATABASE IF NOT EXISTS $DB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  CREATE USER IF NOT EXISTS '$DBU'@'localhost' IDENTIFIED BY '$DBP';
  CREATE USER IF NOT EXISTS '$DBU'@'127.0.0.1' IDENTIFIED BY '$DBP';
  ALTER USER '$DBU'@'localhost' IDENTIFIED BY '$DBP'; ALTER USER '$DBU'@'127.0.0.1' IDENTIFIED BY '$DBP';
  GRANT ALL PRIVILEGES ON $DB.* TO '$DBU'@'localhost'; GRANT ALL PRIVILEGES ON $DB.* TO '$DBU'@'127.0.0.1'; FLUSH PRIVILEGES;"
echo "Database $DB ready (user $DBU)"

say "4/7 Tables"
HAS=$(sudo mysql -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='$DB' AND table_name='page_seo'")
if [ "$HAS" = "0" ] || [ "$1" = "--reset" ]; then
  echo "Importing database/patternsewer.sql…"; sudo mysql "$DB" < database/patternsewer.sql
fi
echo "$(sudo mysql -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='$DB'") tables"

say "5/7 Config + connection test"
cat > api/config.local.php <<PHPCFG
<?php
define('DB_HOST', '127.0.0.1');
define('DB_USER', '$DBU');
define('DB_PASS', '$DBP');
define('DB_NAME', '$DB');
define('DB_PORT', 3306);
PHPCFG
"$PHP" -r 'require "api/db.php"; echo "Connected ✔  tutorials: ", row("SELECT COUNT(*) c FROM tutorials")["c"], ", products: ", row("SELECT COUNT(*) c FROM products")["c"], PHP_EOL;'

say "6/7 phpMyAdmin"
PMA_DIR="$HOME/.phpmyadmin"
if [ ! -f "$PMA_DIR/index.php" ]; then
  echo "Downloading phpMyAdmin…"
  command -v unzip >/dev/null 2>&1 || apt_install unzip
  TMP=$(mktemp -d)
  curl -fsSL -o "$TMP/pma.zip" https://www.phpmyadmin.net/downloads/phpMyAdmin-latest-all-languages.zip \
    || curl -fsSL -o "$TMP/pma.zip" https://files.phpmyadmin.net/phpMyAdmin/5.2.1/phpMyAdmin-5.2.1-all-languages.zip
  unzip -q "$TMP/pma.zip" -d "$TMP" && rm -rf "$PMA_DIR" && mv "$TMP"/phpMyAdmin-*-all-languages "$PMA_DIR" && rm -rf "$TMP"
fi
if [ -f "$PMA_DIR/index.php" ]; then
  mkdir -p "$PMA_DIR/tmp"
  SECRET=$(head -c 64 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 32)
  cat > "$PMA_DIR/config.inc.php" <<PMACFG
<?php
\$cfg['blowfish_secret'] = '$SECRET';
\$i = 1;
\$cfg['Servers'][\$i]['auth_type'] = 'cookie';
\$cfg['Servers'][\$i]['host'] = '127.0.0.1';
\$cfg['Servers'][\$i]['AllowNoPassword'] = false;
\$cfg['TempDir'] = '$PMA_DIR/tmp';
\$cfg['UploadDir'] = '';
\$cfg['SaveDir'] = '';
\$cfg['PmaAbsoluteUri'] = '';
PMACFG
  ln -sfn "$PMA_DIR" phpmyadmin
  echo "phpMyAdmin ready (login: $DBU / $DBP)"
else
  echo "phpMyAdmin download failed — the site still works without it."
fi

say "7/7 Starting the site on port $PORT"
(sudo fuser -k "$PORT"/tcp >/dev/null 2>&1 || true); pkill -f "http.server" >/dev/null 2>&1 || true; sleep 1
if [ -n "$CODESPACE_NAME" ]; then
  URL="https://$CODESPACE_NAME-$PORT.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}"
else URL="http://localhost:$PORT"; fi
printf "\n\033[1;32m  Website:     %s/\n  Admin:       %s/admin        (admin / admin123)\n  phpMyAdmin:  %s/phpmyadmin/  (%s / %s)\033[0m\n  Stop with Ctrl+C\n\n" "$URL" "$URL" "$URL" "$DBU" "$DBP"
export PHP_CLI_SERVER_WORKERS=4
exec "$PHP" -S 0.0.0.0:"$PORT" router.php
