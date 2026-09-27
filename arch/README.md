# Arch packaging: hook-based defaults

How the Arch package ships the MX/antiX Plasma defaults without colliding with
the Plasma packages. The Debian package is unaffected; it uses `dpkg-divert`.

## The problem

The published package installed its six override files straight into
`/usr/share/plasma`, where three of them are owned by other packages:

| path | owned by |
| --- | --- |
| `plasma/look-and-feel/org.kde.breeze.desktop/contents/logout/Logout.qml` | `plasma-workspace` |
| `plasma/wallpapers/org.kde.image/contents/config/main.xml` | `plasma-workspace` |
| `plasma/layout-templates/org.kde.plasma.desktop.defaultPanel/contents/layout.js` | `plasma-desktop` |

pacman checks every path a package is about to install against the paths the
other packages in the transaction ship (`lib/alpm/conflict.c`, CHECK 1) and
against the files already on disk (CHECK 2). Neither check can be satisfied by
declaring a relationship between the packages, so every install failed:

```
error: failed to commit transaction (conflicting files)
/usr/share/plasma/.../Logout.qml exists in both 'plasma-workspace' and 'plasma-modified-defaults-mx'
```

The only things that clear such a conflict are `--overwrite`, removing the
owning package in the same transaction, or not shipping the file at all
(`lib/alpm/conflict.c:455-465`, `:520-560`, `:660-668`).

## Why not `replaces=`

`replaces` is not a file-conflict mechanism. It is read in exactly one place,
`lib/alpm/sync.c:137`, to offer a **whole-package swap**:

```
Replace plasma-workspace with mxarch/plasma-modified-defaults-mx? [Y/n]
```

and `yesno()` returns its preset answer under `--noconfirm`
(`src/pacman/util.c:1736-1739`). Declaring
`replaces=('plasma-workspace' 'plasma-desktop')` would therefore have
`pacman -Syu` *remove Plasma* and install this package in its place, with no
prompt at all under `--noconfirm` (which `build-iso` always passes). Do not add
it.

## What this package does instead

The overrides move to a directory the package owns,
`/usr/share/mx-plasma-defaults/plasma/…`, keeping the same relative layout as
`/usr/share/plasma`. A `PostTransaction` hook runs
`mx-plasma-defaults-apply`, which copies each override onto the Plasma original.
It triggers on two things: `plasma-workspace`/`plasma-desktop` being installed
or upgraded, and this package itself being installed or upgraded — the second
one matters because a Plasma that is already current and untouched is not part
of that transaction, so the Plasma triggers alone would leave the overrides
unapplied after a plain `pacman -U`.

Consequences:

- No file is owned by two packages, so no transaction can fail on a conflict —
  including the ISO build, which needs no `--overwrite` for this package. The
  package's whole file list is disjoint from `plasma-workspace` and
  `plasma-desktop` (checked against Plasma 6.7.5).
- The MX defaults are re-applied after every Plasma transaction, so a Plasma
  update cannot silently drop them.
- The three Plasma-owned files are reported as altered by
  `pacman -Qkk plasma-workspace` and `pacman -Qkk plasma-desktop`. That is
  expected: they are modified outside the package database.
- The other three overrides
  (`plasmoids/org.kde.plasma.{kicker,kickoff,taskmanager}/contents/config/main.xml`)
  are shipped by no Plasma package, so the apply script creates them; that is
  what the old packaging installed directly.
- A path Plasma stops shipping keeps an MX copy. It is untracked, so
  `pacman -Qkk` is unaffected, and no Plasma package can conflict with it.
- The hook cannot break a system upgrade: `AbortOnFail` only applies to
  `PreTransaction` hooks, and libalpm merely warns if it is set on a
  `PostTransaction` one (`lib/alpm/hook.c:141`).
- Hooks are deduplicated by file name and run once per phase, so the two
  `Target =` lines and the second `[Trigger]` do not cause a double run.
- Removing this package does not revert the overrides. To get Plasma's
  originals back:
  `pacman -S --overwrite '/usr/share/plasma/*' plasma-workspace plasma-desktop`,
  or disable the hook by symlinking it to `/dev/null`.

`mx-plasma-defaults-apply` honours `OVERRIDE_DIR` and `SHARE_DIR` so it can be
tested against a staged tree without touching the running system.

## Files

- `PKGBUILD` (repository root) builds in-tree from `$startdir`, via
  `./build.sh --arch`.
- `arch/PKGBUILD` builds on OBS from the tarball the `tar_scm` service packs.
- `arch/mx-plasma-defaults-apply` and `arch/plasma-modified-defaults-mx.hook`
  are installed by both.
- The overrides themselves are the `org.kde.*` directories at the repository
  root, shared with the Debian package.

Keep the two PKGBUILDs' `package()` in step. `pkgver` tracks
`debian/changelog`; bump `pkgrel` for an Arch-only change, since a
`pkgver`/`pkgrel` bump is what gets a new OBS build into `[mxarch]`.

Build and check:

```sh
./build.sh --arch && pacman -U build/*.pkg.tar.zst
pacman -Qkk plasma-workspace     # expect the 2 overridden Plasma paths as altered
pacman -Qkk plasma-desktop       # expect the defaultPanel layout.js as altered
pacman -Qo /usr/bin/mx-plasma-defaults-apply
```

If the hook is not picked up, `pacman -Dk` lists the hooks libalpm loaded.

Until `[mxarch]` serves this build, the ISO build is still installing the
colliding package and needs a narrow `--overwrite` for those three paths.

## Applet config overrides

Since Plasma 6, kicker, kickoff and taskmanager are compiled plugins
(`/usr/lib/qt6/plugins/plasma/applets/*.so`) with their config schema built in,
so the `plasmoids/*/contents/config/main.xml` copies are most likely not read.
The settings that matter are written into new panels by
`org.kde.plasma.desktop.defaultPanel/layout.js` instead.

## Checks after publishing

- Fresh install with Plasma already present: the hook fires because the
  package itself was installed, and the logout dialog, wallpaper, default panel
  and the kicker/kickoff/taskmanager defaults are the MX ones.
- `pacman -Syu` that upgrades `plasma-workspace`: transaction succeeds with no
  conflict, and the MX files are still in place afterwards.
- `pacman -Qo /usr/share/plasma/plasmoids/org.kde.plasma.taskmanager/contents/config/main.xml`
  reports nothing (no package owns that path, the apply script created it) and
  the three overridden paths still report `plasma-workspace` / `plasma-desktop`.
- Disable test: replace the hook with a symlink to `/dev/null`, upgrade
  Plasma, confirm Plasma's originals come back.

## Longer term

Option (b) from the discussion is still worth doing: ship an
`org.mx.plasma.desktop` look-and-feel of MX's own (breeze plus the logout
dialog and wallpaper defaults), put the panel layout in
`/etc/skel/.config/plasma-org.kde.plasma.desktop-appletsrc` and the
kicker/kickoff/taskmanager defaults in skel config. Then nothing Plasma ships
is modified at all, so the hook disappears and `pacman -Qkk` is clean; Plasma
changes reach users only through the look-and-feel, which gets rebased
deliberately instead of by a file copy.
