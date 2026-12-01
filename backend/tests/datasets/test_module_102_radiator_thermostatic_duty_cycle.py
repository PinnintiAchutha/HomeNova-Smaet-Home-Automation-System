"""Telemetry dataset validation tests for module_102_radiator_thermostatic_duty_cycle."""

import importlib.util
import os
import unittest

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
DATASET_PATH = os.path.join(REPO_ROOT, "backend", "app", "datasets", "module_102_radiator_thermostatic_duty_cycle.py")
SPEC = importlib.util.spec_from_file_location("module_102_radiator_thermostatic_duty_cycle", DATASET_PATH)
DATASET = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(DATASET)


class TestDatasetModule(unittest.TestCase):
    """Validate dataset metadata and sample telemetry records."""

    def test_module_metadata(self):
        self.assertIsInstance(DATASET.MODULE_ID, int)
        self.assertGreater(DATASET.MODULE_ID, 0)
        self.assertIsInstance(DATASET.MODULE_CODE, str)
        self.assertTrue(len(DATASET.MODULE_CODE) > 0)

    def test_telemetry_sample_records(self):
        records = DATASET.TELEMETRY_SAMPLE_RECORDS
        self.assertIsInstance(records, list)
        self.assertGreater(len(records), 0)
        sample = records[0]
        self.assertIn("record_id", sample)
        self.assertIn("channel", sample)
        self.assertIn("metric_val", sample)
        self.assertIn("status", sample)


if __name__ == "__main__":
    unittest.main()
