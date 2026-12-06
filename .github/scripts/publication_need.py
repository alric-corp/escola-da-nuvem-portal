"""Selective CD: decide se o deploy automático precisa publicar uma nova release (PUBLISH) ou não (NO_DEPLOY).

NO_DEPLOY só quando o conteúdo publicável recém-construído deste commit é idêntico ao da release ATIVA, lida agora no
domínio público (ponteiro na raiz e manifesto público da release). A comparação usa o núcleo do manifesto sem o SHA de
origem: arquivos (SHA-256 de cada byte), config.json gerado das variables do environment, builder, dependências da raiz
e contrato da API. Por comparar com o que está ativo, e não com o commit anterior:

- uma alteração funcional anterior não publicada (deploy recusado, cancelado ou falho) continua no build e não está
  ativa, então a decisão é PUBLISH; o commit seguinte só documental não a esconde;
- uma mudança nas variables do environment (config.json) também diverge e publica.

Qualquer erro, leitura incompleta, manifesto inválido, release ativa legada ou SHA de origem fora do histórico da main
decide PUBLISH (o comportamento anterior). Disparos manuais sempre publicam: os procedimentos de recuperação,
publicação e rollback não mudam. Sem AWS e sem credenciais.
"""
import json

from frontend_release import (RELEASE_ID_RE, RELEASES_PREFIX, SHA_RE, ReleaseError, manifest_problems, pointer_release,
                              validate_public_origin)

PUBLISH, NO_DEPLOY = "PUBLISH", "NO_DEPLOY"
# Núcleo publicável: tudo o que o manifesto descreve, exceto o SHA de origem (que muda a cada commit).
EQUIVALENCE_KEYS = ("schema", "mode", "builder_sha256", "files", "config", "document_relative", "api")


def core(manifest: dict) -> dict:
    return {key: manifest[key] for key in EQUIVALENCE_KEYS}


def decide(env: dict, built: dict, fetch, github_get) -> tuple:
    """(decisão, motivos). fetch(url) -> (status, headers, corpo); github_get(path) -> (status, JSON)."""
    if env.get("GITHUB_EVENT_NAME") != "push" or env.get("OPERATION") != "deploy":
        return PUBLISH, ["operação manual ou não automática: a publicação segue o operador"]
    try:
        if manifest_problems(built) or built.get("mode") != "modern" or built.get("source_sha") != env.get("GITHUB_SHA"):
            return PUBLISH, ["o manifesto construído não é uma release moderna válida deste commit"]
        origin = validate_public_origin(env.get("PUBLIC_ORIGIN", ""))
        status, _, body = fetch(f"{origin}/")
        active_id = pointer_release(body) if status == 200 else None
        if not isinstance(active_id, str) or not RELEASE_ID_RE.fullmatch(active_id):
            return PUBLISH, [f"release ativa não identificada no domínio público (HTTP {status})"]
        status, _, raw = fetch(f"{origin}/{RELEASES_PREFIX}{active_id}/manifest.json")
        if status != 200:
            return PUBLISH, [f"manifesto da release ativa {active_id} ilegível (HTTP {status})"]
        active = json.loads(raw)
        if manifest_problems(active) or active.get("release_id") != active_id or active.get("mode") != "modern":
            return PUBLISH, [f"manifesto da release ativa {active_id} inválido ou de outro modo"]
        source, sha, repo = active.get("source_sha"), env.get("GITHUB_SHA", ""), env.get("GITHUB_REPOSITORY", "")
        if not SHA_RE.fullmatch(source or "") or not SHA_RE.fullmatch(sha):
            return PUBLISH, ["SHA de origem da release ativa ou do commit inválido"]
        status, compare = github_get(f"/repos/{repo}/compare/{source}...{sha}")
        if status != 200 or not isinstance(compare, dict) or compare.get("status") not in ("ahead", "identical"):
            return PUBLISH, [f"a origem da release ativa ({source[:12]}) não é ancestral comprovada deste commit"]
        different = [key for key in EQUIVALENCE_KEYS if core(active)[key] != core(built)[key]]
        if different:
            return PUBLISH, [f"conteúdo publicável difere da release ativa {active_id}: {', '.join(different)}"]
        return NO_DEPLOY, [f"conteúdo publicável idêntico ao da release ativa {active_id} (origem {source[:12]}): "
                           "nada a enviar, ativar ou invalidar"]
    except (ReleaseError, ValueError, KeyError, TypeError, AttributeError, OSError) as err:
        return PUBLISH, [f"decisão impossível ({type(err).__name__}); publica como antes"]
