"""Add one canonical link to the inspected live landing page, after checking its digest."""
import argparse
import hashlib
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("index", type=Path)
parser.add_argument("--apply", action="store_true", help="Write the change; default is check only")
args = parser.parse_args()
source = args.index.read_bytes()
expected = "4063934567117f24e7cde6640a648a208489bcad68dcf8dbb2e6f8e80fa1fbfb"
if hashlib.sha256(source).hexdigest() != expected:
    raise SystemExit("The live index changed. Reinspect it before applying this patch.")
html = source.decode("utf-8")
if '<head>' not in html or 'rel="canonical"' in html:
    raise SystemExit("Unexpected document head or an existing canonical link; no change made.")
updated = html.replace('<head>', '<head>\n  <link rel="canonical" href="https://vspominalka.ru/">', 1).encode("utf-8")
if args.apply:
    backup = args.index.with_name(args.index.name + ".before-canonical")
    if backup.exists():
        raise SystemExit("Backup already exists; preserve it and inspect before continuing.")
    backup.write_bytes(source)
    args.index.write_bytes(updated)
    print("Canonical added; original saved as", backup)
else:
    print("Source digest verified. Only the canonical link would be added; no file changed.")
