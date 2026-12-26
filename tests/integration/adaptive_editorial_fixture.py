"""Two synthetic releases, with the real offline manifest format and the learning ZIP allowlist.

Only the test owns these manifests. They do not attest publication or enable the feature.
"""
import json
import sys
import zipfile
from pathlib import Path

from release_fixtures import MAIN_1, MAIN_2, ORIGIN, ROOT, api_routes, build, config, copy_app, fr
from test_lambda_package import LEARNING_TF, allowlist, forbidden_entries
from test_learning_adaptive import editorial_questions

CATALOG = "learning_exam_catalog.json"
FILES = allowlist(LEARNING_TF, "learning_package_files")
IDENTITY = ("sourceExamId", "bankVersion", "questionId", "editorialRevision")
EDITORIAL = "learning-editorial/v1"


def fingerprint(document, profile):
    # Bind the public content and the private scoring rules to one source revision.
    content = {key: value for key, value in document.items() if key != "editorialRevision"}
    grading = {key: profile[key] for key in ("bankId", "gradingVersion", "domain", "optionOrder", "correct")}
    return fr.sha256_hex(fr.canonical_json([content, grading]))


def question(row, edition):
    profile = dict(row, bankVersion=edition)
    if edition == "n2" and row["bankId"] == "bank-a":
        profile["correct"] = ["C", "D"]
    key = f"{edition} / {row['bankId']} / {row['questionId']}"
    document = {
        **{field: profile[field] for field in IDENTITY[:-1]},
        "primaryRefs": profile["primaryRefs"],
        "multi": len(profile["correct"]) > 1,
        "stem": {"pt": f"Enunciado {key}", "en": f"Question {key}"},
        "options": [{"id": option, "pt": f"Opção {option}", "en": f"Option {option}"}
                    for option in profile["optionOrder"]],
    }
    document["editorialRevision"] = profile["editorialRevision"] = fingerprint(document, profile)
    return profile, fr.canonical_json(document)


def public_index(revision, profiles):
    fields = (*IDENTITY, "bankId", "primaryRefs", "available")
    return {"catalogRevision": revision, "entries": [{key: row[key] for key in fields} for row in profiles]}


def release(work, dist, api, edition, source):
    directory = dist / EDITORIAL
    directory.mkdir(parents=True, exist_ok=True)
    profiles = []
    for row in editorial_questions()[:10]:
        profile, content = question(row, edition)
        digest = fr.sha256_hex(content)
        (directory / f"{digest}.json").write_bytes(content)
        profiles.append(dict(profile, editorialAsset={"sha256": digest}))
    index = directory / "catalog.json"
    index.write_bytes(fr.canonical_json(public_index(f"catalog-{edition}", profiles)))
    package = fr.build_release("modern", source, dist, ROOT / "scripts" / "build_frontend.py", api)
    path = fr.write_release(work / "releases", *package)
    fr.validate_release(path, ORIGIN)
    index.unlink()
    for profile in profiles:
        profile["editorialAsset"]["releaseId"] = path.name
        (directory / (profile["editorialAsset"]["sha256"] + ".json")).unlink()
    return path, profiles


def archive(path, revisions):
    # Mirror the seven allowlisted inputs in a deterministic test ZIP. No provider, state or AWS.
    with zipfile.ZipFile(path, "w") as package:
        for name in sorted(FILES):
            body = (ROOT / "backend" / name).read_bytes()
            if name == CATALOG:
                body = fr.canonical_json(dict(json.loads(body), adaptive={"revisions": revisions}))
            package.writestr(zipfile.ZipInfo(name), body, compress_type=zipfile.ZIP_DEFLATED)


def registry(path):
    with zipfile.ZipFile(path) as package:
        if sorted(package.namelist()) != sorted(FILES) or forbidden_entries(package.namelist()):
            raise ValueError("unexpected package members")
        for name in FILES - {CATALOG}:
            if package.read(name) != (ROOT / "backend" / name).read_bytes():
                raise ValueError("runtime mismatch")
        catalog = json.loads(package.read(CATALOG))
        adaptive = catalog.pop("adaptive")
        if catalog != json.loads((ROOT / "backend" / CATALOG).read_bytes()):
            raise ValueError("traditional catalog mismatch")
        return adaptive["revisions"]


def attest(work, revisions, approvals, previous):
    """Check an in-memory candidate against separate trusted inputs, never its own baseline."""
    for key, baseline in previous.items():
        retained = revisions.get(key)
        if not retained or retained["questions"] != baseline["questions"]:
            raise ValueError("previous catalog changed or missing")
    verified = {}
    for revision, catalog in revisions.items():
        seen = set()
        for profile in catalog["questions"]:
            identity = tuple(profile[key] for key in IDENTITY)
            if identity in seen:
                raise ValueError("duplicate profile")
            seen.add(identity)
            locator = profile["editorialAsset"]
            release_id, digest = locator["releaseId"], locator["sha256"]
            if release_id not in approvals:
                raise ValueError("unknown release")
            if release_id not in verified:
                root = work / "releases" / release_id
                if fr.sha256_hex((root / "manifest.json").read_bytes()) != approvals[release_id]:
                    raise ValueError("manifest not approved")
                manifest = fr.validate_release(root, ORIGIN)
                if manifest["release_id"] != release_id:
                    raise ValueError("release mismatch")
                verified[release_id] = {entry["path"]: entry["sha256"] for entry in manifest["files"]}
            filename = f"{EDITORIAL}/{digest}.json"
            if verified[release_id].get(filename) != digest:
                raise ValueError("missing asset in approved release")
            document = json.loads((work / "releases" / release_id / filename).read_bytes())
            if (tuple(document[key] for key in IDENTITY) != identity
                    or document.get("multi") is not (len(profile["correct"]) > 1)
                    or document.keys() != {*IDENTITY, "primaryRefs", "multi", "stem", "options"}
                    or [option["id"] for option in document["options"]] != profile["optionOrder"]
                    or document["primaryRefs"] != profile["primaryRefs"]
                    or fingerprint(document, profile) != profile["editorialRevision"]):
                raise ValueError("content and grading mismatch")
        expected = fr.canonical_json(public_index(revision, catalog["questions"]))
        for release_id in {row["editorialAsset"]["releaseId"] for row in catalog["questions"]}:
            if verified[release_id].get(f"{EDITORIAL}/catalog.json") != fr.sha256_hex(expected):
                raise ValueError("content and grading index mismatch")


def prepare(work):
    app = copy_app(work / "portal")
    dist = build(app, config())
    api = api_routes(app, work)
    first, old = release(work, dist, api, "n1", MAIN_1)
    second, new = release(work, dist, api, "n2", MAIN_2)
    approvals = {folder.name: fr.sha256_hex((folder / "manifest.json").read_bytes())
                 for folder in (first, second)}
    archive(work / "n1.zip", {"catalog-n1": {"available": True, "questions": old}})
    archive(work / "n2.zip", {"catalog-n1": {"available": False, "questions": old},
                              "catalog-n2": {"available": True, "questions": new}})
    previous, current = (registry(work / filename) for filename in ("n1.zip", "n2.zip"))
    attest(work, previous, {first.name: approvals[first.name]}, {})
    attest(work, current, approvals, previous)
    return approvals, previous, current


if __name__ == "__main__":
    # Consumed only by the local Chromium probe. The registry belongs to the server fixture.
    hashes, _, catalogs = prepare(Path(sys.argv[1]))
    print(json.dumps({"manifests": hashes, "registry": {"revisions": catalogs}}))
