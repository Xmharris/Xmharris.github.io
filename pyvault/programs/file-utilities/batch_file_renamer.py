"""
Batch File Renamer with Regular Expressions & Dry-Run Preview
Safely renames collections of files using patterns, sequence numbers, and dates.
"""

import os
import re
import tempfile
from pathlib import Path
from typing import List, Tuple, Dict, Any

class BatchRenamer:
    """Manages safe batch file renaming operations."""
    
    def __init__(self, directory: str, dry_run: bool = True) -> None:
        self.directory: Path = Path(directory)
        self.dry_run: bool = dry_run
        self.history: List[Dict[str, Any]] = []
        
    def preview_rename(
        self,
        pattern: str,
        replacement: str,
        prefix: str = "",
        zero_pad: int = 3,
        start_idx: int = 1
    ) -> List[Tuple[str, str]]:
        """
        Generates plan mapping (old_filename, new_filename) without touching disk.
        """
        if not self.directory.exists() or not self.directory.is_dir():
            raise FileNotFoundError(f"Directory '{self.directory}' not found.")
            
        plan: List[Tuple[str, str]] = []
        regex = re.compile(pattern)
        idx = start_idx
        
        # Sort files to ensure deterministic numbering
        entries = sorted([f for f in self.directory.iterdir() if f.is_file()])
        
        for file_path in entries:
            old_name = file_path.name
            stem = file_path.stem
            ext = file_path.suffix
            
            if regex.search(stem):
                # Apply regex substitution
                new_stem = regex.sub(replacement, stem)
                
                # Apply numbering if zero_pad > 0
                if zero_pad > 0:
                    num_str = str(idx).zfill(zero_pad)
                    new_name = f"{prefix}{new_stem}_{num_str}{ext}"
                    idx += 1
                else:
                    new_name = f"{prefix}{new_stem}{ext}"
                    
                plan.append((old_name, new_name))
                
        return plan
        
    def apply_rename(self, plan: List[Tuple[str, str]]) -> int:
        """Executes renaming operations if dry_run is False."""
        success_count = 0
        for old_name, new_name in plan:
            src = self.directory / old_name
            dst = self.directory / new_name
            
            if self.dry_run:
                print(f"[DRY-RUN] Would rename: '{old_name}' -> '{new_name}'")
            else:
                if dst.exists():
                    print(f"⚠️ Skipping '{old_name}': Destination '{new_name}' already exists.")
                    continue
                src.rename(dst)
                success_count += 1
                self.history.append({"src": str(src), "dst": str(dst)})
                print(f"✅ Renamed: '{old_name}' -> '{new_name}'")
                
        return success_count


if __name__ == "__main__":
    print("=" * 54)
    print("Batch File Renamer Demo (Dry-Run Mode)")
    print("=" * 54)
    # The demo runs on a temporary folder so real files are never touched.
    with tempfile.TemporaryDirectory() as tmp_dir:
        folder = Path(tmp_dir)
        sample_files = ["photo 001.JPG", "photo 002.JPG", "vacation draft.png"]
        for name in sample_files:
            (folder / name).write_text("demo file")

        print("Simulated Target Files:")
        for f in sample_files:
            print(f" - {f}")

        print("\nProposed Pattern: replace spaces with '_' and prefix 'img_'")
        renamer = BatchRenamer(directory=str(folder), dry_run=True)
        plan = renamer.preview_rename(r"\s+", "_", prefix="img_")
        print()
        renamer.apply_rename(plan)
        print(f"\nPlanned {len(plan)} renames. No files were changed (dry run).")
