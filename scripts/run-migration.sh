#!/usr/bin/env bash
set -euo pipefail
cd /root/doc2

# Read DATABASE_URL from .env
DATABASE_URL=$(python3 -c "
import re, sys
for line in open('.env'):
    line = line.strip()
    if line.startswith('DATABASE_URL='):
        print(line[len('DATABASE_URL='):].strip('\"').strip(\"'\"))
        sys.exit(0)
sys.exit(1)
")

# Replace sslmode and sslrootcert with safe values using python
CONN_URL=$(python3 -c "
from urllib.parse import urlparse, parse_qs, urlencode, urlunparse
url = '$DATABASE_URL'
p = urlparse(url)
qs = parse_qs(p.query, keep_blank_values=True)
qs.pop('sslrootcert', None)
qs['sslmode'] = ['require']
new_query = urlencode({k: v[0] for k, v in qs.items()})
print(urlunparse(p._replace(query=new_query)))
")

echo "Applying migrations..."
psql "$CONN_URL" -f /tmp/apply-new-migrations.sql
echo "Done."

pm2 restart doclabs 2>/dev/null || echo "(PM2 restart skipped)"
