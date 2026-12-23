"""
Directory Tree Visualizer (ASCII Tree Generator)
Traverses nested folder trees and prints formatted branch diagrams.
"""

import os
from pathlib import Path
from typing import List

def format_size(bytes_size: int) -> str:
    """Converts raw bytes into human readable format (KB, MB)."""
    for unit in ['B', 'KB', 'MB', 'GB']:
        if bytes_size < 1024:
            return f"{bytes_size:.1f} {unit}"
        bytes_size /= 1024
    return f"{bytes_size:.1f} TB"

def generate_tree(
    dir_path: Path,
    prefix: str = "",
    max_depth: int = 3,
    current_depth: int = 0
) -> List[str]:
    """
    Recursively builds ASCII lines for the directory tree.
    """
    lines: List[str] = []
    if current_depth > max_depth:
        return lines
        
    try:
        entries = sorted(
            [e for e in dir_path.iterdir() if not e.name.startswith('.')],
            key=lambda e: (not e.is_dir(), e.name.lower())
        )
    except (PermissionError, OSError):
        return [f"{prefix}└── [Permission Denied]"]
        
    total_entries = len(entries)
    for index, entry in enumerate(entries):
        is_last = (index == total_entries - 1)
        connector = "└── " if is_last else "├── "
        
        if entry.is_dir():
            lines.append(f"{prefix}{connector}📁 {entry.name}/")
            extension = "    " if is_last else "│   "
            lines.extend(generate_tree(entry, prefix + extension, max_depth, current_depth + 1))
        else:
            try:
                size_str = format_size(entry.stat().st_size)
            except OSError:
                size_str = "unknown"
            lines.append(f"{prefix}{connector}📄 {entry.name} ({size_str})")
            
    return lines


if __name__ == "__main__":
    print("=" * 48)
    print("Project Directory Structure Tree")
    print("=" * 48)
    sample_root = Path(".")
    print(f"📁 {sample_root.resolve().name}/")
    tree_lines = generate_tree(sample_root, max_depth=2)
    for line in tree_lines[:15]:
        print(line)
