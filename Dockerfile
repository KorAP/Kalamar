# Build assets in builder image
FROM node:25 AS assetbuilder

WORKDIR '/app'

# This follows the "multi-stage build" pattern

RUN npm install grunt && \
    npm install -g grunt-cli

# Copy repository respecting .dockerignore
COPY . /kalamar

RUN cd /kalamar && \
    npm install && \
    grunt && \
    rm -rf node_modules \
           dev/css  \
           dev/font \
           dev/img  \
           dev/js/bench  \
           dev/js/runner \
           dev/js/spec \
           dev/scss && \
    rm package-lock.json \
       dev/robots.txt

# Use alpine linux AS base image
FROM alpine:3.23 AS kalamar

# cpm otherwise starts one worker per CPU, including on shared CI runners.
ARG CPM_WORKERS=2

RUN apk update && \
    apk add --no-cache git \
            perl \
            perl-io-socket-ssl \
            perl-dev \
            g++ \
            make \
            wget \
            perl-doc \
            libxml2-dev \
            perl-xml-libxml \
            perl-module-pluggable \
            perl-datetime \
            perl-readonly \
            unzip \
            curl && \
    set -o pipefail

RUN curl -fsSL https://raw.githubusercontent.com/kupietz/cpm/main/cpm > /bin/cpm && chmod a+x /bin/cpm

# Dumbbench still expects the pre-1.00 order statistics semantics.
RUN cpm install --workers "$CPM_WORKERS" --test -g Cpanel::JSON::XS File::ShareDir::Install EV IO::Socket::Socks && \
    cpm install --workers "$CPM_WORKERS" --test -g "https://cpan.metacpan.org/authors/id/S/SM/SMUELLER/Statistics-CaseResampling-0.19.tar.gz" && \
    cpm install --workers "$CPM_WORKERS" --test -g "https://github.com/KorAP/KorAP-XML-TEI/archive/refs/tags/v2.6.1.tar.gz" && \
    cpm install --workers "$CPM_WORKERS" --test -g "https://github.com/KorAP/KorAP-XML-Krill/archive/refs/tags/v0.64.tar.gz" && \
    cpm install --workers "$CPM_WORKERS" --test -g "https://github.com/KorAP/KorAP-XML-CoNLL-U/archive/refs/tags/v0.6.3.tar.gz"

# Copy assets from former container
COPY --from=assetbuilder /kalamar /kalamar

WORKDIR /kalamar

# Install Kalamar including all dependencies
# Session::Token 1.503 uses C declarations incompatible with GCC 15's C23
# default. Compile only that dependency in the previous C standard.
RUN PERL_MM_OPT='CC="cc -std=gnu17"' cpm install --workers "$CPM_WORKERS" --test -g Session::Token
RUN cpm install --workers "$CPM_WORKERS" --test -g && \
    rm -f /kalamar/kalamar.secret /kalamar/kalamar.secret.json

# Remove all build dependencies
RUN rm /bin/cpm && \
    apk del git \
            perl-dev \
            perl-doc \
            g++ \
            wget \
            libxml2-dev \
            curl && \
            rm -rf /root/.cpanm \
                   /usr/local/share/man

# Record all language/library resources before slimming. The same checker is
# run again in a fresh process against the finished slim image.
RUN perl script/check-runtime --record /kalamar/runtime-manifest.json && \
    test ! -e /kalamar/kalamar.secret && \
    test ! -e /kalamar/kalamar.secret.json

RUN addgroup -S korap && \
    adduser -S kalamar -G korap && \
    chown -R kalamar:korap /kalamar

USER kalamar

RUN mkdir /kalamar/data

ENV MOJO_PORT=64543
ENV MOJO_LISTEN=http://*:${MOJO_PORT}
ENV MOJO_MODE=production

RUN echo "{Kalamar=>{plugins=>['KorAPXML2Krill','Tei2KorAPXML','KorAPXML2CoNLLU','Plugins'],proxies=>['PROXY_STUB']},'Kalamar-Plugins'=>{default=>['PLUGIN_STUB']}}" > kalamar.production.conf

EXPOSE ${MOJO_PORT}

ENTRYPOINT [ "perl", "script/kalamar" ]

CMD [ "daemon" ]

LABEL description="Docker Image for Kalamar, the KorAP user frontend, including Conversion"
LABEL maintainer="korap@ids-mannheim.de"
LABEL repository="https://github.com/KorAP/Kalamar"

# docker build -f Dockerfile -t korap/kalamar:x.xx-large --target kalamar .

# Slimming (https://github.com/mintoolkit/mint):
# ./slim_script.sh "x.xx"
