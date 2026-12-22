{
  lib,
  stdenv,
  autoPatchelfHook,
  fetchurl,
  fetchFromGitHub,
  # Public URL that Hugo bakes into the generated pages and feeds.
  baseURL,
}:

let
  # Hugo 0.131.0, the version pinned by the site's own GitHub Actions workflow
  # (newer Hugo removed template functions the site uses, e.g. crypto.FNV32a).
  # nixpkgs only ships the newest Hugo, so we use the same extended binary the
  # workflow installs.
  hugo =
    stdenv.mkDerivation {
      pname = "hugo-extended";
      version = "0.131.0";

      src = fetchurl {
        url = "https://github.com/gohugoio/hugo/releases/download/v0.131.0/hugo_extended_0.131.0_linux-amd64.tar.gz";
        hash = "sha256-iLoSxidyRpaVv/DuCnJL8SkimVJD7YZgdrFlrUCd6QE=";
      };

      nativeBuildInputs = [ autoPatchelfHook ];
      # The extended Hugo binary links against libstdc++ and libgcc.
      buildInputs = [ stdenv.cc.cc.lib ];

      sourceRoot = ".";

      installPhase = ''
        mkdir -p $out/bin
        install -m755 hugo $out/bin/hugo
      '';

      meta.mainProgram = "hugo";
    };
in

stdenv.mkDerivation (finalAttrs: {
  pname = "sneikf-blog";
  version = "0-unstable-2026-12-15";

  src = fetchFromGitHub {
    owner = "SneikF";
    repo = "SneikF.github.io";
    rev = "095a8d58519e148ff419b538165effa0ad737dba";
    hash = "sha256-Q/3u+KZ2eX3Re9o4I9qBv2GEqWWuLfX6uzR0jilv+gM=";
  };

  nativeBuildInputs = [ hugo ];

  buildPhase = ''
    runHook preBuild
    hugo --gc --minify --baseURL ${lib.escapeShellArg baseURL}
    runHook postBuild
  '';

  installPhase = ''
    runHook preInstall
    mkdir -p $out
    cp -r public/. $out/
    runHook postInstall
  '';

  meta = {
    description = "Static site of Esneider Sierra (math, CS, stories, photos) built for ${baseURL}";
    homepage = "https://github.com/SneikF/SneikF.github.io";
    license = [
      lib.licenses.mit
      lib.licenses.cc-by-sa-40
    ];
    platforms = lib.platforms.all;
  };
})
