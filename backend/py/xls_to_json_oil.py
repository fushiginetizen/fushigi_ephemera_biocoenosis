"""
xls_to_json.py

Converts PET_PRI_SPT_S1_D.xls into two JSON files:
  - wti_crude.json   (Cushing, OK WTI Spot Price)
  - brent_crude.json (Europe Brent Spot Price)

Requirements:
  pip install openpyxl

Usage:
  python xls_to_json.py                         # uses default input filename
  python xls_to_json.py my_data.xls             # custom input file
  python xls_to_json.py my_data.xls out_wti.json out_brent.json  # all custom
"""

import sys
import json
import subprocess
import tempfile
import os
import openpyxl
from datetime import datetime

# ── argument handling ─────────────────────────────────────────────────────────
input_file   = sys.argv[1] if len(sys.argv) > 1 else "PET_PRI_SPT_S1_D.xls"
wti_output   = sys.argv[2] if len(sys.argv) > 2 else "wti_crude.json"
brent_output = sys.argv[3] if len(sys.argv) > 3 else "brent_crude.json"

# ── load workbook ─────────────────────────────────────────────────────────────
# openpyxl only reads .xlsx; if the source is an old-format .xls we convert it
# first using LibreOffice (which is available on most Linux/Mac systems).
if input_file.lower().endswith(".xls"):
    tmp_dir  = tempfile.mkdtemp()
    tmp_xlsx = os.path.join(tmp_dir, os.path.basename(input_file).replace(".xls", ".xlsx"))
    subprocess.run(
        ["libreoffice", "--headless", "--convert-to", "xlsx", "--outdir", tmp_dir, input_file],
        check=True, capture_output=True
    )
    wb_path = tmp_xlsx
else:
    wb_path = input_file

wb = openpyxl.load_workbook(wb_path, data_only=True)
sheet = wb["Data 1"]           # crude-oil sheet

# ── parse rows ────────────────────────────────────────────────────────────────
# Row layout (0-indexed after header rows are skipped):
#   col A = Date  (datetime)
#   col B = WTI   (float | None)
#   col C = Brent (float | None)

wti_values   = []
brent_values = []

for row in sheet.iter_rows(min_row=4, values_only=True):   # skip 3 header rows
    date_val, wti_val, brent_val, *_ = row

    if not isinstance(date_val, datetime):
        continue                                            # skip blank / non-date rows

    date_str = date_val.strftime("%Y.%m.%d")              # → "2000.01.04"

    if wti_val is not None:
        wti_values.append({"date": date_str, "value": float(wti_val)})

    if brent_val is not None:
        brent_values.append({"date": date_str, "value": float(brent_val)})

# ── write JSON ────────────────────────────────────────────────────────────────
for path, values in [(wti_output, wti_values), (brent_output, brent_values)]:
    with open(path, "w") as f:
        json.dump({"values": values}, f, indent=2)
    print(f"Wrote {len(values):,} records → {path}")