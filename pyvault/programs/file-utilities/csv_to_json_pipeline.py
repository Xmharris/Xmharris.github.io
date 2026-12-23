"""
CSV to JSON ETL Pipeline with Automatic Type Inference
Cleans rows, converts types, and outputs structured, validated JSON.
"""

import csv
import json
import io
from typing import Any, Dict, List, Tuple, Union

def infer_value(raw: str) -> Union[int, float, bool, None, str]:
    """Converts a raw CSV string to its appropriate Python native type."""
    val = raw.strip()
    if val == "" or val.lower() in ("null", "none", "nan", "na"):
        return None
    if val.lower() in ("true", "yes"):
        return True
    if val.lower() in ("false", "no"):
        return False

    # Attempt Integer
    try:
        return int(val)
    except ValueError:
        pass

    # Attempt Float
    try:
        return float(val)
    except ValueError:
        pass

    return val

def convert_csv_to_json(csv_text: str, indent: int = 2) -> Tuple[str, Dict[str, Any]]:
    """
    Parses CSV string, converts records, and provides summary metrics.
    """
    f = io.StringIO(csv_text.strip())
    reader = csv.DictReader(f)

    records: List[Dict[str, Any]] = []
    col_counts: Dict[str, int] = {}

    for row in reader:
        cleaned_row = {}
        for key, val in row.items():
            if key is None:
                continue
            clean_key = key.strip().lower().replace(" ", "_")
            typed_val = infer_value(val if val is not None else "")
            cleaned_row[clean_key] = typed_val

            if typed_val is not None:
                col_counts[clean_key] = col_counts.get(clean_key, 0) + 1

        records.append(cleaned_row)

    json_output = json.dumps(records, indent=indent)
    stats = {
        "total_records": len(records),
        "columns": list(col_counts.keys()),
        "non_null_field_counts": col_counts
    }
    return json_output, stats


if __name__ == "__main__":
    sample_csv = """name, age, is_active, salary, department
Alice, 29, true, 85000.50, Engineering
Bob, 34, false, 92000.00, Design
Charlie, 22, true, 65000.00, Marketing
Diana, , true, null, Engineering"""

    print("=" * 52)
    print("CSV to JSON Conversion Pipeline")
    print("=" * 52)
    json_res, summary = convert_csv_to_json(sample_csv)
    print("Normalized JSON Output:")
    print(json_res)
    print(f"\nPipeline Metrics: {summary}")
