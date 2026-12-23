"""
Duplicate File Finder using Chunked SHA-256 Hashes
Finds identical files efficiently via two-tiered size and hash grouping.
"""

import os
import hashlib
import tempfile
from pathlib import Path
from typing import Dict, List, Tuple

def get_file_sha256(filepath: Path, chunk_size: int = 65536) -> str:
    """Computes SHA-256 hash by reading in 64KB chunks to prevent RAM overflow."""
    sha = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(chunk_size):
            sha.update(chunk)
    return sha.hexdigest()

def find_duplicates(root_dir: str) -> Dict[str, List[Path]]:
    """
    Scans directory and returns mapping of {hash: [list_of_duplicate_paths]}.
    """
    size_map: Dict[int, List[Path]] = {}
    duplicates: Dict[str, List[Path]] = {}
    
    path = Path(root_dir)
    if not path.exists():
        raise FileNotFoundError(f"Path '{root_dir}' does not exist.")
        
    # Phase 1: Group by file size (instant filter)
    for root, _, files in os.walk(path):
        for fname in files:
            file_path = Path(root) / fname
            try:
                size = file_path.stat().st_size
                # Skip 0-byte empty files
                if size > 0:
                    size_map.setdefault(size, []).append(file_path)
            except (OSError, PermissionError):
                continue
                
    # Phase 2: Compute cryptographic hash only for size collisions
    for size, paths in size_map.items():
        if len(paths) > 1:
            hash_map: Dict[str, List[Path]] = {}
            for p in paths:
                try:
                    file_hash = get_file_sha256(p)
                    hash_map.setdefault(file_hash, []).append(p)
                except (OSError, PermissionError):
                    continue
                    
            for f_hash, dup_paths in hash_map.items():
                if len(dup_paths) > 1:
                    duplicates[f_hash] = dup_paths
                    
    return duplicates


if __name__ == "__main__":
    print("=" * 52)
    print("SHA-256 Duplicate File Finder")
    print("=" * 52)
    print("Two-phase algorithm:")
    print("1. Stat size grouping: eliminate files with unique byte sizes.")
    print("2. SHA-256 chunked hashing: confirm true duplicate contents.")

    # The demo runs on a temporary folder so real files are never touched.
    with tempfile.TemporaryDirectory() as tmp_dir:
        folder = Path(tmp_dir)
        (folder / "report_v1.txt").write_text("Quarterly report data")
        (folder / "report_copy.txt").write_text("Quarterly report data")
        (folder / "notes.txt").write_text("Unique notes")
        (folder / "photo_a.dat").write_text("same image bytes")
        (folder / "photo_b.dat").write_text("same image bytes")

        print("\nScanning demo folder with 5 files...")
        duplicates = find_duplicates(str(folder))
        print(f"Duplicate groups found: {len(duplicates)}")
        for file_hash, paths in duplicates.items():
            names = ", ".join(sorted(p.name for p in paths))
            print(f"  - {names}  (SHA-256: {file_hash[:12]}...)")
