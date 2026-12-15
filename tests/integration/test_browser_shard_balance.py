"""O balanceamento dos shards de navegador usa pesos numéricos e não deixa um shard concentrar a carga."""
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "ci"))
import browser_shards  # noqa: E402


class BrowserShardBalanceTests(unittest.TestCase):
    def test_manifest_loads_stay_within_ten_percent_of_the_mean(self):
        manifest = browser_shards.load()
        weights = manifest["weights"]
        loads = [sum(weights[f] for f in shard) for shard in manifest["shards"]]
        mean = sum(loads) / len(loads)
        self.assertLessEqual(max(loads) - min(loads), 0.10 * mean, f"cargas por shard (s): {loads}")

    def test_partition_balances_a_known_set_and_is_deterministic(self):
        weights = {"a": 9.0, "b": 8.0, "c": 7.0, "d": 6.0, "e": 5.0, "f": 4.0}
        first = browser_shards.partition(weights, 3)
        self.assertEqual(first, browser_shards.partition(dict(reversed(list(weights.items()))), 3))
        loads = [sum(weights[f] for f in shard) for shard in first]
        self.assertEqual(sorted(loads), [13.0, 13.0, 13.0])


if __name__ == "__main__":
    unittest.main()
