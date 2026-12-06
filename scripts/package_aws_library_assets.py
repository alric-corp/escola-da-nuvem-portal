"""Verifica e empacota a seleção de ícones adquirida diretamente da AWS no build."""
import hashlib
import json
import os
import re
import tempfile
import subprocess
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

ICON_DIR = "assets/aws-icons"
FAMILIES = ("categories", "services", "resources", "resources-dark", "groups")
MEMBER_FAMILY = ("Category-Icons", "Architecture-Service-Icons", "Resource-Icons", "Resource-Icons", "Architecture-Group-Icons")
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
SVG = "{http://www.w3.org/2000/svg}"
SVG_ELEMENTS = frozenset("svg g title desc rect path defs clipPath text tspan circle ellipse line polyline polygon".split())
SVG_ATTRIBUTES = frozenset(
    "id viewBox version width height x y x1 y1 x2 y2 rx ry cx cy r d points fill stroke stroke-width "
    "fill-rule clip-rule clip-path transform stroke-dasharray stroke-linejoin stroke-linecap "
    "stroke-miterlimit stroke-opacity fill-opacity opacity font-family font-weight font-size text-anchor "
    "dominant-baseline pointer-events preserveAspectRatio".split()
)


def validate_svg(data, filename):
    """Aceita apenas desenhos passivos. Recusa CSS, links, entidades e instruções XML."""
    contents = data.lstrip()
    if contents.startswith(b"<?xml "):
        contents = contents.split(b"?>", 1)[-1]
    if re.search(rb"<[!?](?!--)", contents):
        raise ValueError(f"Declaração inesperada em {filename}")
    root = ET.fromstring(data)
    if root.tag != SVG + "svg" or "viewBox" not in root.attrib:
        raise ValueError(f"SVG sem área de desenho: {filename}")
    ids = {element.get("id") for element in root.iter() if element.get("id")}
    for element in root.iter():
        if not element.tag.startswith(SVG) or element.tag.removeprefix(SVG) not in SVG_ELEMENTS:
            raise ValueError(f"Elemento SVG inesperado em {filename}: {element.tag}")
        for name, value in element.attrib.items():
            if name not in SVG_ATTRIBUTES:
                raise ValueError(f"Atributo SVG inesperado em {filename}: {name}")
            if "url" in value.lower():
                reference = re.fullmatch(r"url\(#([\w./:-]+)\)", value)
                if name != "clip-path" or not reference or reference[1] not in ids:
                    raise ValueError(f"Referência SVG inesperada em {filename}: {name}")


def package_path(catalog):
    signature = catalog["sha256"]
    if not re.fullmatch(r"[0-9a-f]{64}", signature):
        raise ValueError("SHA-256 inválido no catálogo de ícones AWS")
    supplied = os.environ.get("AWS_ARCHITECTURE_ICON_PACKAGE")
    path = Path(supplied) if supplied else Path(tempfile.gettempdir()) / f"edn-aws-icons-{signature}.zip"
    if not path.is_file() and not supplied:
        url = catalog["download"]
        if not re.fullmatch(r"https://d1\.awsstatic\.com/onedam/marketing-channels/website/public/shared/"
                            r"architecture-icon-release/Icon-package_[0-9]{8}\.[0-9a-f]+\.zip", url):
            raise ValueError("Origem de ícones AWS inválida")
        with tempfile.NamedTemporaryFile(dir=path.parent) as temporary:
            try:
                subprocess.run(["curl", "-q", "--fail", "--silent", "--show-error", "--proto", "=https",
                                "--retry", "2", "--max-time", "45", "--max-filesize", str(25 * 1024 * 1024),
                                "--output", temporary.name, url], check=True)
            except (subprocess.CalledProcessError, FileNotFoundError) as error:
                raise ValueError("Falha ao adquirir os ícones AWS. Use AWS_ARCHITECTURE_ICON_PACKAGE com o ZIP oficial.") from error
            if hashlib.sha256(Path(temporary.name).read_bytes()).hexdigest() != signature:
                raise ValueError("O pacote AWS baixado diverge do SHA-256 registrado")
            # Mantém o cache inteiro mesmo se dois builds começarem juntos.
            try:
                os.link(temporary.name, path)
            except FileExistsError:
                pass
    if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != signature:
        raise ValueError(f"Pacote de ícones ausente ou incompatível: {path}")
    return path


def package_aws_icons(source, dist, files):
    metadata = (source / ICON_DIR / "catalog.js").read_text(encoding="utf-8").strip()
    catalog = json.loads(metadata.removeprefix("export const awsIconCatalog = ").removesuffix(";"))
    registry = {family: sorted(catalog[family]) for family in FAMILIES}
    assets = {
        f"{ICON_DIR}/{family}/{slug}.svg": member
        for family, prefix in zip(FAMILIES, MEMBER_FAMILY)
        for slug, member in catalog[family].items()
        if SLUG.fullmatch(slug) and member.startswith(prefix + "_")
        and member.endswith(".svg") and all(part not in ("", ".", "..") for part in member.split("/"))
    }
    expected = {file for file in files if file.startswith(ICON_DIR + "/") and file.endswith(".svg")}
    if len(assets) != sum(map(len, registry.values())) or assets.keys() != expected:
        raise ValueError("A seleção de ícones diverge da lista de arquivos da release")
    icons = {}
    hashes = set()
    with zipfile.ZipFile(package_path(catalog)) as package:
        for rel, member in assets.items():
            if package.getinfo(member).file_size > 64 * 1024:
                raise ValueError(f"Ícone excede o tamanho permitido: {member}")
            data = package.read(member)
            validate_svg(data, member)
            digest = hashlib.sha256(data).digest()
            if digest in hashes:
                raise ValueError(f"Ícone duplicado: {member}")
            hashes.add(digest)
            icons[rel] = data
    for rel, data in icons.items():
        target = dist / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    return set(assets)
