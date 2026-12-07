"""Selective CD: decide se o deploy automático publica uma nova release (PUBLISH), não publica (NO_DEPLOY) ou é recusado.

A referência é a release ATIVA, lida agora no domínio público: ponteiro na raiz e manifesto público da release. A
comparação usa o núcleo do manifesto sem o SHA de origem. Esse núcleo cobre arquivos (SHA-256 de cada byte),
config.json gerado das variables do environment, builder, dependências da raiz e contrato da API. O HTML raiz
(pointer.html, fora de `files`) é comparado sem a identidade versionada da release.

O modo de certificação do PR integrado (CERTIFICATION, vindo do gate) limita o que pode ser publicado:

- FULL_CI: a árvore integrada passou pelas suítes completas. Núcleo idêntico e bytes servidos íntegros: NO_DEPLOY.
  Qualquer diferença, erro ou leitura incompleta: PUBLISH, como antes.
- DOCS_ONLY: só a documentação foi certificada. Pode publicar apenas o conteúdo que já está ativo, que foi certificado
  quando foi publicado. Núcleo idêntico e bytes íntegros: NO_DEPLOY. Núcleo idêntico com bytes servidos danificados:
  PUBLISH, que republica o mesmo conteúdo. Conteúdo diferente, por exemplo uma alteração funcional anterior cujo
  deploy foi recusado, ou ausência de prova: REFUSED. Uma árvore que só teve a documentação certificada nunca leva
  código novo à produção.

Disparos manuais sempre publicam: os procedimentos de recuperação, publicação e rollback não mudam. Sem AWS.
"""
import json

from frontend_release import (RELEASE_ID_RE, RELEASES_PREFIX, SHA_RE, ReleaseError, manifest_problems, pointer_release,
                              sha256_hex, smoke_problems, validate_public_origin)

PUBLISH, NO_DEPLOY, REFUSED = "PUBLISH", "NO_DEPLOY", "REFUSED"
FULL_CI, DOCS_ONLY = "FULL_CI", "DOCS_ONLY"
# Núcleo publicável: tudo o que o manifesto descreve, exceto o SHA de origem (que muda a cada commit).
EQUIVALENCE_KEYS = ("schema", "mode", "builder_sha256", "files", "config", "document_relative", "api")


def core(manifest: dict) -> dict:
    return {key: manifest[key] for key in EQUIVALENCE_KEYS}


def _unproven(certification: str, reason: str) -> tuple:
    """Sem prova de equivalência: FULL_CI publica como antes; DOCS_ONLY não pode publicar conteúdo não certificado."""
    if certification == DOCS_ONLY:
        return REFUSED, [f"{reason}; a certificação foi só documental e não cobre conteúdo diferente do ativo. "
                         "Integre uma mudança com FULL_CI ou use o procedimento manual de publicação."]
    return PUBLISH, [reason]


def canonical_pointer(pointer: bytes, release_id: str) -> bytes:
    """index.html publicado sem a identidade versionada que o builder injeta (meta e caminhos releases/<id>/).

    O HTML raiz não está em `files`: a comparação do conteúdo da raiz é feita por aqui. O id é substituído inteiro,
    em todas as ocorrências; qualquer outra diferença de bytes continua diferença.
    """
    if not RELEASE_ID_RE.fullmatch(release_id or "") or pointer.count(release_id.encode()) < 2:
        raise ReleaseError("Ponteiro sem a identidade da release.")
    return pointer.replace(release_id.encode(), b"<release>")


def decide(env: dict, built: dict, fetch, github_get, built_pointer: bytes = b"") -> tuple:
    """(decisão, motivos). fetch(url) -> (status, headers, corpo); github_get(path) -> (status, JSON).

    built_pointer: bytes do pointer.html construído; sem eles não há prova de equivalência do HTML raiz.
    """
    if env.get("GITHUB_EVENT_NAME") != "push" or env.get("OPERATION") != "deploy":
        return PUBLISH, ["operação manual ou não automática: a publicação segue o operador"]
    certification = env.get("CERTIFICATION", "")
    if certification not in (FULL_CI, DOCS_ONLY):
        return REFUSED, [f"modo de certificação ausente ou inválido no gate ({certification!r})"]
    try:
        if manifest_problems(built) or built.get("mode") != "modern" or built.get("source_sha") != env.get("GITHUB_SHA"):
            return _unproven(certification, "o manifesto construído não é uma release moderna válida deste commit")
        origin = validate_public_origin(env.get("PUBLIC_ORIGIN", ""))
        status, _, body = fetch(f"{origin}/")
        active_id = pointer_release(body) if status == 200 else None
        if not isinstance(active_id, str) or not RELEASE_ID_RE.fullmatch(active_id):
            return _unproven(certification, f"release ativa não identificada no domínio público (HTTP {status})")
        status, _, raw = fetch(f"{origin}/{RELEASES_PREFIX}{active_id}/manifest.json")
        if status != 200:
            return _unproven(certification, f"manifesto da release ativa {active_id} ilegível (HTTP {status})")
        active = json.loads(raw)
        if manifest_problems(active) or active.get("release_id") != active_id or active.get("mode") != "modern":
            return _unproven(certification, f"manifesto da release ativa {active_id} inválido ou de outro modo")
        source, sha, repo = active.get("source_sha"), env.get("GITHUB_SHA", ""), env.get("GITHUB_REPOSITORY", "")
        if not SHA_RE.fullmatch(source or "") or not SHA_RE.fullmatch(sha):
            return _unproven(certification, "SHA de origem da release ativa ou do commit inválido")
        status, compare = github_get(f"/repos/{repo}/compare/{source}...{sha}")
        if status != 200 or not isinstance(compare, dict) or compare.get("status") not in ("ahead", "identical"):
            return _unproven(certification, f"a origem da release ativa ({source[:12]}) não é ancestral comprovada deste commit")
        different = [key for key in EQUIVALENCE_KEYS if core(active)[key] != core(built)[key]]
        # HTML raiz: o ponteiro ativo precisa ser o atestado pelo manifesto e o servido na raiz e em /index.html; o
        # construído precisa ser o descrito pelo manifesto construído. Sem a identidade versionada, os dois são iguais.
        status, _, active_pointer = fetch(f"{origin}/{RELEASES_PREFIX}{active_id}/pointer.html")
        if status != 200 or sha256_hex(active_pointer) != active["pointer"].get("sha256"):
            return _unproven(certification, f"ponteiro da release ativa {active_id} ilegível ou diferente do manifesto")
        for path in ("/", "/index.html"):
            status, _, served_root = fetch(f"{origin}{path}")
            if status != 200 or served_root != active_pointer:
                return _unproven(certification, f"{path} servido difere do ponteiro atestado da release ativa {active_id}")
        if sha256_hex(built_pointer) != built["pointer"].get("sha256"):
            return _unproven(certification, "ponteiro construído ausente ou diferente do manifesto construído")
        if canonical_pointer(active_pointer, active_id) != canonical_pointer(built_pointer, built["release_id"]):
            different.append("index.html")
        if different:
            return _unproven(certification, f"conteúdo publicável difere da release ativa {active_id}: {', '.join(different)}")
        # Mesmo conteúdo descrito: confere os bytes servidos (relê o ponteiro e cada arquivo) antes de não publicar.
        served = smoke_problems(fetch, origin, active)
        if served:
            return PUBLISH, [f"conteúdo idêntico ao da release ativa {active_id}, mas os bytes servidos divergem "
                             f"({len(served)} problema(s)); republica o mesmo conteúdo certificado"]
        return NO_DEPLOY, [f"conteúdo publicável idêntico ao da release ativa {active_id} (origem {source[:12]}) e bytes "
                           "servidos conferidos: nada a enviar, ativar ou invalidar"]
    except (ReleaseError, ValueError, KeyError, TypeError, AttributeError, OSError) as err:
        return _unproven(certification, f"decisão impossível ({type(err).__name__})")
