"""The guide of every set keeps its two 'How the figures ...' sections apart."""
import glob, pathlib
import pytest, yaml

ROOT = pathlib.Path(__file__).resolve().parents[1]
GUIDES = sorted(glob.glob(str(ROOT / "sets" / "*" / "data" / "narratives" / "guide.yaml")))

@pytest.mark.parametrize("path", GUIDES, ids=lambda p: pathlib.Path(p).parts[-4])
def test_guide_sections(path):
    sections = yaml.safe_load(open(path, encoding="utf-8"))["sections"]
    checked = [s for s in sections if s["heading"].startswith("How the figures were checked")]
    assert len(checked) == 1
    for i in range(3):
        assert checked[0]["lines"][i].startswith(f"Stage {i + 1}")
    stage = [l for s in sections if s is not checked[0] for l in s["lines"] if l.startswith("Stage ")]
    assert stage == []
    for s in sections:
        if s["heading"].startswith("How the figures are linked"):
            assert [l.split(":")[0] for l in s["lines"][:3]] == ["Data", "Derived", "Analytical"]
