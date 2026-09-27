# Maintainer: Dolphin Oracle <dolphinoracle@gmail.com>
pkgname=plasma-modified-defaults-mx
pkgver=26.09.01mx25
pkgrel=1
pkgdesc="modified plasma defaults for mx and antiX linux"
arch=('any')
url="https://github.com/MX-Linux/plasma-modified-defaults-mx"
license=('GPL')
# The hook triggers on these two, and has nothing to override without them.
depends=('plasma-workspace' 'plasma-desktop')
makedepends=()
source=()
sha256sums=()

package() {
    # These files are shipped by plasma-workspace/plasma-desktop, so this
    # package must not install into /usr/share/plasma: pacman refuses a package
    # that ships a path another installed package owns.  They live in their own
    # directory instead, and a PostTransaction hook runs mx-plasma-defaults-apply
    # to copy them over the Plasma originals whenever Plasma or this package is
    # installed or upgraded.  Removing this package does not revert them; run
    # pacman -S --overwrite '/usr/share/plasma/*' plasma-workspace plasma-desktop
    local _dest="$pkgdir/usr/share/mx-plasma-defaults/plasma"

    install -Dm755 "$startdir/arch/mx-plasma-defaults-apply" \
        "$pkgdir/usr/bin/mx-plasma-defaults-apply"
    install -Dm644 "$startdir/arch/plasma-modified-defaults-mx.hook" \
        "$pkgdir/usr/share/libalpm/hooks/plasma-modified-defaults-mx.hook"

    # Install logout configuration
    install -Dm644 "$startdir/org.kde.breeze.desktop/logout/Logout.qml" \
        "$_dest/look-and-feel/org.kde.breeze.desktop/contents/logout/Logout.qml"

    # Install wallpaper configuration
    install -Dm644 "$startdir/org.kde.image/main.xml" \
        "$_dest/wallpapers/org.kde.image/contents/config/main.xml"

    # Install default panel layout
    install -Dm644 "$startdir/org.kde.plasma.desktop.defaultPanel/layout.js" \
        "$_dest/layout-templates/org.kde.plasma.desktop.defaultPanel/contents/layout.js"

    # Install kicker configuration
    install -Dm644 "$startdir/org.kde.plasma.kicker/main.xml" \
        "$_dest/plasmoids/org.kde.plasma.kicker/contents/config/main.xml"

    # Install kickoff configuration
    install -Dm644 "$startdir/org.kde.plasma.kickoff/main.xml" \
        "$_dest/plasmoids/org.kde.plasma.kickoff/contents/config/main.xml"

    # Install taskmanager configuration
    install -Dm644 "$startdir/org.kde.plasma.taskmanager/main.xml" \
        "$_dest/plasmoids/org.kde.plasma.taskmanager/contents/config/main.xml"
}
