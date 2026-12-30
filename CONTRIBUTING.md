# Contributing to USEF

Thank you for your interest in contributing to the **Universal Software Engineering Framework (USEF)**!

## Getting Started

1. Fork the repository and clone your fork.
2. Run the full test suite to verify your local environment (requires Node.js and Python 3):
   ```bash
   npm test
   ```
3. Before opening a pull request, make sure:
   - All Node.js and Python tests pass (`npm test`).
   - Any changes to `cli/templates/LLM_RULES.md` or skills are synced with `node cli/bin/usef update .`.
   - No local machine paths, credentials, or private project reports are included.

## License

Contributions to this repository are governed by the **Elastic License 2.0** (`LICENSE`).
