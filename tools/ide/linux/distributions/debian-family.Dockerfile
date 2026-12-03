# debian-family.Dockerfile — one Debian or Ubuntu release as an author would
# have it after following the download page, for launching the packed Chord Ava.
#
# Purpose: the download page's Linux requirement line is chosen from what
# actually launched (the Linux download plan's D-6), one distribution release
# at a time. BASE names the release; the rest is the same for the family.
#
# Public interface: built and run only by
# `run-in-container.sh packaged-distributions`, which passes BASE.
#
# Owner context: tools/ide — Linux release tooling for the Avalonia head.
#
# TWO GROUPS OF PACKAGES, KEPT APART ON PURPOSE:
#   1. What the page tells the author to install: libwebkit2gtk-4.1-0, alone.
#      It brings GTK 3 with it. If this one package is not enough for the app
#      to start, that is the finding, and it must not be hidden by adding more.
#   2. Test harness only: a display (xvfb, xauth), one fixed-pitch font, and
#      the tools that take the AppImage's payload out of the file
#      (squashfs-tools), since the emulator cannot execute the file itself.
ARG BASE=ubuntu:24.04
FROM ${BASE}

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update \
 && apt-get install -y --no-install-recommends libwebkit2gtk-4.1-0 \
 && rm -rf /var/lib/apt/lists/*

RUN apt-get update \
 && apt-get install -y --no-install-recommends xvfb xauth fonts-dejavu-core squashfs-tools file \
 && rm -rf /var/lib/apt/lists/*
