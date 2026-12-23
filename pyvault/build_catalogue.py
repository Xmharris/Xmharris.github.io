#!/usr/bin/env python3
"""Build the PyVault catalogue data from pyvault/catalogue.json and the .py source files.

Usage:
  python3 pyvault/build_catalogue.py                 print the catalogue JSON to stdout
  python3 pyvault/build_catalogue.py --out FILE      write the catalogue JSON to FILE
  python3 pyvault/build_catalogue.py --patch-bundle [BUNDLE]
                                                     replace the catalogue data inside the built PyVault bundle
  python3 pyvault/build_catalogue.py --check [BUNDLE]
                                                     check that the built bundle matches this source

BUNDLE defaults to py-catalogue/assets/index-D3EW4IHY.js.
"""

import argparse
import ast
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
CATALOGUE = ROOT / "catalogue.json"
DEFAULT_BUNDLE = ROOT.parent / "py-catalogue" / "assets" / "index-D3EW4IHY.js"
BUNDLE_MARKER = "He=JSON.parse(`"


def analyse(code: str) -> dict:
    """Reads facts about a program straight from its source."""
    tree = ast.parse(code)
    imports = []
    for node in tree.body:
        if isinstance(node, ast.Import):
            imports += [alias.name.split(".")[0] for alias in node.names]
        elif isinstance(node, ast.ImportFrom) and node.module:
            imports.append(node.module.split(".")[0])
    return {
        "lines": code.count("\n") + 1,
        "imports": list(dict.fromkeys(imports)),
        "functions": [
            node.name
            for node in tree.body
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
        ],
        "classes": [node.name for node in tree.body if isinstance(node, ast.ClassDef)],
        "hasInput": "input(" in code,
    }


def build() -> list:
    catalogue = json.loads(CATALOGUE.read_text(encoding="utf-8"))
    programs = []
    for entry in catalogue["programs"]:
        source = ROOT / entry["source"]
        code = source.read_text(encoding="utf-8")
        if not code.endswith("\n"):
            code += "\n"
        info = analyse(code)
        programs.append(
            {
                "id": entry["id"],
                "name": entry["name"],
                "filename": entry["filename"],
                "repo": entry["repo"],
                "relativePath": entry["relativePath"],
                "category": entry["category"],
                "description": entry["description"],
                "code": code,
                "lines": info["lines"],
                "imports": info["imports"],
                "functions": info["functions"],
                "classes": info["classes"],
                "hasInput": info["hasInput"],
                "runnableInBrowser": entry.get("runnableInBrowser", True),
                "tags": entry.get("tags", []),
                "featured": entry.get("featured", False),
            }
        )
    return programs


def dump(programs: list) -> str:
    return json.dumps(programs, ensure_ascii=False, separators=(",", ":"))


def escape_for_template(text: str) -> str:
    """Escapes text so it can sit inside a JavaScript template literal."""
    return text.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")


def find_json_span(bundle: str):
    """Returns the (start, end) positions of the template literal that holds the catalogue data."""
    marker = bundle.find(BUNDLE_MARKER)
    if marker < 0:
        raise SystemExit("Could not find the catalogue data in the bundle.")
    start = marker + len(BUNDLE_MARKER)
    i = start
    while True:
        end = bundle.find("`", i)
        if end < 0:
            raise SystemExit("Unterminated catalogue data in the bundle.")
        backslashes = 0
        k = end - 1
        while k >= 0 and bundle[k] == "\\":
            backslashes += 1
            k -= 1
        if backslashes % 2 == 0:
            return start, end
        i = end + 1


def unescape_from_template(text: str) -> str:
    """Reverses escape_for_template."""
    out = []
    p = 0
    while p < len(text):
        char = text[p]
        if char == "\\" and p + 1 < len(text):
            nxt = text[p + 1]
            if nxt == "n":
                out.append("\n")
            elif nxt == "t":
                out.append("\t")
            elif nxt == "r":
                out.append("\r")
            elif nxt == "b":
                out.append("\b")
            elif nxt == "f":
                out.append("\f")
            elif nxt == "v":
                out.append("\v")
            elif nxt == "0":
                out.append("\0")
            elif nxt == "x":
                out.append(chr(int(text[p + 2 : p + 4], 16)))
                p += 2
            elif nxt == "u":
                if text[p + 2] == "{":
                    close = text.index("}", p + 2)
                    out.append(chr(int(text[p + 3 : close], 16)))
                    p = close
                else:
                    out.append(chr(int(text[p + 2 : p + 6], 16)))
                    p += 4
            elif nxt == "\n":
                pass
            else:
                out.append(nxt)
            p += 2
        else:
            out.append(char)
            p += 1
    return "".join(out)


def main() -> None:
    parser = argparse.ArgumentParser(description="Build the PyVault catalogue data from source.")
    parser.add_argument("--out", metavar="FILE", help="write the catalogue JSON array to FILE")
    parser.add_argument(
        "--patch-bundle",
        nargs="?",
        const=str(DEFAULT_BUNDLE),
        metavar="BUNDLE",
        help="update the catalogue data inside the built PyVault bundle (default: %(const)s)",
    )
    parser.add_argument(
        "--check",
        nargs="?",
        const=str(DEFAULT_BUNDLE),
        metavar="BUNDLE",
        help="check that the built bundle matches this source (default: %(const)s)",
    )
    args = parser.parse_args()

    programs = build()
    payload = dump(programs)

    if args.out:
        pathlib.Path(args.out).write_text(payload, encoding="utf-8")
        print(f"Wrote {len(programs)} programs to {args.out}")

    if args.patch_bundle:
        path = pathlib.Path(args.patch_bundle)
        bundle = path.read_text(encoding="utf-8")
        start, end = find_json_span(bundle)
        bundle = bundle[:start] + escape_for_template(payload) + bundle[end:]
        path.write_text(bundle, encoding="utf-8")
        print(f"Updated the catalogue data in {path} ({len(programs)} programs)")

    if args.check:
        path = pathlib.Path(args.check)
        bundle = path.read_text(encoding="utf-8")
        start, end = find_json_span(bundle)
        embedded = unescape_from_template(bundle[start:end])
        if embedded == payload:
            print(f"OK: {path} matches the source ({len(programs)} programs)")
        else:
            raise SystemExit(
                f"MISMATCH: {path} does not match the source in pyvault/. "
                "Run pyvault/build_catalogue.py --patch-bundle to update it."
            )

    if not (args.out or args.patch_bundle or args.check):
        try:
            print(payload)
        except BrokenPipeError:
            pass


if __name__ == "__main__":
    main()
