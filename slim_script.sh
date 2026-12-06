#!/bin/sh
# One slimming entry point for local builds and GitLab CI.
set -eu
VERSION=${1:-$(git describe --tags --abbrev=0 2>/dev/null || echo latest)}
SLIM_IMAGE=${SLIM_IMAGE:-mintoolkit/mint}
full_image="korap/kalamar:${VERSION}-large"
slim_image="korap/kalamar:${VERSION}"

# Neither the build nor the slimming probe may supply a shared cookie secret
# to users of the resulting image. AutoSecrets creates it on first startup.
assert_no_secrets() {
  docker run --rm --entrypoint sh "$1" -ec '
    for file in /kalamar/kalamar.secret /kalamar/kalamar.secret.json; do
      if [ -e "$file" ] || [ -L "$file" ]; then
        echo "Unexpected application secret in Docker image: $file" >&2
        exit 1
      fi
    done
  '
}
assert_no_secrets "$full_image"

# Keep every installed Perl library/data directory, not only the files touched
# by a probe. Locale, Unicode and timezone resources are loaded lazily.
paths=$(docker run --rm --entrypoint perl "$full_image" script/check-runtime --paths)
set -- --http-probe=true \
  --exec='perl Makefile.PL && MOJO_MODE=test make test && perl script/check-runtime --manifest /kalamar/runtime-manifest.json && unzip -v' \
  --include-workdir=true \
  --exclude-pattern=/kalamar/kalamar.secret \
  --exclude-pattern=/kalamar/kalamar.secret.json \
  --exclude-pattern=/tmp/chi-driver-fastmmap \
  '--exclude-pattern=/tmp/chi-driver-fastmmap/**' \
  --tag "$slim_image" --tag korap/kalamar:latest
while IFS= read -r directory; do
  [ -n "$directory" ] && set -- "$@" "--include-path=$directory"
done <<PATHS
$paths
PATHS
# The old host slim binary uses a Docker API unsupported by newer daemons.
# The same containerized Mint invocation is used locally and in CI.
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  "$SLIM_IMAGE" --crt-api-version 1.46 build "$@" "$full_image"
# Never publish an image just because the optimization command returned: check
# its language resources in a fresh runtime process.
assert_no_secrets "$slim_image"
docker run --rm --entrypoint perl "$slim_image" script/check-runtime \
  --manifest /kalamar/runtime-manifest.json
# Feature-specific runtime checks are separate from the general resource check.
docker run --rm --entrypoint perl "$slim_image" script/check-downtime
