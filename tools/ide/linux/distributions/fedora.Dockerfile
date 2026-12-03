# fedora.Dockerfile — one Fedora release as an author would have it after
# following the download page, for launching the packed Chord Ava.
#
# Purpose, public interface and owner context: as debian-family.Dockerfile,
# beside this file. BASE names the release.
#
# TWO GROUPS OF PACKAGES, KEPT APART ON PURPOSE:
#   1. What the page tells the author to install: webkit2gtk4.1, alone.
#   2. Test harness only: a display, one fixed-pitch font, and the tools that
#      take the AppImage's payload out of the file.
ARG BASE=fedora:45
FROM ${BASE}

RUN dnf install -y --setopt=install_weak_deps=False webkit2gtk4.1 \
 && dnf clean all

RUN dnf install -y --setopt=install_weak_deps=False \
      xorg-x11-server-Xvfb xorg-x11-xauth dejavu-sans-mono-fonts squashfs-tools file which \
 && dnf clean all
