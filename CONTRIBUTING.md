# Contributing to Narayan Inventory

Welcome to the Narayan Inventory repository. Follow the guidelines below to contribute improvements, bug fixes, or enhancements to the platform.

---

## 1. Development Environment

- **Python**: 3.11+
- **Node.js**: 18+
- **Package Managers**: `pip`, `npm`

### Backend Setup
```bash
pip install -r requirements.txt
python -m pytest backend/tests -v
```

### Frontend Setup
```bash
cd frontend
npm install
npm run build
```

---

## 2. Code Standards

- **Python**: Follow PEP 8 guidelines. All models and mathematical formulations (demand forecasting, rebalancing, safety stock calculations) should include clear docstrings.
- **Frontend**: Follow modern React functional component patterns with Tailwind CSS utility classes and Lucide icons.
- **Testing**: Every new endpoint, algorithm, or feature must have corresponding unit test coverage under `backend/tests/`.

---

## 3. Contribution Workflow

1. Fork or branch from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```
2. Make your changes and verify that all automated tests pass:
   ```bash
   python -m pytest backend/tests -v
   ```
3. Commit with semantic messages (`feat: ...`, `fix: ...`, `docs: ...`).
4. Submit a Pull Request targeting `main`.
