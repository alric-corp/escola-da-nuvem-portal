"""Build estático sem dependências npm. Nunca copia CSV, Terraform ou credenciais."""
import argparse
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile

from package_aws_library_assets import package_aws_icons, validate_svg

ROOT = pathlib.Path(__file__).resolve().parents[1]
EDITORIAL_DIR = "learning-editorial"
FILES = ["index.html", "styles.css", "app.js", "api.js", "learning-sync.js", "learning-sync-view.js", "study-dates.js", "ui.js", "state.js", "handlers/access.js", "handlers/import.js", "handlers/admin-feedback.js", "handlers/feedback.js", "handlers/reminders.js", "handlers/signup-confirmation.js", "auth.js", "canvas-links.js", "student-journey.js", "participation.js", "course-guide-content.js", "demo.js", "logo.png",
          "pages/landing.js", "pages/class-report.js", "pages/student.js", "pages/teacher.js", "pages/reminders.js",
          "pages/history.js", "pages/import.js", "pages/access.js", "pages/activities-overview.js",
          "pages/feedback.js", "pages/admin-feedback.js", "pages/signup-confirmation.js", "pages/course-guide.js",
          "practice.js", "practice-sync.js", "practice-content.js", "practice-navigation.js", "practice-shortcuts.js", "practice-domain-report.js",
          "practice-catalog.js", "practice-focus.js", "pages/practice.js", "pages/practice-modes.js", "handlers/practice.js",
          "cert-guide-view.js", "cert-guide.css", "data/cert-guide/contract.js", "data/cert-guide/facts.js",
          "data/cert-guide/sources.js", "data/cert-guide/index.js", "data/cert-guide/exam.js", "data/cert-guide/scheduling.js", "data/cert-guide/policies.js",
          "aws-learning.js", "pages/aws-learning.js", "aws-learning.css", "data/aws-learning/learning-index.json",
          "aws-flashcards.js", "aws-flashcards-storage.js", "aws-flashcards-navigation.js", "aws-library-return.js", "aws-flashcards.css",
          "pages/aws-flashcards.js", "pages/flashcard-links.js", "data/aws-flashcards/schedule.json",
          "study-journey.js", "study-journey-navigation.js", "study-journey-resources.js",
          "study-journey-storage.js", "study-journey.css", "recovery-contract.js", "recovery-content.js", "recovery-track.js", "recovery-track.css", "recovery-source.js", "pages/study-journey.js", "handlers/study-journey.js", "learning-analytics.js", "study-domain-trends.js", "pages/study-domain-trends.js", "study-confirmation.js", "study-confirmation-journey.js",
          "adaptive-learning-v2.js", "adaptive-learning-v2.css", "adaptive-ui-model.js", "adaptive-ui-view.js",
          "adaptive-ui-adapter.js", "adaptive-ui-fixtures.js",
          "adaptive-identity.js", "adaptive-exposure.js", "adaptive-selection.js",
          "data/aws-flashcards/deck.json", "data/aws-flashcards/references.json",
          "aws-network-visuals.js", "data/aws-library/diagrams/ec2.js",
          "aws-library-diagrams.js", "pages/aws-library-diagrams.js",
          "data/aws-library/diagrams/graph.js", "data/aws-library/diagrams/services.js", "data/aws-library/diagrams/comparisons.js",
          "data/aws-library/diagrams/services-data.js", "data/aws-library/diagrams/services-network.js",
          "data/aws-library/diagrams/services-platform.js",
          "assets/aws-diagrams/vpc-light.svg", "assets/aws-diagrams/vpc-dark.svg",
          "aws-library-icons.js", "aws-library-navigation.js", "aws-library.css", "aws-visual.css", "aws-animations.css", "pages/aws-library.js",
          "aws-animations-catalog.js", "aws-animations-schema.js", "aws-animations-machine.js", "aws-animations-timeline.js",
          "aws-animations-renderer.js", "aws-animations-controls.js", "pages/aws-animations.js",
          "data/aws-library/animations/elastic-load-balancing.js", "data/aws-library/animations/ec2-auto-scaling.js",
          "data/aws-library/animations/route-53-dns-failover.js", "data/aws-library/animations/vpc-internet-gateway.js",
          "data/aws-library/animations/vpc-nat-gateway.js",
          "data/aws-library/visual/well-architected-v2.js",
          "aws-well-architected.js", "data/aws-library/visual/well-architected.js", "data/aws-library/visual/well-architected-flows.js",
          "data/aws-library/visual/well-architected-wave-b.js", "data/aws-library/visual/well-architected-wave-b-flows.js",
          "data/aws-library/visual/well-architected-wave-c.js", "data/aws-library/visual/well-architected-wave-c-flows.js",
          "aws-visual-flows.js", "aws-visual-pictograms.js", "aws-visual-concepts.js", "data/aws-library/visual/example-flows.js",
          "data/aws-library/visual/concepts.js", "data/aws-library/visual/decisions.js", "aws-encryption-explorer.js", "data/aws-library/visual/encryption-methods.js", "aws-reading-layers.js", "data/aws-library/visual/reading-layers.js",
          "aws-iam-explorer.js", "data/aws-library/visual/iam-identities.js",
          "aws-organization-explorer.js", "data/aws-library/visual/organization-tree.js",
          "data/aws-library/visual/comparison-flows.js", "data/aws-library/visual/foundation-flows.js",
          "pages/aws-library-discovery.js", "pages/aws-fundamentals.js",
          "aws-scp-ceiling.js", "data/aws-library/visual/scp-ceiling.js",
          "aws-challenges.js", "aws-challenges-interaction.js", "aws-challenges-storage.js",
          "aws-challenges-navigation.js", "aws-challenges.css", "pages/aws-challenges.js",
          "data/aws-challenges/catalog.js", "data/aws-challenges/registry.js", "data/aws-challenges/storage-costs.js", "data/aws-challenges/application-integration.js",
          "data/aws-challenges/modules/shared-responsibility.js", "data/aws-challenges/modules/iam-access.js",
          "data/aws-challenges/modules/security-center.js", "data/aws-challenges/modules/global-infrastructure.js",
          "data/aws-challenges/modules/compute-choice.js", "data/aws-challenges/modules/database-choice.js",
          "data/aws-challenges/modules/network-connectivity.js", "data/aws-challenges/modules/pricing-models.js",
          "data/aws-challenges/modules/financial-management.js",
          "data/aws-challenges/modules/cloud-economics.js",
          "data/aws-challenges/modules/audit-governance.js",
          "data/aws-challenges/modules/storage-choice.js",
          "data/aws-challenges/modules/support-resources.js",
          "data/aws-challenges/modules/well-architected.js",
          "data/aws-challenges/modules/adoption-migration.js",
          "data/aws-challenges/modules/data-protection.js",
          "data/aws-challenges/modules/deploy-operate.js",
          "data/aws-challenges/modules/data-analytics-ai.js",
          "data/aws-challenges/modules/team-stations.js",
          "data/aws-challenges/modules/risk-review.js",
          "data/aws-challenges/modules/architect-for-a-day.js",
          "data/aws-challenges/modules/who-can-access.js",
          "data/aws-challenges/modules/audit-day.js",
          "data/aws-challenges/modules/incident-response.js",
          "data/aws-challenges/modules/great-migration.js",
          "data/aws-challenges/modules/budget-owner.js",
          "data/aws-challenges/modules/protecting-organization.js",
          "data/aws-challenges/modules/unexpected-invoice.js",
          "data/clf-confusion-choices.js",
          "pages/aws-comparisons.js", "aws-comparisons/index.js", "aws-comparisons/infrastructure.js",
          "aws-comparisons/network-security.js", "aws-comparisons/concepts-integration.js",
          "aws-comparisons/transfer-tools.js", "aws-comparisons/transfer-decisions.js",
          "aws-network-addressing.js",
          "data/aws-library/certifications.js", "data/aws-library/summary.js", "data/aws-library/clf-c02/scope.js",
          "data/aws-library/index.js", "data/aws-library/clf-c02/start-path.js",
          "data/aws-library/clf-c02/categories.js", "data/aws-library/clf-c02/platform.js",
          "data/aws-library/clf-c02/operations.js", "data/aws-library/clf-c02/connected-services.js",
          "data/aws-library/clf-c02/fundamentals/index.js", "data/aws-library/clf-c02/fundamentals/domains.js",
          "data/aws-library/clf-c02/fundamentals/domain-1.js", "data/aws-library/clf-c02/fundamentals/domain-2.js",
          "data/aws-library/clf-c02/fundamentals/domain-3.js", "data/aws-library/clf-c02/fundamentals/domain-4.js",
          "practice-exams/question.js", "practice-exams/localization.js", "practice-exams/references.js",
          "practice-exams/clf-c02-01.js", "practice-exams/clf-c02-01-locales.js",
          "practice-exams/clf-c02-02.js", "practice-exams/clf-c02-02-locales.js",
          "practice-exams/clf-c02-03.js", "practice-exams/clf-c02-03-locales.js",
          "practice-exams/clf-c02-04.js", "practice-exams/clf-c02-04-locales.js",
          "practice-exams/clf-c02-05.js", "practice-exams/clf-c02-05-locales.js",
          "practice-exams/clf-c02-06.js", "practice-exams/clf-c02-06-locales.js",
          "practice-exams/clf-c02-easy-01.js", "practice-exams/clf-c02-easy-01-locales.js",
          "practice-exams/clf-c02-easy-02.js", "practice-exams/clf-c02-easy-02-locales.js",
          "practice-exams/clf-c02-easy-03.js", "practice-exams/clf-c02-easy-03-locales.js",
          "practice-exams/clf-c02-easy-04.js", "practice-exams/clf-c02-easy-04-locales.js",
          "practice-exams/clf-c02-easy-05.js", "practice-exams/clf-c02-easy-05-locales.js",
          "practice-exams/clf-c02-easy-06.js", "practice-exams/clf-c02-easy-06-locales.js",
          "practice-exams/clf-c02-hard-01.js", "practice-exams/clf-c02-hard-01-locales.js",
          "practice-exams/clf-c02-hard-02.js", "practice-exams/clf-c02-hard-02-locales.js",
          "practice-exams/clf-c02-hard-03.js", "practice-exams/clf-c02-hard-03-locales.js",
          "practice-exams/clf-c02-hard-04.js", "practice-exams/clf-c02-hard-04-locales.js",
          "practice-exams/clf-c02-hard-05.js", "practice-exams/clf-c02-hard-05-locales.js",
          "practice-exams/clf-c02-hard-06.js", "practice-exams/clf-c02-hard-06-locales.js",
          "practice-exams/clf-c02-very-hard-01.js", "practice-exams/clf-c02-very-hard-01-locales.js",
          "practice-exams/clf-c02-very-hard-02.js", "practice-exams/clf-c02-very-hard-02-locales.js",
          "practice-exams/clf-c02-very-hard-03.js", "practice-exams/clf-c02-very-hard-03-locales.js",
          "practice-exams/clf-c02-very-hard-04.js", "practice-exams/clf-c02-very-hard-04-locales.js",
          "practice-exams/clf-c02-very-hard-05.js", "practice-exams/clf-c02-very-hard-05-locales.js",
          "practice-exams/clf-c02-very-hard-06.js", "practice-exams/clf-c02-very-hard-06-locales.js",
          "assets/practitioner.png", "assets/ai-practitioner.png", "assets/solutions-architect.png", "assets/developer.png",
          "assets/aws-icons/catalog.js",
          "assets/aws-icons/categories/analytics.svg",
          "assets/aws-icons/categories/business.svg",
          "assets/aws-icons/categories/compute.svg",
          "assets/aws-icons/categories/containers.svg",
          "assets/aws-icons/categories/database.svg",
          "assets/aws-icons/categories/developer-tools.svg",
          "assets/aws-icons/categories/end-user.svg",
          "assets/aws-icons/categories/financial.svg",
          "assets/aws-icons/categories/frontend.svg",
          "assets/aws-icons/categories/integration.svg",
          "assets/aws-icons/categories/iot.svg",
          "assets/aws-icons/categories/machine-learning.svg",
          "assets/aws-icons/categories/management.svg",
          "assets/aws-icons/categories/migration.svg",
          "assets/aws-icons/categories/networking.svg",
          "assets/aws-icons/categories/security.svg",
          "assets/aws-icons/categories/serverless.svg",
          "assets/aws-icons/categories/storage.svg",
          "assets/aws-icons/categories/support.svg",
          "assets/aws-icons/services/acm.svg",
          "assets/aws-icons/services/amazon-q.svg",
          "assets/aws-icons/services/amplify.svg",
          "assets/aws-icons/services/api-gateway.svg",
          "assets/aws-icons/services/application-discovery-service.svg",
          "assets/aws-icons/services/artifact.svg",
          "assets/aws-icons/services/athena.svg",
          "assets/aws-icons/services/aurora.svg",
          "assets/aws-icons/services/auto-scaling.svg",
          "assets/aws-icons/services/aws-support.svg",
          "assets/aws-icons/services/backup.svg",
          "assets/aws-icons/services/batch.svg",
          "assets/aws-icons/services/budgets.svg",
          "assets/aws-icons/services/cli.svg",
          "assets/aws-icons/services/client-vpn.svg",
          "assets/aws-icons/services/cloudformation.svg",
          "assets/aws-icons/services/cloudfront.svg",
          "assets/aws-icons/services/cloudhsm.svg",
          "assets/aws-icons/services/cloudtrail.svg",
          "assets/aws-icons/services/cloudwatch.svg",
          "assets/aws-icons/services/codebuild.svg",
          "assets/aws-icons/services/codepipeline.svg",
          "assets/aws-icons/services/cognito.svg",
          "assets/aws-icons/services/comprehend.svg",
          "assets/aws-icons/services/compute-optimizer.svg",
          "assets/aws-icons/services/config.svg",
          "assets/aws-icons/services/connect.svg",
          "assets/aws-icons/services/control-tower.svg",
          "assets/aws-icons/services/cost-and-usage-reports.svg",
          "assets/aws-icons/services/cost-explorer.svg",
          "assets/aws-icons/services/detective.svg",
          "assets/aws-icons/services/direct-connect.svg",
          "assets/aws-icons/services/directory-service.svg",
          "assets/aws-icons/services/dms.svg",
          "assets/aws-icons/services/documentdb.svg",
          "assets/aws-icons/services/dynamodb.svg",
          "assets/aws-icons/services/ebs.svg",
          "assets/aws-icons/services/ec2.svg",
          "assets/aws-icons/services/ecr.svg",
          "assets/aws-icons/services/ecs.svg",
          "assets/aws-icons/services/efs.svg",
          "assets/aws-icons/services/eks.svg",
          "assets/aws-icons/services/elastic-beanstalk.svg",
          "assets/aws-icons/services/elastic-disaster-recovery.svg",
          "assets/aws-icons/services/elasticache.svg",
          "assets/aws-icons/services/emr.svg",
          "assets/aws-icons/services/eventbridge.svg",
          "assets/aws-icons/services/fargate.svg",
          "assets/aws-icons/services/firewall-manager.svg",
          "assets/aws-icons/services/fsx.svg",
          "assets/aws-icons/services/global-accelerator.svg",
          "assets/aws-icons/services/glue.svg",
          "assets/aws-icons/services/guardduty.svg",
          "assets/aws-icons/services/health-dashboard.svg",
          "assets/aws-icons/services/iam.svg",
          "assets/aws-icons/services/iam-identity-center.svg",
          "assets/aws-icons/services/inspector.svg",
          "assets/aws-icons/services/iot-core.svg",
          "assets/aws-icons/services/kinesis.svg",
          "assets/aws-icons/services/kms.svg",
          "assets/aws-icons/services/lambda.svg",
          "assets/aws-icons/services/lex.svg",
          "assets/aws-icons/services/license-manager.svg",
          "assets/aws-icons/services/lightsail.svg",
          "assets/aws-icons/services/macie.svg",
          "assets/aws-icons/services/management-console.svg",
          "assets/aws-icons/services/marketplace.svg",
          "assets/aws-icons/services/migration-evaluator.svg",
          "assets/aws-icons/services/neptune.svg",
          "assets/aws-icons/services/opensearch.svg",
          "assets/aws-icons/services/organizations.svg",
          "assets/aws-icons/services/outposts.svg",
          "assets/aws-icons/services/polly.svg",
          "assets/aws-icons/services/privatelink.svg",
          "assets/aws-icons/services/quick.svg",
          "assets/aws-icons/services/ram.svg",
          "assets/aws-icons/services/rds.svg",
          "assets/aws-icons/services/redshift.svg",
          "assets/aws-icons/services/rekognition.svg",
          "assets/aws-icons/services/route-53.svg",
          "assets/aws-icons/services/s3.svg",
          "assets/aws-icons/services/s3-glacier.svg",
          "assets/aws-icons/services/sagemaker-ai.svg",
          "assets/aws-icons/services/secrets-manager.svg",
          "assets/aws-icons/services/security-hub.svg",
          "assets/aws-icons/services/service-catalog.svg",
          "assets/aws-icons/services/ses.svg",
          "assets/aws-icons/services/shield.svg",
          "assets/aws-icons/services/site-to-site-vpn.svg",
          "assets/aws-icons/services/sns.svg",
          "assets/aws-icons/services/sqs.svg",
          "assets/aws-icons/services/step-functions.svg",
          "assets/aws-icons/services/storage-gateway.svg",
          "assets/aws-icons/services/systems-manager.svg",
          "assets/aws-icons/services/textract.svg",
          "assets/aws-icons/services/transcribe.svg",
          "assets/aws-icons/services/transform-mgn.svg",
          "assets/aws-icons/services/transit-gateway.svg",
          "assets/aws-icons/services/translate.svg",
          "assets/aws-icons/services/trusted-advisor.svg",
          "assets/aws-icons/services/vpc.svg",
          "assets/aws-icons/services/waf.svg",
          "assets/aws-icons/services/well-architected-tool.svg",
          "assets/aws-icons/services/workspaces.svg",
          "assets/aws-icons/services/x-ray.svg",
          "assets/aws-icons/resources/alb.svg",
          "assets/aws-icons/resources/app.svg",
          "assets/aws-icons/resources/client.svg",
          "assets/aws-icons/resources/data-center.svg",
          "assets/aws-icons/resources/document.svg",
          "assets/aws-icons/resources/efs-file-system.svg",
          "assets/aws-icons/resources/dynamodb-table.svg",
          "assets/aws-icons/resources/gateway-endpoint.svg",
          "assets/aws-icons/resources/iam-role.svg",
          "assets/aws-icons/resources/instance.svg",
          "assets/aws-icons/resources/instance-store.svg",
          "assets/aws-icons/resources/internet.svg",
          "assets/aws-icons/resources/internet-gateway.svg",
          "assets/aws-icons/resources/logs.svg",
          "assets/aws-icons/resources/nat-gateway.svg",
          "assets/aws-icons/resources/network-acls.svg",
          "assets/aws-icons/resources/queue.svg",
          "assets/aws-icons/resources/rds-multi-az.svg",
          "assets/aws-icons/resources/rds-multi-az-cluster.svg",
          "assets/aws-icons/resources/s3-bucket.svg",
          "assets/aws-icons/resources/s3-express-one-zone.svg",
          "assets/aws-icons/resources/s3-glacier-deep-archive.svg",
          "assets/aws-icons/resources/s3-glacier-flexible-retrieval.svg",
          "assets/aws-icons/resources/s3-glacier-instant-retrieval.svg",
          "assets/aws-icons/resources/s3-intelligent-tiering.svg",
          "assets/aws-icons/resources/s3-object.svg",
          "assets/aws-icons/resources/s3-one-zone-ia.svg",
          "assets/aws-icons/resources/s3-standard.svg",
          "assets/aws-icons/resources/s3-standard-ia.svg",
          "assets/aws-icons/resources/spot.svg",
          "assets/aws-icons/resources/users.svg",
          "assets/aws-icons/resources/vpc-peering.svg",
          "assets/aws-icons/resources/vpn-connection.svg",
          "assets/aws-icons/resources/vpn-gateway.svg",
          "assets/aws-icons/resources-dark/app.svg",
          "assets/aws-icons/resources-dark/client.svg",
          "assets/aws-icons/resources-dark/data-center.svg",
          "assets/aws-icons/resources-dark/document.svg",
          "assets/aws-icons/resources-dark/instance-store.svg",
          "assets/aws-icons/resources-dark/internet.svg",
          "assets/aws-icons/resources-dark/logs.svg",
          "assets/aws-icons/resources-dark/users.svg",
          "assets/aws-icons/groups/auto-scaling.svg",
          "assets/aws-icons/groups/private-subnet.svg",
          "assets/aws-icons/groups/public-subnet.svg",
          "assets/aws-icons/groups/region.svg",
          "assets/aws-icons/groups/vpc.svg",
          "theme-init.js", "fonts/inter-latin.woff2", "fonts/LICENSE-inter.txt",
          "documents/normativa-abono-faltas.pdf"]


def learning_assets():
    # A validação editorial precisa do índice novo. Preserve o dist anterior até a admissão.
    learning_index = "data/aws-learning/learning-index.json"
    flashcard_dir = "data/aws-flashcards"
    library_summary = "data/aws-library/summary.js"
    with tempfile.TemporaryDirectory() as directory:
        work = pathlib.Path(directory)
        (work / learning_index).parent.mkdir(parents=True)
        (work / library_summary).parent.mkdir(parents=True)
        subprocess.run(["node", ROOT / "scripts" / "build-flashcards.mjs", work / flashcard_dir], check=True)
        subprocess.run(["node", ROOT / "scripts" / "build-learning-index.mjs", work / learning_index,
                        work / library_summary, work / flashcard_dir / "deck.json"], check=True)
        return {name: (work / name).read_bytes() for name in FILES
                if name in (learning_index, library_summary) or name.startswith(f"{flashcard_dir}/")}


def editorial_assets(frontend, dest, learning, enabled):
    # Builds sem acervo também funcionam com o checkout mínimo, sem scripts da pipeline.
    if not enabled and not any((root / EDITORIAL_DIR).is_symlink() or (root / EDITORIAL_DIR).exists()
                               for root in (frontend, dest)):
        return {}
    sys.path.insert(0, str(ROOT / ".github" / "scripts"))
    from frontend_release import ReleaseError, editorial_files, validate_editorial_assets

    try:
        editorial_files(dest)
        assets = {name: (frontend / name).read_bytes() for name in editorial_files(frontend)}
        validate_editorial_assets(learning | assets, "modern", enabled=enabled)
        return assets
    except ReleaseError as err:
        raise ValueError(str(err)) from err


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", type=pathlib.Path, help="JSON do output frontend_config do Terraform")
    args = parser.parse_args()
    config = json.loads(args.config.read_text()) if args.config else {}
    if args.config:
        required = {"apiUrl", "authDomain", "userPoolClientId", "redirectUri", "logoutUri", "scopes"}
        if not required.issubset(config):
            parser.error("Configuração incompleta: use terraform output -json frontend_config.")
        for key in ("learningSync", "adaptiveLearning"):
            if key in config and type(config[key]) is not bool:
                parser.error(f"{key} precisa ser booleano.")
        if any(not config[k].startswith("https://") for k in ("apiUrl", "authDomain", "redirectUri", "logoutUri")):
            parser.error("Os endpoints publicados devem usar HTTPS.")
    frontend = ROOT / "frontend"
    dest = frontend / "dist"
    if frontend.is_symlink() or dest.is_symlink():
        parser.error("Diretório de frontend inválido.")
    learning = learning_assets()
    try:
        editorial = editorial_assets(frontend, dest, learning, config.get("adaptiveLearning") is True)
    except ValueError as err:
        parser.error(str(err))
    dest.mkdir(exist_ok=True)
    # Retirar também a cópia de um build anterior: o pacote atual não oferece
    # mais a apresentação, sem tocar em releases históricas já publicadas.
    (dest / "documents" / "aula-inaugural-regras-curso.pptx").unlink(missing_ok=True)
    generated = package_aws_icons(ROOT / "frontend", dest, FILES)
    for name in FILES:
        if name in generated:
            continue
        (dest / name).parent.mkdir(parents=True, exist_ok=True)
        if name in learning:
            (dest / name).write_bytes(learning[name])
            continue
        source = ROOT / "frontend" / name
        if source.suffix == ".svg":
            validate_svg(source.read_bytes(), name)
        shutil.copyfile(source, dest / name)
    editorial_dest = dest / EDITORIAL_DIR
    if editorial_dest.exists():
        shutil.rmtree(editorial_dest)
    for name, data in editorial.items():
        (dest / name).parent.mkdir(parents=True, exist_ok=True)
        (dest / name).write_bytes(data)
    (dest / "config.json").write_text(json.dumps(config, indent=2) + "\n")
    print(f"Build concluído: {dest}")
    if not args.config:
        print("Sem configuração AWS: use ?demo=1 para explorar dados fictícios.")


if __name__ == "__main__":
    main()
