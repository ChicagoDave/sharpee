# Dockerfile — the Linux build and test image for Chord Ava (the Avalonia
# desktop head, tools/ide/PaneHost).
#
# Purpose: one image in which the head is compiled, tested, launched under a
# virtual display and packed for Linux x86_64, on a Mac that has no Linux
# machine beside it.
#
# Public interface: built and run only through run-in-container.sh, beside
# this file. That script names the platform (linux/amd64) and every mount;
# nothing here does. The image is built locally and is never pushed.
#
# Owner context: tools/ide — Linux release tooling for the Avalonia head.
#
# THE PINS ARE THE HEAD'S OWN (tools/ide/PaneHost/README.md, "Pinned
# versions"): .NET SDK 10.0.300 and vpk 1.2.0. Changing either here is a
# decision, not an upgrade chore, and it is David's.
#
# THE RUNTIME THE APP CARRIES IS NOT THIS IMAGE'S. SDK 10.0.300 brings runtime
# 10.0.8, and the packaged app carries 10.0.16: PaneHost.csproj sets
# RuntimeFrameworkVersion for self-contained publishes, so the publish fetches
# that runtime pack from NuGet into the named volume. That pin is in the same
# table, and it is not set or changed here.
#
# NO NODE, DELIBERATELY. Every `node` a run uses must come from the vendored
# toolchain (tools/ide/vendor-toolchain.sh --target linux), because that is
# the only Node an author's machine is promised. A Node on this image's PATH
# would let a broken toolchain pass.
#
# NO FUSE, DELIBERATELY. Whether the packed AppImage needs the host's FUSE is
# a finding this image exists to measure, so it starts without one.
FROM ubuntu:24.04

ARG DOTNET_SDK_VERSION=10.0.300
ARG VPK_VERSION=1.2.0

ENV DEBIAN_FRONTEND=noninteractive

# In three groups, so a later reader can tell which package answers which need:
#   1. what the .NET SDK and its installer need;
#   2. what `vpk pack` needs on Linux — a missing mksquashfs aborts the pack,
#      and a missing zstd does not fail but falls back to bsdiff at 8.5 times
#      the pack time (docs/work/archive/avalonia-ide-evaluation/phase-8-linux-check.md);
#   3. what the head needs to start: an X server, GTK 3, WebKitGTK 4.1 and one
#      fixed-pitch font.
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      ca-certificates curl file xz-utils libicu74 libssl3t64 zlib1g \
      squashfs-tools zstd \
      xvfb xauth libgtk-3-0t64 libwebkit2gtk-4.1-0 libx11-6 libice6 libsm6 \
      libfontconfig1 fonts-dejavu-core \
 && rm -rf /var/lib/apt/lists/*

# The SDK by exact version, from Microsoft's own installer. A distribution
# package would track the feed's newest patch, which is how the evaluation's
# Linux legs ended up on 10.0.401.
RUN curl -fsSL https://dot.net/v1/dotnet-install.sh -o /tmp/dotnet-install.sh \
 && bash /tmp/dotnet-install.sh --version "${DOTNET_SDK_VERSION}" --install-dir /usr/share/dotnet \
 && ln -s /usr/share/dotnet/dotnet /usr/bin/dotnet \
 && rm /tmp/dotnet-install.sh

ENV DOTNET_ROOT=/usr/share/dotnet \
    DOTNET_CLI_TELEMETRY_OPTOUT=1 \
    DOTNET_NOLOGO=1

# vpk into a fixed tool path, not a home directory, so it is on PATH for
# whichever user a run names.
RUN dotnet tool install --tool-path /opt/dotnet-tools vpk --version "${VPK_VERSION}"
ENV PATH="/opt/dotnet-tools:${PATH}"
