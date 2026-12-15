"""Pipeline do frontend: remove proteções da release em um clone temporário e exige que o teste indicado falhe.

O clone usa --shared (objetos do checkout; nada é gravado nele) e recebe a árvore de trabalho atual. AWS só pelo
moto e navegador só local; nenhum backend, credencial ou variável do runner chega aos testes. Mutação sobrevivente
ou falha que não seja de asserção sai com código diferente de zero.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CORE = ".github/scripts/frontend_release.py"
GATE = ".github/scripts/release_gate.py"
CI_APPROVAL = ".github/scripts/ci_approval.py"
ACCESS = ".github/scripts/verify-access.py"
WORKFLOW = ".github/workflows/deploy-frontend.yml"
ACTIVATE_ACTION = ".github/actions/activate-release/action.yml"
APP = "frontend/app.js"
CHECK = ".github/scripts/check-deploy-gate.py"
CLI = ".github/scripts/release_cli.py"
PUBLISH = ".github/scripts/publish-release.py"
PUBLISH_ACTION = ".github/actions/publish-release/action.yml"
SETUP_ACTION = ".github/actions/setup-deploy-python/action.yml"
DEPLOY_REQUIREMENTS = ".github/requirements-deploy.txt"
S3, PACKAGE, GATES = "test_frontend_release_s3", "test_frontend_release_package", "test_frontend_release_gate"
HEAD = "test_frontend_release_head"
DEPENDENCIES = "test_frontend_release_dependencies"
PIPELINE, BROWSER = "tests/release-pipeline.mjs", "tests/release-cache-browser.mjs"
CI_PARALLEL, CLASSIFIER = "test_ci_parallel_contract", "test_ci_classifier"
RERUN = "test_ci_rerun_approval"
NEED, NEED_TESTS = ".github/scripts/publication_need.py", "test_publication_need"
CLASSIFY, DOCS_VALIDATE, AGGREGATE = ".github/scripts/ci_classify.py", "scripts/ci/validate_docs.py", "scripts/ci/aggregate_check.py"

# (nome, arquivo, trecho original, substituto, ocorrências, suíte, teste que precisa matar o mutante)
CASES = [
    # B.9B-FIX: aprovações externas; cada falha precisa impedir todos os PutObject.
    ("manual_sem_aprovacao", ".github/scripts/publication_approval.py",
     '    required = source == "main" and operation in ("publish", "deploy")', '    required = False', 1,
     "test_frontend_publication_approval", "test_gate_refuses_manual_publish_and_deploy_without_approval_before_api"),
    ("id_aprovado_ignorado", ".github/scripts/publication_approval.py",
     '        if manifest.get("release_id") != env.get("APPROVED_RELEASE_ID"):', '        if False:', 1,
     "test_frontend_publication_approval", "test_different_approved_id_hash_or_built_id_zero_put"),
    ("hash_aprovado_ignorado", ".github/scripts/publication_approval.py",
     '        if sha256_hex(manifest_bytes) != env.get("APPROVED_MANIFEST_SHA256"):', '        if False:', 1,
     "test_frontend_publication_approval", "test_manifest_changed_immediately_before_write_zero_put"),
    ("hash_recanonicalizado", ".github/scripts/publication_approval.py",
     'sha256_hex(manifest_bytes) != env.get("APPROVED_MANIFEST_SHA256")',
     'sha256_hex(__import__("frontend_release").pretty_json(manifest)) != env.get("APPROVED_MANIFEST_SHA256")', 1,
     "test_frontend_publication_approval", "test_hash_is_exact_manifest_bytes_not_reserialized_json"),
    ("source_aprovado_ignorado", ".github/scripts/publication_approval.py",
     '        if manifest.get("source_sha") != expected:', '        if False:', 1,
     "test_frontend_publication_approval", "test_source_sha_and_mode_must_match_even_with_approval_for_package"),
    ("mode_aprovado_ignorado", ".github/scripts/publication_approval.py",
     '        if manifest.get("mode") != "modern":', '        if False:', 1,
     "test_frontend_publication_approval", "test_mode_wrong_with_matching_source_sha_zero_put"),
    ("aprovacao_antes_put_removida", CORE,
     '    approve(manifest, assets, pointer, manifest_bytes)  # mesmos bytes em memória que serão enviados\n', '', 1,
     "test_frontend_publication_approval", "test_manifest_changed_immediately_before_write_zero_put"),
    ("origem_aprovacao_ignorada", ".github/scripts/publication_approval.py",
     '            if env.get(key.upper(), "") != value:', '            if False:', 1,
     "test_frontend_publication_approval", "test_event_approval_cannot_be_replaced_by_environment"),
    ("prepare_publica_sem_aprovacao", ".github/scripts/publication_approval.py",
     '    if publication_context(env, event)[0] not in ("publish", "deploy"):', '    if False:', 1,
     "test_frontend_publication_approval", "test_prepare_without_approval_remains_valid"),
    ("workflow_aprovacao_so_depois_oidc", WORKFLOW,
     '          python3 -B .github/scripts/check-publication-approval.py --release-dir "$RELEASE_DIR"\n', '', 1,
     PIPELINE, "aprovação externa"),

    ("release_sem_if_none_match", CORE, '                         IfNoneMatch="*")', "                         )", 1,
     S3, "test_publish_sends_every_object_with_if_none_match_and_manifest_last"),
    ("conflito_aceito", CORE, "            if sha256_hex(existing) != sha256_hex(data):", "            if False:", 1,
     S3, "test_same_id_with_different_content_is_a_conflict_and_nothing_is_overwritten"),
    ("manifesto_primeiro", CORE,
     '    items = [(rel, data, MIME[posixpath.splitext(rel)[1]]) for rel, data in sorted(assets.items())]\n'
     '    items += [("pointer.html", pointer, MIME[".html"]), ("manifest.json", manifest_bytes, MIME[".json"])]',
     '    items = [("manifest.json", manifest_bytes, MIME[".json"])]\n'
     '    items += [(rel, data, MIME[posixpath.splitext(rel)[1]]) for rel, data in sorted(assets.items())]\n'
     '    items += [("pointer.html", pointer, MIME[".html"])]', 1,
     S3, "test_partial_upload_leaves_no_activatable_release_and_a_rerun_completes_it"),
    ("index_sem_if_match", CORE, "CacheControl=INDEX_CACHE, IfMatch=active[\"etag\"])", "CacheControl=INDEX_CACHE)", 1,
     S3, "test_race_on_the_index_is_detected_by_if_match_and_the_concurrent_write_survives"),
    ("invalidacao_ampla", CORE, 'INVALIDATION_PATHS = ["/", "/index.html"]', 'INVALIDATION_PATHS = ["/*"]', 1,
     S3, "test_activation_writes_only_the_pointer_with_if_match_and_invalidates_only_root_paths"),
    ("sem_conferencia_remota", CORE, "    target = verify_remote_release(s3, bucket, release_id)",
     "    target = remote_manifest(s3, bucket, release_id)", 1, S3, "test_failure_before_the_index_write_changes_nothing"),
    ("legado_aceita_qualquer_release", CORE,
     '        if target["mode"] != "baseline" or target["source_sha"] != baseline["source_sha"]:', "        if False:", 1,
     S3, "test_first_activation_from_legacy_is_only_the_pinned_baseline"),
    ("legado_sem_md5", CORE, '        if active["md5"] != legacy_index:', "        if False:", 1,
     S3, "test_activation_from_a_changed_legacy_index_is_refused"),
    ("ativacao_para_tras", CORE,
     '    elif active_manifest is not None and not git.is_ancestor(active_manifest["source_sha"], target["source_sha"]):',
     "    elif False:", 1, S3, "test_forward_activation_refuses_older_off_main_and_below_floor_releases"),
    ("ativa_esperada_ignorada", CORE, "    if expected_active and expected_active != current:", "    if False:", 1,
     S3, "test_wrong_expected_active_changes_nothing"),
    ("smoke_ignorado", CORE, '    if problems:\n        record["smoke"] = "falhou"', '    if False:\n        record["smoke"] = "falhou"', 1,
     S3, "test_failure_after_the_index_write_is_explicit_and_never_rolls_back"),
    ("rollback_abaixo_do_piso", CORE,
     '    elif not git.is_ancestor(baseline["rollback_floor_sha"], target["source_sha"]):\n        problems.append("Rollback abaixo',
     '    elif False:\n        problems.append("Rollback abaixo', 1, S3, "test_rollback_refusals"),
    ("rollback_sem_rotas", CORE, '    missing = sorted(set(target["api"]["routes"]) - set(active_manifest["api"]["routes"]))',
     "    missing = []", 1, S3, "test_rollback_needs_routes_contained_in_the_active_release"),
    ("rollback_sem_confirmacao", CORE, ' and confirm_release_id != target["release_id"]:', " and False:", 1,
     S3, "test_rollback_across_different_contracts_requires_the_explicit_confirmation"),
    ("rollback_para_frente", CORE, '          and git.is_ancestor(active_manifest["source_sha"], target["source_sha"])):', "          and False):", 1,
     S3, "test_rollback_refusals"),
    # A config entra no id duas vezes (config.json em files e config.sha256): o mutante remove as duas.
    ("id_ignora_conteudo", CORE, "    digest = sha256_hex(canonical_json(core))",
     '    digest = sha256_hex(canonical_json({k: v for k, v in core.items() if k not in ("files", "config")}))', 1,
     PACKAGE, "test_build_is_deterministic_and_release_id_binds_revision_assets_config_and_manifest"),
    ("manifesto_adulterado_aceito", CORE,
     '    if manifest.get("content_digest") != digest or manifest.get("release_id") != release_id:', "    if False:", 1,
     PACKAGE, "test_tampered_manifest_assets_or_extra_files_are_refused"),
    ("import_fora_da_release", CORE, '            if target.startswith("../") or target not in assets:', "            if False:", 1,
     PACKAGE, "test_import_graph_static_dynamic_and_reexports_must_stay_inside_the_release"),
    ("import_dinamico_expressao", CORE, "        if _DYNAMIC_EXPR_RE.search(text):", "        if False:", 1,
     PACKAGE, "test_import_graph_static_dynamic_and_reexports_must_stay_inside_the_release"),
    ("modern_sem_d1", CORE, "        if MODERN_CONFIG_FETCH not in app:", "        if False:", 1,
     PACKAGE, "test_config_is_per_release_in_modern_and_from_root_in_baseline"),
    ("baseline_sem_conferencia", CORE,
     '        if expected.get(rel, {}).get("sha256") != sha256_hex(data):', "        if False:", 1,
     PACKAGE, "test_a_baseline_with_any_divergent_file_is_refused"),
    ("config_da_raiz_sempre", CORE, '            path = f"/{RELEASES_PREFIX}{rid}/config.json"', '            path = "/config.json"', 1,
     PACKAGE, "test_published_config_follows_the_active_release"),
    ("callback_fora_da_raiz", CORE, '        if config[key] != public_origin + "/":', "        if False:", 1,
     PACKAGE, "test_config_validation_requires_the_nine_keys_https_and_root_callbacks"),
    ("gate_sem_main", GATE, '    if env.get("GITHUB_REF") != "refs/heads/main":', "    if False:", 1,
     GATES, "test_refusals_before_any_api_call"),
    ("gate_sha_ignorado", GATE, "    elif expected != sha:", "    elif False:", 1, GATES, "test_refusals_before_any_api_call"),
    ("gate_sem_kill_switch", GATE, '    if operation in PRODUCTIVE and env.get("DEPLOY_ENABLED") != "true":', "    if False:", 1,
     GATES, "test_refusals_before_any_api_call"),
    ("gate_sem_ci", GATE, "    problems += pr_approval_problems(env, github_get, evidence)\n", "", 1,
     GATES, "test_ci_must_be_green_for_this_exact_commit"),
    # B.3 (mantenedor único): revisor e bypass são opcionais; existência e restrição à main continuam obrigatórias.
    ("gate_environment_ausente_aceito", GATE, "    if status == 404:\n", "    if False:\n", 1,
     GATES, "test_environment_must_exist_and_deploy_only_from_main"),
    ("gate_sem_politica_de_branch", GATE,
     '    if policy.get("custom_branch_policies") is not True or policy.get("protected_branches") is not False:',
     "    if False:", 1, GATES, "test_environment_must_exist_and_deploy_only_from_main"),
    ("gate_outras_branches", GATE, '        if status != 200 or names != [("main", "branch")]:', '        if status != 200 or ("main", "branch") not in names:', 1,
     GATES, "test_environment_must_exist_and_deploy_only_from_main"),
    ("gate_chaves_estaticas", GATE, "    present = [k for k in STATIC_KEYS if env.get(k)]", "    present = []", 1,
     GATES, "test_fails_closed_without_variables_role_or_with_static_keys"),
    ("gate_qualquer_role", GATE, '    if not re.fullmatch(rf"arn:aws:iam::[0-9]{{12}}:role/{ROLE_NAME}", role):',
     '    if not re.match(r"arn:aws:iam::[0-9]{12}:role/", role):', 1, GATES, "test_fails_closed_without_variables_role_or_with_static_keys"),
    ("token_impresso", ACCESS, '        return decode_claims(json.loads(response.read())["value"])',
     '        value = json.loads(response.read())["value"]\n        print(value)\n        return decode_claims(value)', 1,
     GATES, "test_claims_are_compared_with_the_trust_and_the_token_never_appears"),
    ("sonda_index_sem_condicao", ACCESS, 'attempt(Key="index.html", Body=b"x", IfNoneMatch="*")', 'attempt(Key="index.html", Body=b"x")', 1,
     GATES, "test_probe_never_changes_the_index_and_flags_missing_iam_denies"),
    ("workflow_id_token_global", WORKFLOW, "permissions: {}\n", "permissions:\n  id-token: write\n", 1,
     PIPELINE, "permissões mínimas"),
    ("workflow_cancela_em_andamento", WORKFLOW, "  cancel-in-progress: false", "  cancel-in-progress: true", 1,
     PIPELINE, "permissões mínimas"),
    ("workflow_publica_por_padrao", WORKFLOW, "        default: prepare", "        default: publish", 1,
     PIPELINE, "gatilhos automático"),
    # O modelo agora é push/main com prova do PR, nunca workflow_run pós-merge.
    ("workflow_run_legado", WORKFLOW, "on:\n  push:\n    branches: [main]", "on:\n  workflow_run:\n    workflows: [CI]\n    types: [completed]\n    branches: [main]", 1,
     PIPELINE, "gatilhos automático"),
    ("workflow_guarda_token", WORKFLOW, "          persist-credentials: false\n          fetch-depth: 0\n      - name: Variables",
     "          persist-credentials: true\n          fetch-depth: 0\n      - name: Variables", 3, PIPELINE, "gatilhos automático"),
    ("workflow_id_token_sem_oidc", WORKFLOW,
     "      - uses: aws-actions/configure-aws-credentials@e1253824e5c10ff9df46874f81ed3ec929e19cfd # v6.3.0\n"
     "        with:\n          role-to-assume: ${{ vars.AWS_ROLE_ARN }}\n          aws-region: ${{ vars.AWS_REGION }}\n"
     "          role-session-name: frontend-${{ github.run_id }}-${{ github.run_attempt }}\n"
     "          role-duration-seconds: 1800\n          mask-aws-account-id: true\n      - id: activate",
     "      - id: activate", 1, PIPELINE, "permissões mínimas"),
    ("composite_interpola_input", ACTIVATE_ACTION, '--release-id "$RELEASE_ID"', '--release-id "${{ inputs.release-id }}"', 1,
     PIPELINE, "nenhuma expressão dentro de run"),
    # B.2: HEAD atual da main revalidado no gate (A), depois da aprovação (B) e antes da primeira escrita AWS (C).
    ("head_gate_removido", GATE, "    problems += main_head_problems(env, github_get)\n", "", 1,
     HEAD, "test_head_different_from_the_run_commit_is_denied"),
    ("head_compara_so_expected", GATE, "    if head != sha:", "    if expected != sha:", 1,
     HEAD, "test_head_different_from_the_run_commit_is_denied"),
    ("head_http_erro_aceito", GATE, '    if status != 200:\n        reason = f"HTTP {status}"', '    if status >= 500:\n        reason = f"HTTP {status}"', 1,
     HEAD, "test_api_error_statuses_are_denied"),
    ("head_falha_api_ignorada", GATE, '    if status != 200:\n        reason = f"HTTP {status}"',
     '    if status not in (0, 200):\n        reason = f"HTTP {status}"', 1, HEAD, "test_timeouts_and_network_errors_are_denied"),
    ("head_resposta_vazia_aceita", GATE,
     '        return ["A resposta da API do GitHub não é a referência refs/heads/main; execução recusada."]', "        return []", 1,
     HEAD, "test_responses_that_are_not_refs_heads_main_are_denied"),
    ("head_sha_malformado_aceito", GATE, "    if not isinstance(head, str) or not SHA_RE.fullmatch(head):", "    if not isinstance(head, str):", 1,
     HEAD, "test_missing_or_malformed_sha_is_denied"),
    ("adaptador_erro_http_como_200", CLI, "        return err.code, None", "        return 200, None", 1,
     HEAD, "test_http_errors_including_rate_limit_are_denied"),
    ("segunda_verificacao_removida", CHECK, " + main_head_problems(env, get)", "", 1,
     HEAD, "test_main_advances_between_gate_and_approval_the_released_job_is_denied"),
    ("diferenca_apos_aprovacao_ignorada", CHECK, "    if problems:\n        summary([f\"### Gate ({args.stage}) recusou",
     "    if problems and args.stage == \"repository\":\n        summary([f\"### Gate ({args.stage}) recusou", 1,
     HEAD, "test_main_advances_between_gate_and_approval_the_released_job_is_denied"),
    ("verificacao_so_no_build", WORKFLOW,
     "        run: python3 -B .github/scripts/check-deploy-gate.py --stage environment\n      - uses: actions/download-artifact",
     "        run: echo \"revalidação removida\"\n      - uses: actions/download-artifact", 1,
     HEAD, "test_main_advances_between_build_and_publish_is_denied_before_oidc"),
    ("guarda_publicacao_removida", CORE, "    if before_write:\n        before_write()  # verificação C: HEAD da main antes do primeiro objeto\n",
     "", 1, S3, "test_publish_revalidates_main_before_the_first_object"),
    ("guarda_ativacao_removida", CORE,
     "    if before_write:\n        before_write()  # verificação C: HEAD da main depois das conferências e antes do index.html ou da invalidação\n",
     "", 1, S3, "test_activation_revalidates_main_after_the_checks_and_before_the_index"),
    ("cli_ativacao_sem_guarda", CLI, ", before_write=main_head_guard())", ")", 1,
     HEAD, "test_activation_and_rollback_cli_revalidate_before_writing"),
    ("cli_publicacao_sem_guarda", PUBLISH, ", before_write=main_head_guard(), approve=approve)", ", approve=approve)", 1,
     HEAD, "test_publish_cli_revalidates_before_the_first_object"),
    ("sonda_sem_revalidacao", ACCESS,
     "        try:\n            main_head_guard()()  # verificação C: HEAD da main antes da primeira escrita da sonda\n"
     "        except ReleaseError as err:\n            fail(str(err))\n", "", 1, HEAD, "test_s3_probe_revalidates_before_writing"),
    ("composite_publica_sem_sha", PUBLISH_ACTION, "        EXPECTED_MAIN_SHA: ${{ inputs.expected-main-sha }}\n", "", 1,
     PIPELINE, "HEAD da main revalidado"),
    # Transição PR-only: mantém recusas de origem/evento/SHA, agora no push integrado.
    ("push_qualquer_branch", WORKFLOW, "    branches: [main]\n  workflow_dispatch:", "  workflow_dispatch:", 1,
     PIPELINE, "gatilhos automático"),
    ("auto_branch_aceita", GATE, '    if event.get("ref") != "refs/heads/main" or event.get("deleted") is not False:',
     '    if event.get("deleted") is not False:', 1, GATES, "test_automatic_refusals_before_any_api_call"),
    ("auto_exclusao_aceita", GATE, '    if event.get("ref") != "refs/heads/main" or event.get("deleted") is not False:',
     '    if event.get("ref") != "refs/heads/main":', 1, GATES, "test_automatic_refusals_before_any_api_call"),
    ("auto_outro_repositorio_aceito", GATE, '    if repository.get("full_name") != env.get("GITHUB_REPOSITORY"):',
     '    if False:', 1, GATES, "test_automatic_refusals_before_any_api_call"),
    ("auto_commit_do_push_ignorado", GATE, '    return ("deploy", "main", expected if isinstance(expected, str) else ""), problems',
     '    return ("deploy", "main", env.get("GITHUB_SHA", "")), problems', 1,
     GATES, "test_automatic_refusals_before_any_api_call"),
    ("ci_tree_divergente_aceita", CI_APPROVAL, '        if final_tree != tested_tree:', '        if False:', 1,
     "test_ci_pr_approval", "test_tree_and_base_change_are_independently_refused"),
    ("ci_base_nova_conteudo_diferente_aceito", CI_APPROVAL, '        if final_tree != tested_tree:', '        if final_tree != tested_tree and not base_changed:', 1,
     "test_ci_pr_approval", "test_base_changed_identical_tree_passes_and_changed_content_refuses"),
    # Com o contrato do workflow do checkout, quatro jobs contra workflow classificado já recusam; o contrato classificado
    # (parte ausente com o workflow classificado) é o que só esta checagem protege.
    ("ci_sem_quatro_checks", CI_APPROVAL, '        _, receipt = _classified_problem(jobs)\n', '        pass\n', 1,
     CI_PARALLEL, "test_missing_part_in_full_ci_is_refused"),
    ("ci_checkout_divergente_aceito", CI_APPROVAL, '    if not legacy and len(tested) != 1:', '    if False:', 1,
     "test_ci_pr_approval", "test_four_jobs_must_be_successful_same_attempt_and_same_checkout"),
    ("ci_checkout_outro_pr_aceito", CI_APPROVAL, '        if not match or int(match[2]) != pr_number:', '        if not match:', 1,
     "test_ci_pr_approval", "test_green_ci_for_another_pr_with_same_head_and_tree_is_refused"),
    ("ci_sem_merge_pr", CI_APPROVAL, '            if (pr.get("merged") is True and pr.get("merge_commit_sha") == sha',
     '            if (pr.get("merge_commit_sha") == sha', 1,
     "test_ci_pr_approval", "test_wrong_or_unmerged_pr_and_wrong_repository_are_refused"),
    ("auto_inputs_escolhem_operacao", GATE, '    if name == "workflow_dispatch":',
     '    if name == "workflow_dispatch" or env.get("OPERATION"):', 1, GATES, "test_inputs_never_choose_the_automatic_operation"),
    ("deploy_sem_config", GATE, "    if operation in BUILDS and source == \"main\":", "    if operation in (\"prepare\", \"publish\") and source == \"main\":", 1,
     GATES, "test_complete_variables_without_static_keys_pass"),
    ("gate_sem_outputs", CHECK, '        set_outputs(**{"operation": operation, "source": source, "expected-main-sha": expected,\n'
     '                       "certification": evidence.get("certification", ""), **approval})', "        pass", 1,
     GATES, "test_cli_reads_the_event_file_and_publishes_the_decision_only_when_approved"),
    ("outputs_mesmo_recusado", CHECK, "    if problems:\n        summary([f\"### Gate ({args.stage}) recusou",
     "    set_outputs(operation=operation)\n    if problems:\n        summary([f\"### Gate ({args.stage}) recusou", 1,
     GATES, "test_cli_reads_the_event_file_and_publishes_the_decision_only_when_approved"),
    ("publish_ativa_sem_deploy", WORKFLOW, "      - id: deploy-activate\n        if: needs.gate.outputs.operation == 'deploy'\n",
     "      - id: deploy-activate\n", 1, HEAD, "test_publish_never_activates_and_deploy_activates_only_after_publishing"),
    # P-SC1: dependências verificadas antes das credenciais, também nas composites chamadas depois do OIDC.
    ("dependencias_ausentes_na_ativacao", WORKFLOW,
     "      - uses: ./.github/actions/setup-deploy-python\n      - uses: aws-actions/configure-aws-credentials",
     "      - uses: aws-actions/configure-aws-credentials", 1, PIPELINE, "P-SC1"),
    ("erro_de_dependencias_ignorado", WORKFLOW, "      - uses: ./.github/actions/setup-deploy-python\n",
     "      - uses: ./.github/actions/setup-deploy-python\n        continue-on-error: true\n", 3, PIPELINE, "P-SC1"),
    ("dependencias_sem_require_hashes", SETUP_ACTION, "--require-hashes ", "", 1, PIPELINE, "P-SC1"),
    ("dependencias_aceitam_sdist", SETUP_ACTION, "--only-binary=:all: ", "", 1, PIPELINE, "P-SC1"),
    ("dependencias_herdam_pacotes_do_runner", SETUP_ACTION, 'python3 -m venv "$deploy_venv"',
     'python3 -m venv --system-site-packages "$deploy_venv"', 1, PIPELINE, "P-SC1"),
    ("composite_reinstala_depois_do_oidc", PUBLISH_ACTION, "  steps:\n    - id: publish",
     "  steps:\n    - uses: ./.github/actions/setup-deploy-python\n    - id: publish", 1, PIPELINE, "P-SC1"),
    ("dependencia_transitiva_sem_hash", DEPLOY_REQUIREMENTS,
     "urllib3==2.8.0 --hash=sha256:0cf3cae568d36aa9576b28dfb35f11328f1cb974ca7647d9475ebb86c75ac6e3",
     "urllib3==2.8.0", 1, PIPELINE, "P-SC1"),
    ("instalacao_aceita_credencial_existente", SETUP_ACTION,
     'if [ -n "${AWS_ACCESS_KEY_ID:-}${AWS_SECRET_ACCESS_KEY:-}${AWS_SESSION_TOKEN:-}" ]; then',
     "if false; then", 1, DEPENDENCIES, "test_existing_aws_credentials_refuse_installation_without_exposing_the_value"),
    ("d1_revertida", APP, 'fetch(new URL("./config.json", import.meta.url), { cache: "no-store" })',
     'fetch("./config.json", { cache: "no-store" })', 1, BROWSER, ""),
    # Paralelização do Frontend: gate de deploy (conjunto exato de jobs), agregador e partição dos shards.
    # Classificação, agregadores e gate de deploy (contrato exato de jobs e reclassificação DOCS_ONLY pela árvore).
    ("ci_jobs_legados_recusados", CI_APPROVAL, "if len(names) == len(LEGACY_JOBS) and set(names) == LEGACY_JOBS:", "if False:", 1,
     CI_PARALLEL, "test_legacy_four_job_run_is_still_accepted_with_the_same_guarantees"),
    ("ci_job_desconhecido_aceito", CI_APPROVAL, "    if unknown or not ALWAYS_JOBS <= set(by_name) or DOCS_JOB not in by_name:",
     "    if not ALWAYS_JOBS <= set(by_name) or DOCS_JOB not in by_name:", 1, CI_PARALLEL, "test_unknown_job_is_refused_in_both_modes"),
    ("ci_job_repetido_aceito", CI_APPROVAL, "        if name in by_name and name not in PLACEHOLDERS.values():", "        if False:", 1,
     CI_PARALLEL, "test_duplicated_shard_replacing_another_or_repeated_job_is_refused"),
    ("ci_recibo_nao_conferido", CI_APPROVAL, "        if receipt is not None and (receipt[2] != tested_sha", "        if False and (receipt[2] != tested_sha", 1,
     CI_PARALLEL, "test_receipt_for_another_candidate_base_or_tree_is_refused"),
    ("ci_recibo_falho_aceito", CI_APPROVAL, '    if len(steps) != 1 or not receipts[0] or steps[0].get("conclusion") != "success":', '    if len(steps) != 1 or not receipts[0]:', 1,
     CI_PARALLEL, "test_missing_invalid_or_repeated_classification_receipt_prevents_certification"),
    ("ci_docs_executa_suite_aceita", CI_APPROVAL, '            if any(c != "skipped" for n in seen for c in ran[n]):', "            if False:", 1,
     CI_PARALLEL, "test_docs_only_with_an_executed_suite_or_without_validation_is_refused"),
    ("ci_full_sem_partes_aceito", CI_APPROVAL,
     '            if len(expanded) != len(names) or placeholder in by_name or any(ran[n] != ["success"] for n in names):',
     '            if any(ran[n] != ["success"] for n in expanded):', 1, CI_PARALLEL, "test_missing_part_in_full_ci_is_refused"),
    ("ci_docs_validacao_ignorada", CI_APPROVAL, "    if ran[DOCS_JOB] != [docs_state]:", "    if False:", 1,
     CI_PARALLEL, "test_docs_only_with_an_executed_suite_or_without_validation_is_refused"),
    ("ci_docs_sem_reclassificacao", CI_APPROVAL, '            _docs_only_or_raise(get, repo, tested_parents[0], tested_tree, "testada")\n', "", 1,
     CI_PARALLEL, "test_docs_only_receipt_is_refused_when_the_tested_diff_was_not_documental"),
    ("ci_docs_sem_reclassificar_integracao", CI_APPROVAL, '            _docs_only_or_raise(get, repo, final_parents[0], final_tree, "integrada")\n', "", 1,
     CI_PARALLEL, "test_docs_only_is_validated_again_in_the_integration_context"),
    ("ci_jobs_mesmo_checkout_removido", CI_APPROVAL, "if not legacy and len(tested) != 1:", "if False:", 1,
     CI_PARALLEL, "test_result_of_another_sha_or_pr_in_any_executed_job_is_refused"),
    ("ci_jobs_checkout_unico_removido", CI_APPROVAL, 'if len(steps) != 1 or steps[0].get("conclusion") != "success":\n            raise ApprovalError(f"Checkout',
     'if not steps:\n            raise ApprovalError(f"Checkout', 1, CI_PARALLEL, "test_executed_job_without_one_successful_verified_checkout_is_refused"),
    ("classificador_aceita_fora_da_allowlist", CLASSIFY, "        if not allowed_path(path):", "        if False:", 1,
     CLASSIFIER, "test_4_markdown_plus_javascript_is_full"),
    ("classificador_ignora_tipo", CLASSIFY, "            if entry is not None and tuple(entry[:2]) != REGULAR_FILE:", "            if False:", 1,
     CLASSIFIER, "test_type_and_permission_changes_are_full"),
    ("classificador_aceita_truncado", CLASSIFY, "    if truncated:\n        return Classification(FULL_CI", "    if False:\n        return Classification(FULL_CI", 1,
     CLASSIFIER, "test_no_difference_or_truncated_listing_is_full"),
    ("classificador_aceita_qualquer_md", CLASSIFY, '    return parts[0] == "docs" and len(parts) >= 2 and path.endswith(".md")',
     '    return path.endswith(".md")', 1, CLASSIFIER, "test_allowed_and_refused_paths"),
    ("classificador_aceita_api_truncada", CLASSIFY, ' or tree.get("truncated") is not False:', ":", 1, CLASSIFIER, "test_api_tree_parsing_is_fail_closed"),
    ("classificador_aceita_vazio", CLASSIFY, "    if not changed:\n", "    if False:\n", 1, CLASSIFIER, "test_no_difference_or_truncated_listing_is_full"),
    ("classificador_aceita_erro", CLASSIFY, '        return Classification(FULL_CI, (f"classificação impossível: {err}",), ()), "", ""',
     '        return Classification(DOCS_ONLY, (), ()), "", ""', 1, CLASSIFIER, "test_incomplete_history_and_bad_input_are_full"),
    ("docs_aceita_shebang", DOCS_VALIDATE, '    if raw.startswith(b"#!"):', "    if False:", 1, CLASSIFIER, "test_disguised_executables_and_binary_are_refused"),
    ("docs_aceita_bloco_aberto", DOCS_VALIDATE, "    if opener is not None:\n        errors.append", "    if False:\n        errors.append", 1,
     CLASSIFIER, "test_unclosed_code_fence_is_refused_and_closed_ones_pass"),
    ("docs_aceita_link_quebrado", DOCS_VALIDATE, "        if resolved is None or not exists(tree, resolved):", "        if resolved is None:", 1,
     CLASSIFIER, "test_only_new_broken_links_refuse"),
    # F4 (#217): o modo inválido passou a ser recusado também por required_jobs (defesa em profundidade); o mutante antigo ficou
    # equivalente e a mesma garantia é mutada no ponto único da tabela (ver o caso seguinte).
    ("tabela_aceita_modo_invalido", ".github/scripts/ci_frontend_contract.py",
     "    if mode not in MODE_JOBS or selected:\n        raise ValueError(f\"modo ou seleção incoerente: {mode!r} {selected!r}\")\n    return MODE_JOBS[mode]",
     "    return MODE_JOBS.get(mode, frozenset())", 1, "test_ci_selective", "test_incoherent_combinations_raise"),
    ("agregador_aceita_outro_sha", AGGREGATE, '    if sha and outputs and outputs.get("sha") != sha:', "    if False:", 1,
     CI_PARALLEL, "test_missing_extra_or_invalid_classification_fails"),
    ("agregador_aceita_resultado_fora_do_modo", AGGREGATE, "        if _result(needs, key) != heavy_expected:", "        if _result(needs, key) == 'failure':", 1,
     CI_PARALLEL, "test_wrong_result_for_the_mode_fails"),
    ("agregador_ignora_job_ausente", AGGREGATE, "    errors = [f\"Job obrigatório ausente: {key}.\" for key in sorted(expected - set(needs))]",
     "    errors = []", 1, CI_PARALLEL, "test_missing_extra_or_invalid_classification_fails"),
    ("agregador_ignora_docs", AGGREGATE, '    if _result(needs, "docs") != docs_expected:', "    if False:", 1, CI_PARALLEL, "test_wrong_result_for_the_mode_fails"),
    ("shards_arquivo_omitido_aceito", "scripts/ci/browser_shards.py", "    if missing:\n", "    if False:\n", 1,
     CI_PARALLEL, "test_test_omitted_from_the_distribution_is_refused"),
    ("shards_arquivo_repetido_aceito", "scripts/ci/browser_shards.py", "    if duplicated:\n", "    if False:\n", 1,
     CI_PARALLEL, "test_duplicate_shard_membership_unknown_file_and_wrong_counts_are_refused"),
    # Selective CD: NO_DEPLOY só com conteúdo idêntico ao da release ativa, comprovado no domínio público.
    ("cd_sem_comparar_conteudo", NEED, "        if different:\n", "        if False:\n", 1, NEED_TESTS,
     "test_12_docs_commit_after_a_refused_functional_deploy_never_publishes_the_uncertified_change"),
    ("cd_ignora_config", NEED, '"builder_sha256", "files", "config", "document_relative"', '"builder_sha256", "files", "document_relative"', 1,
     NEED_TESTS, "test_every_publishable_input_difference_publishes_only_with_full_ci"),
    ("cd_manual_sem_publicar", NEED, '    if env.get("GITHUB_EVENT_NAME") != "push" or env.get("OPERATION") != "deploy":',
     '    if env.get("GITHUB_EVENT_NAME") not in ("push", "workflow_dispatch"):', 1, NEED_TESTS, "test_manual_operations_always_publish"),
    ("cd_sem_ancestralidade", NEED, ' or compare.get("status") not in ("ahead", "identical"):', ":", 1, NEED_TESTS,
     "test_unreadable_or_untrusted_active_release_publishes"),
    ("cd_manifesto_ativo_sem_validacao", NEED, "        if manifest_problems(active) or active.get", "        if active.get", 1, NEED_TESTS,
     "test_unreadable_or_untrusted_active_release_publishes"),
    ("cd_erro_vira_no_deploy", NEED, '        return _unproven(certification, f"decisão impossível', '        return NO_DEPLOY, (f"decisão impossível', 1, NEED_TESTS,
     "test_unreadable_or_untrusted_active_release_publishes"),
    ("cd_ignora_html_raiz", NEED, '            different.append("index.html")\n', "            pass\n", 1, NEED_TESTS, "test_root_html_change_is_publishable_content"),
    ("cd_raiz_nao_conferida", NEED, "            if status != 200 or served_root != active_pointer:", "            if status != 200:", 1, NEED_TESTS,
     "test_served_root_must_be_the_attested_pointer"),
    ("cd_ponteiro_ativo_sem_atestado", NEED, ' or sha256_hex(active_pointer) != active["pointer"].get("sha256"):', ":", 1, NEED_TESTS,
     "test_served_root_must_be_the_attested_pointer"),
    ("cd_ponteiro_construido_sem_atestado", NEED, '        if sha256_hex(built_pointer) != built["pointer"].get("sha256"):', "        if False:", 1, NEED_TESTS,
     "test_served_root_must_be_the_attested_pointer"),
    ("cd_docs_only_publica_codigo", NEED, "    if certification == DOCS_ONLY:\n        return REFUSED", "    if False:\n        return REFUSED", 1, NEED_TESTS,
     "test_12_docs_commit_after_a_refused_functional_deploy_never_publishes_the_uncertified_change"),
    ("cd_sem_modo_de_certificacao", NEED, "    if certification not in (FULL_CI, DOCS_ONLY):", "    if False:", 1, NEED_TESTS,
     "test_missing_or_invalid_certification_refuses_the_automatic_deploy"),
    ("cd_sem_conferir_bytes", NEED, "        if served:\n", "        if False:\n", 1, NEED_TESTS,
     "test_damaged_served_bytes_republish_the_same_certified_content"),
    ("cd_recusa_libera_publish", ".github/scripts/check-publication-need.py", "    if decision == REFUSED:\n", "    if False:\n", 1, NEED_TESTS,
     "test_cli_writes_the_output_and_summary"),
    ("ci_gate_esconde_docs_only", CI_APPROVAL, "ci_classify.DOCS_ONLY if receipt is not None and receipt[1] == ci_classify.DOCS_ONLY", "ci_classify.FULL_CI if receipt is not None and receipt[1] == ci_classify.DOCS_ONLY", 1,
     CI_PARALLEL, "test_gate_reports_the_certification_mode_for_selective_cd"),
    ("ci_classificador_sem_base_valida", ".github/workflows/ci.yml", " \\\n              && grep -qxE 'base=[0-9a-f]{40}' <<< \"$result\" && grep -qxE 'tree=[0-9a-f]{40}' <<< \"$result\"", "", 1,
     PIPELINE, "governança"),
    ("cd_publish_pula_sem_prova", WORKFLOW, "&& needs.build.outputs.publish != 'false'", "&& needs.build.outputs.publish == 'true'", 1, PIPELINE,
     "cada operação roda"),
    # Corretivo da #75 (7b38ff0): jobs da tentativa certificada e contrato do workflow do checkout testado.
    ("ci_contrato_do_workflow_ignorado", CI_APPROVAL, "    if not legacy and _contract(_workflow(get, repo, tested_sha)) != shape:", "    if False:", 1,
     CI_PARALLEL, "test_serial_results_cannot_certify_a_classified_checkout_nor_the_reverse"),
    # F5 (#218): rerun parcial aceito só com procedência. A âncora antiga (`if not _in_attempt(...)`) saiu de `_jobs`.
    ("ci_rerun_parcial_aceito", CI_APPROVAL, "        if origin is None:\n", "        origin = origin or 1\n        if origin is None:\n", 1,
     CI_PARALLEL, "test_reused_job_without_a_matching_earlier_execution_is_refused"),
    ("ci_horario_do_job_ignorado", CI_APPROVAL, "    return started <= begin <= end\n", "    return True\n", 1,
     CI_PARALLEL, "test_reused_job_without_a_matching_earlier_execution_is_refused"),
    ("ci_horario_do_ignorado_ignorado", CI_APPROVAL, "        return started <= begin and started <= end and begin - end", "        return True or begin - end", 1,
     CI_PARALLEL, "test_reused_job_without_a_matching_earlier_execution_is_refused"),
    ("ci_folga_do_ignorado_ilimitada", CI_APPROVAL, " and begin - end <= SKIPPED_CLOCK_SKEW\n", "\n", 1,
     CI_PARALLEL, "test_skipped_job_with_end_before_start_is_accepted_like_github_reports_it"),
    ("ci_rerun_sucesso_antigo_esconde_falha", CI_APPROVAL, "        if latest > end:\n", "        if False:\n", 1,
     RERUN, "test_old_success_cannot_hide_a_later_failure_of_the_same_job"),
    ("ci_rerun_agregador_com_parte_reexecutada", CI_APPROVAL, "        if check in reused_names and parts & ran:", "        if False:", 1,
     RERUN, "test_reused_aggregator_with_a_part_rerun_in_the_final_attempt_is_refused"),
    ("ci_rerun_recibo_diferente", CI_APPROVAL, "        if _receipt_names(history[origin][1]) != final:", "        if False:", 1,
     RERUN, "test_classification_receipt_must_be_identical_between_attempts"),
    ("ci_rerun_fim_depois_da_tentativa", CI_APPROVAL, "        if begin >= final_start or end > final_start + REUSE_CLOCK_TOLERANCE:", "        if False:", 1,
     RERUN, "test_reused_job_outside_the_run_window_is_refused"),
    ("ci_rerun_inicio_antes_do_run", CI_APPROVAL, "        if begin < first_start - REUSE_CLOCK_TOLERANCE or begin - end > SKIPPED_CLOCK_SKEW:", "        if False:", 1,
     RERUN, "test_reused_job_outside_the_run_window_is_refused"),
    ("ci_rerun_na_tentativa_1", CI_APPROVAL, "    if attempt <= 1:\n        raise", "    if False:\n        raise", 1,
     RERUN, "test_reuse_in_the_first_attempt_is_refused"),
    ("ci_rerun_run_mais_recente", CI_APPROVAL, 'max(matching, key=lambda r: r["id"] if isinstance(r.get("id"), int) else 0)', "matching[0]", 1,
     RERUN, "test_most_recent_run_of_the_head_decides"),
    ("ci_rerun_cabecalho_de_outro_run", CI_APPROVAL, 'if header.get("id") != run_id or header.get("run_attempt") != number:', 'if header.get("run_attempt") != number:', 1,
     RERUN, "test_earlier_attempt_header_must_be_of_the_same_run"),
    ("ci_rerun_cabecalho_de_outra_tentativa", CI_APPROVAL, 'if header.get("id") != run_id or header.get("run_attempt") != number:', 'if header.get("id") != run_id:', 1,
     RERUN, "test_earlier_attempt_header_must_carry_its_own_attempt_number"),
    ("ci_rerun_ignorado_fora_da_janela", CI_APPROVAL, '        if _timestamp(job.get("completed_at")) < first_start - REUSE_CLOCK_TOLERANCE:', "        if False:", 1,
     RERUN, "test_reevaluated_skipped_job_must_end_inside_the_run_window"),
    ("ci_rerun_origem_sem_mesmo_inicio", CI_APPROVAL, 'if (origin is None and row.get("started_at") == job.get("started_at")\n', "if (origin is None\n", 1,
     RERUN, "test_origin_row_must_have_the_same_start"),
    ("ci_rerun_origem_sem_mesmo_fim", CI_APPROVAL, '                        and row.get("completed_at") == job.get("completed_at")\n', "", 1,
     RERUN, "test_origin_row_must_have_the_same_end"),
    ("ci_rerun_origem_sem_mesma_conclusao", CI_APPROVAL, '                        and row.get("conclusion") == job.get("conclusion")\n', "", 1,
     RERUN, "test_origin_row_must_have_the_same_conclusion"),
    ("ci_rerun_origem_de_outro_run", CI_APPROVAL, 'if row.get("name") != name or row.get("run_id") != run_id:', 'if row.get("name") != name:', 1,
     RERUN, "test_origin_row_must_belong_to_the_same_run"),
    ("ci_rerun_origem_nao_executou", CI_APPROVAL, ' and _timestamp(row.get("started_at")) >= attempt_start - REUSE_CLOCK_TOLERANCE):', "):", 1,
     RERUN, "test_origin_row_must_have_actually_executed_in_its_attempt"),
    ("ci_tentativa_do_job_ignorada", CI_APPROVAL, '        if (job.get("run_id"), job.get("run_attempt")) != (run_id, attempt):', "        if False:", 1,
     RERUN, "test_evidence_from_another_run_or_fabricated_timing_is_refused"),
    ("shards_arquivo_inteiro_ignorado_aceito", "scripts/ci/browser_shards.py", '    if result["passed"] < 1:', "    if False:", 1,
     "test_ci_browser_execution", ""),
    ("ci_agregador_sem_always", ".github/workflows/ci.yml", "    if: ${{ always() }}\n", "", 4, PIPELINE, "governança"),
    ("ci_classificador_do_pr", ".github/workflows/ci.yml", "git show HEAD^1:.github/scripts/ci_classify.py", "cat .github/scripts/ci_classify.py", 1,
     PIPELINE, "governança"),
    # F4 (#217): a condição das suítes passa a ser FULL_CI ou TARGETED_CI com a chave na seleção; a âncora acompanha.
    ("ci_suite_pesada_sem_condicao", ".github/workflows/ci.yml",
     "    if: ${{ needs.classify.outputs.mode == 'FULL_CI' || (needs.classify.outputs.mode == 'TARGETED_CI' && contains(",
     "    if: ${{ always() || (needs.classify.outputs.mode == 'TARGETED_CI' && contains(", 6, PIPELINE, "governança"),
    ("ci_seletivo_job_fora_da_selecao", ".github/workflows/ci.yml",
     "contains(format(',{0},', needs.classify.outputs.jobs), ',frontend-browser,')", "true", 1,
     "test_ci_selective", "test_every_heavy_job_has_the_selective_condition_and_aggregators_stay_always"),
    ("ci_seletivo_tabela_aceita_selecao_vazia", ".github/scripts/ci_frontend_contract.py",
     "if not selected or len(set(selected))", "if len(set(selected))", 1, "test_ci_selective", "test_incoherent_combinations_raise"),
    ("ci_seletivo_agregador_aceita_job_fora_da_selecao", AGGREGATE,
     'heavy_expected = "success" if key in required else "skipped"',
     'heavy_expected = _result(needs, key) if key not in required else "success"', 1,
     "test_ci_selective", "test_selected_job_not_success_or_unselected_job_executed_is_refused"),
    ("ci_seletivo_gate_sem_recalculo_pela_arvore", CI_APPROVAL, "missing = required_jobs(impact.mode, impact.jobs) - ran",
     "missing = set()", 1, "test_ci_selective", "test_partial_receipt_missing_a_job_the_tree_requires_is_refused"),
    ("ci_seletivo_browser_shards_so_em_full_ci", AGGREGATE,
     'if not errors and aggregator == "node" and "frontend-browser" in required_jobs(mode, selected_jobs(needs)):',
     'if not errors and aggregator == "node" and mode == "FULL_CI":', 1,
     "test_ci_selective", "test_distribution_error_refuses_targeted_with_browser_job"),
    ("ci_seletivo_gate_sem_recalculo_na_base_testada", CI_APPROVAL,
     '_targeted_covered_or_raise(get, repo, tested_parents[0], tested_tree, ran, "testada")', "pass", 1,
     "test_ci_selective", "test_tested_context_is_recomputed_even_when_the_integrated_base_would_cover"),
    ("ci_docs_sempre", ".github/workflows/ci.yml", "    if: needs.classify.outputs.mode == 'DOCS_ONLY'\n", "", 1, PIPELINE, "governança"),
    ("ci_agregador_sem_mutacoes_da_release", ".github/workflows/ci.yml",
     "needs: [classify, docs, frontend-unit, frontend-browser, frontend-release-mutations]", "needs: [classify, docs, frontend-unit, frontend-browser]", 1,
     PIPELINE, "governança"),
    ("ci_matriz_com_shard_a_menos", ".github/workflows/ci.yml", "        shard: [1, 2, 3]\n", "        shard: [1, 2]\n", 2, PIPELINE, "governança"),
    ("ci_etapa_obrigatoria_dispensada", ".github/workflows/ci.yml",
     "        run: python3 scripts/ci/browser_shards.py run ${{ matrix.shard }}\n",
     "        run: python3 scripts/ci/browser_shards.py run ${{ matrix.shard }}\n        continue-on-error: true\n", 1, PIPELINE, "governança"),
    ("shards_mutantes_sem_particao", "tests/contracts/release_mutations.py", "        owner[position] = target\n", "        owner[position] = 0\n", 1,
     CI_PARALLEL, "test_every_mutant_runs_in_exactly_one_shard_for_every_shard_count"),
]


def child_env():
    env = {k: v for k, v in os.environ.items() if not k.startswith(("GITHUB_", "AWS_", "RUNNER_", "ACTIONS_"))}
    env.update(AWS_EC2_METADATA_DISABLED="true", AWS_CONFIG_FILE=os.devnull, AWS_SHARED_CREDENTIALS_FILE=os.devnull)
    return env


def make_clone(work: Path) -> Path:
    clone = work / "clone"
    head = subprocess.run(["git", "-C", str(ROOT), "rev-parse", "HEAD"], capture_output=True, text=True, check=True).stdout.strip()
    subprocess.run(["git", "clone", "--quiet", "--shared", "--no-checkout", str(ROOT), str(clone)], check=True)
    subprocess.run(["git", "-C", str(clone), "checkout", "--quiet", "--detach", head], check=True)
    listed = subprocess.run(["git", "-C", str(ROOT), "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
                            capture_output=True, check=True).stdout.decode().split("\0")
    for rel in filter(None, listed):
        if (ROOT / rel).is_file():
            (clone / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / rel, clone / rel)
    git = ["git", "-C", str(clone), "-c", "user.name=Teste", "-c", "user.email=teste@example.test"]
    subprocess.run(git + ["add", "-A"], check=True)
    subprocess.run(git + ["commit", "--quiet", "--allow-empty", "-m", "árvore de trabalho"], check=True, env=child_env())
    (clone / "node_modules").symlink_to(ROOT / "node_modules", target_is_directory=True)
    return clone


def command(suite: str, target: str):
    if suite.startswith("test_"):
        return [sys.executable, "-B", "-m", "unittest", *(["-k", target] if target else []), suite], "tests/integration"
    pattern = [f"--test-name-pattern={target}"] if target else []
    return ["node", "--test", "--test-reporter=tap", *pattern, suite], "."


def run_suite(clone: Path, suite: str, target: str):
    args, cwd = command(suite, target)
    result = subprocess.run(args, cwd=clone / cwd, capture_output=True, text=True, timeout=600, env=child_env())
    output = result.stdout + result.stderr
    if suite.startswith("test_"):
        asserted = "FAIL:" in output and "AssertionError" in output
        broken = any(marker in output for marker in ("ERROR: ", "SyntaxError", "ImportError", "NameError"))
        ran = "Ran 0 tests" not in output
    else:
        asserted = "not ok" in output and ("AssertionError" in output or "ERR_ASSERTION" in output)
        broken = "SyntaxError" in output and "releaseMarker" not in output
        ran = "# tests 0" not in output
    return result.returncode, asserted and not broken and ran, ran, output


def select(cases, index=1, count=1):
    """Partição determinística em `count` shards: cada mutante em exatamente um shard, na ordem original de CASES.

    O mutante do navegador roda a suíte inteira duas vezes (controle e mutação) e pesa mais; o restante pesa 1.
    Maior peso primeiro no shard mais leve (desempate pelo índice), sem depender do número de CPUs nem de tempo.
    """
    if not 1 <= index <= count:
        raise ValueError(f"shard {index}/{count} inválido")
    owner, loads = {}, [0] * count
    for position, case in sorted(enumerate(cases), key=lambda item: (item[1][5] != BROWSER, item[0])):
        target = min(range(count), key=lambda i: (loads[i], i))
        owner[position] = target
        loads[target] += 30 if case[5] == BROWSER else 1
    return [case for position, case in enumerate(cases) if owner[position] == index - 1]


def parse_args(argv):
    """Sem argumentos: todos os mutantes (comportamento histórico). --list só imprime os nomes, sem clone nem execução."""
    listing, index, count = False, 1, 1
    rest = list(argv)
    while rest:
        arg = rest.pop(0)
        if arg == "--list":
            listing = True
        elif arg == "--shard" and rest and rest[0].count("/") == 1:
            left, right = rest.pop(0).split("/")
            if not (left.isdigit() and right.isdigit()):
                raise SystemExit("uso: --shard I/N com inteiros")
            index, count = int(left), int(right)
        else:
            raise SystemExit("uso: release_mutations.py [--list] [--shard I/N]")
    if not 1 <= index <= count:
        raise SystemExit("uso: --shard I/N com 1 <= I <= N")
    return listing, index, count


def run(index=1, count=1):
    chosen = select(CASES, index, count)
    if not chosen:
        raise RuntimeError(f"O shard {index}/{count} não tem mutantes.")
    with tempfile.TemporaryDirectory(prefix="release-mutations-") as directory:
        clone = make_clone(Path(directory))
        originals = {file: (clone / file).read_text(encoding="utf-8") for file in {case[1] for case in chosen}}
        controls = sorted({(suite, target) for *_, suite, target in chosen})
        for suite, target in controls:
            code, _, ran, output = run_suite(clone, suite, target)
            if code or not ran:
                raise RuntimeError(f"Controle falhou ({suite} {target}):\n{output[-3000:]}")
        results = []
        for name, file, old, new, occurrences, suite, target in chosen:
            for original, content in originals.items():
                (clone / original).write_text(content, encoding="utf-8")
            source = originals[file]
            if source.count(old) != occurrences:
                raise RuntimeError(f"Mutação ambígua ou ausente: {name} ({source.count(old)} ocorrências)")
            (clone / file).write_text(source.replace(old, new), encoding="utf-8")
            code, killed, _, output = run_suite(clone, suite, target)
            results.append({"mutation": name, "killed": killed and code != 0, "suite": suite, "test": target or "(suíte inteira)"})
            print(json.dumps(results[-1], ensure_ascii=False), flush=True)
            if not results[-1]["killed"]:
                raise RuntimeError(f"Mutação sobrevivente ou falha inesperada: {name}\n{output[-3000:]}")
        for original, content in originals.items():
            (clone / original).write_text(content, encoding="utf-8")
        status = checkout_status()
        print(json.dumps({"controls": "PASS", "control_runs": len(controls), "shard": f"{index}/{count}", "killed": len(results), "survived": 0,
                          "checkout_modified": status != STATUS_BEFORE}, ensure_ascii=False))
        if status != STATUS_BEFORE:
            raise RuntimeError("O checkout foi alterado durante as mutações.")


def checkout_status() -> str:
    return subprocess.run(["git", "-C", str(ROOT), "status", "--porcelain", "--untracked-files=all"],
                          capture_output=True, text=True, check=True).stdout


STATUS_BEFORE = checkout_status()

if __name__ == "__main__":
    listing, shard_index, shard_count = parse_args(sys.argv[1:])
    if listing:
        print("\n".join(case[0] for case in select(CASES, shard_index, shard_count)))
    else:
        run(shard_index, shard_count)
