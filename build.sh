#!/bin/bash

set -e

# Check if --arch argument is provided
if [ "$1" != "--arch" ]; then
    echo "Usage: $0 --arch"
    echo "Builds a tar.zst package for Arch Linux and places it in build/"
    exit 1
fi

# Create build directory if it doesn't exist
mkdir -p build

# Set makepkg to use build/ as the base directory for all build operations
export BUILDDIR="$(pwd)/build"
export PKGDEST="$(pwd)/build"
export SRCDEST="$(pwd)/build/src"

# Build the package with zstd compression
PKGEXT='.pkg.tar.zst' makepkg -f

echo "Package built successfully and placed in build/"