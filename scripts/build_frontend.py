"""Build estático sem dependências npm. Nunca copia CSV, Terraform ou credenciais."""
import argparse
import json
import pathlib
import shutil
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[1]
FILES = ["index.html", "styles.css", "app.js", "api.js", "ui.js", "state.js", "handlers/access.js", "handlers/import.js", "handlers/admin-feedback.js", "handlers/feedback.js", "handlers/reminders.js", "handlers/signup-confirmation.js", "auth.js", "canvas-links.js", "student-journey.js", "participation.js", "course-guide-content.js", "demo.js", "logo.png",
          "pages/landing.js", "pages/class-report.js", "pages/student.js", "pages/teacher.js", "pages/reminders.js",
          "pages/history.js", "pages/import.js", "pages/access.js", "pages/activities-overview.js",
          "pages/feedback.js", "pages/admin-feedback.js", "pages/signup-confirmation.js", "pages/course-guide.js",
          "practice.js", "practice-content.js", "practice-navigation.js", "practice-catalog.js", "practice-focus.js", "pages/practice.js", "handlers/practice.js",
          "aws-learning.js", "pages/aws-learning.js", "aws-learning.css", "data/aws-learning/learning-index.json",
          "aws-flashcards.js", "aws-flashcards-storage.js", "aws-flashcards-navigation.js", "aws-flashcards.css",
          "pages/aws-flashcards.js", "pages/flashcard-links.js",
          "data/aws-flashcards/deck.json", "data/aws-flashcards/references.json",
          "aws-library-navigation.js", "aws-library.css", "pages/aws-library.js", "pages/aws-fundamentals.js",
          "pages/aws-comparisons.js", "aws-comparisons/index.js", "aws-comparisons/infrastructure.js",
          "aws-comparisons/network-security.js", "aws-comparisons/concepts-integration.js",
          "data/aws-library/index.js", "data/aws-library/clf-c02/categories.js", "data/aws-library/clf-c02/platform.js",
          "data/aws-library/clf-c02/operations.js", "data/aws-library/clf-c02/connected-services.js",
          "data/aws-library/clf-c02/fundamentals/index.js", "data/aws-library/clf-c02/fundamentals/domains.js",
          "data/aws-library/clf-c02/fundamentals/domain-1.js", "data/aws-library/clf-c02/fundamentals/domain-2.js",
          "data/aws-library/clf-c02/fundamentals/domain-3.js", "data/aws-library/clf-c02/fundamentals/domain-4.js",
          "practice-exams/question.js", "practice-exams/localization.js", "practice-exams/references.js",
          "practice-exams/clf-c02-01.js", "practice-exams/clf-c02-01-locales.js",
          "practice-exams/clf-c02-02.js", "practice-exams/clf-c02-02-locales.js",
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
          "theme-init.js", "fonts/inter-latin.woff2", "fonts/LICENSE-inter.txt",
          "documents/normativa-abono-faltas.pdf"]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", type=pathlib.Path, help="JSON do output frontend_config do Terraform")
    args = parser.parse_args()
    config = json.loads(args.config.read_text()) if args.config else {}
    if args.config:
        required = {"apiUrl", "authDomain", "userPoolClientId", "redirectUri", "logoutUri", "scopes"}
        if not required.issubset(config):
            parser.error("Configuração incompleta: use terraform output -json frontend_config.")
        if any(not config[k].startswith("https://") for k in ("apiUrl", "authDomain", "redirectUri", "logoutUri")):
            parser.error("Os endpoints publicados devem usar HTTPS.")
    dest = ROOT / "frontend" / "dist"
    dest.mkdir(exist_ok=True)
    # Retirar também a cópia de um build anterior: o pacote atual não oferece
    # mais a apresentação, sem tocar em releases históricas já publicadas.
    (dest / "documents" / "aula-inaugural-regras-curso.pptx").unlink(missing_ok=True)
    learning_index = "data/aws-learning/learning-index.json"
    (dest / learning_index).parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["node", ROOT / "scripts" / "build-learning-index.mjs", dest / learning_index], check=True)
    flashcard_dir = "data/aws-flashcards"
    subprocess.run(["node", ROOT / "scripts" / "build-flashcards.mjs", dest / flashcard_dir], check=True)
    for name in FILES:
        if name == learning_index or name.startswith(f"{flashcard_dir}/"):
            continue
        (dest / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / "frontend" / name, dest / name)
    (dest / "config.json").write_text(json.dumps(config, indent=2) + "\n")
    print(f"Build concluído: {dest}")
    if not args.config:
        print("Sem configuração AWS: use ?demo=1 para explorar dados fictícios.")


if __name__ == "__main__":
    main()
