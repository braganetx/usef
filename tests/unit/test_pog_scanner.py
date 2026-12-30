import unittest
from pathlib import Path
import tempfile
import shutil
import sys

# Adiciona o diretório dos scripts ao sys.path
SCRIPTS_DIR = Path(__file__).resolve().parent.parent.parent / "pillars/audit/scripts"
sys.path.insert(0, str(SCRIPTS_DIR))

import pog_scanner

class TestPogScanner(unittest.TestCase):
    def setUp(self):
        self.test_dir = Path(tempfile.mkdtemp())

    def tearDown(self):
        shutil.rmtree(self.test_dir, ignore_errors=True)

    def test_clean_file_scores_100(self):
        clean_file = self.test_dir / "clean.py"
        clean_file.write_text('"""Clean file"""\nimport logging\nlogger = logging.getLogger(__name__)\nlogger.info("ok")\n')
        
        result = pog_scanner.scan_target(self.test_dir)
        self.assertEqual(result["score"], 100)
        self.assertEqual(result["verdict"], "Enterprise Grade — Aprovado para M&A")
        self.assertEqual(len(result["findings"]), 0)

    def test_detects_eval_and_print_pog(self):
        dirty_file = self.test_dir / "dirty.py"
        dirty_file.write_text('def run(cmd):\n    print("running")\n    eval(cmd)\n')

        result = pog_scanner.scan_target(self.test_dir)
        self.assertLess(result["score"], 100)
        pattern_ids = [f["pattern_id"] for f in result["findings"]]
        self.assertIn("POG-002", pattern_ids) # eval
        self.assertIn("POG-009", pattern_ids) # print

    def test_detects_localstorage_sensitive_data(self):
        ts_file = self.test_dir / "auth.ts"
        ts_file.write_text('function saveToken(token: string) {\n  localStorage.setItem("auth", token);\n}\n')

        result = pog_scanner.scan_target(self.test_dir)
        pattern_ids = [f["pattern_id"] for f in result["findings"]]
        self.assertIn("POG-004", pattern_ids)

if __name__ == "__main__":
    unittest.main()
