# PyVault source

Source of truth for the 29 Python programs in the PyVault catalogue
(the live page is `/py-catalogue/`).

## Layout

- `programs/<category>/<filename>.py` — the Python programs, grouped by category.
- `catalogue.json` — the ordered list of programs: title, filename, category,
  original repo, description, tags, and the `source` path of the `.py` file.
- `build_catalogue.py` — builds the catalogue data the PyVault app reads, from
  these files. It fills in line count, imports, functions, classes and the
  interactive flag, so you do not edit those by hand.

## Common tasks

- **Edit a program:** change its `.py` file, then run `--patch-bundle` (below).
- **Add a program:** put the `.py` file in the right `programs/<category>/`
  folder, add an entry to `catalogue.json`, then run `--patch-bundle`.
- **Remove a program:** delete its entry in `catalogue.json` and its `.py` file,
  then run `--patch-bundle`.

## Build commands

```bash
# Check that the built bundle matches this source (exits 1 on a mismatch)
python3 pyvault/build_catalogue.py --check

# Update the catalogue data inside the built PyVault app
python3 pyvault/build_catalogue.py --patch-bundle

# Write the catalogue JSON array to a file (for a fresh app build)
python3 pyvault/build_catalogue.py --out pyvault/catalogue.generated.json
```

`--check` and `--patch-bundle` use `py-catalogue/assets/index-D3EW4IHY.js` by
default. Pass another path to use a different bundle file.

## Note

`py-catalogue/` holds the built Vite app. Its readable React source is not in
this repository, so `--patch-bundle` updates the catalogue data inside the built
file. If the app source is added later, import `catalogue.json` (or the output
of `--out`) there instead of keeping the program data inline.
