# 🚀 SpecPatch — MCP-Powered Coding Assistant

**Turning natural-language reporting requests into executable, traceable code workflows.**

SpecPatch is an MCP-powered coding assistant that converts supported Orders Dashboard requests into generated JavaScript code with cited reporting requirements. It combines knowledge retrieval, rule-based planning, constrained execution, and MCP tool integration to produce transparent and verifiable reporting workflows.

---

## ✨ Key Features

- **Natural-Language Request Processing:** Converts supported reporting requests into structured execution workflows.
- **Knowledge-Grounded Generation:** Retrieves relevant reporting requirements from a structured knowledge base.
- **MCP Integration:** Uses a real Model Context Protocol (MCP) stdio subprocess for tool communication.
- **Traceable Execution:** Maintains tool traces and provides cited reporting requirements.
- **Rule-Based Planning:** Uses a deterministic planning layer to map requests to supported features.
- **Constrained Code Generation:** Generates feature modules from reviewed code templates.
- **Automated Validation:** Checks generated outputs against bundled sample Orders data.
- **Downloadable Outputs:** Generates JavaScript modules that can be downloaded and inspected.
- **Local & Hosted Execution:** Supports a local Node.js server and a hosted Worker using the same JSON-RPC handlers.

## 🏗️ Architecture

```mermaid
flowchart TD
    A[User Request] --> B[Knowledge Retrieval]
    B --> C[Reporting Specification]
    C --> D[Rule-Based Planner]
    D --> E[Constrained Executor]
    E --> F[MCP Tool Integration]
    F --> G[Output Validation]
    G --> H[Generated JavaScript Modules]
    H --> I[Downloadable Output]
```

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| JavaScript | Application and workflow implementation |
| Node.js | Local runtime environment |
| MCP | Tool communication and integration |
| JSON-RPC | Structured request-response handling |
| HTML / CSS | Demo application interface |
| JSON | Knowledge specifications and sample order data |

## 📁 Project Structure

```text
SpecPatch/
│
├── .openai/
├── assistant/
├── demo-app/
│   └── orders.json
├── dist/
├── knowledge/
│   └── reporting-spec.json
├── scripts/
├── test/
├── web/
│
├── .gitignore
├── package.json
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

- Node.js 22 or later
- npm

No external dependencies or credentials are required for the bundled demo.

### 1. Clone the repository

```bash
git clone https://github.com/satyarth98/SpecPatch.git
```

### 2. Navigate to the project

```bash
cd SpecPatch
```

### 3. Run tests

```bash
npm test
```

### 4. Start the application

```bash
npm start
```

### 5. Open the application

Navigate to:

```text
http://127.0.0.1:4173
```

## 🧪 How to Use

1. Open the SpecPatch demo application.
2. Choose one of the supported Orders Dashboard features:
   - CSV Export
   - Date Range
   - Both features
3. Select **Run Workflow**.
4. Review the execution trace and cited reporting requirements.
5. Inspect the generated preview.
6. Download the corresponding JavaScript modules.

## 📊 Sample Data

The project uses bundled sample Orders data located at:

`demo-app/orders.json`

Each order contains:

- `order_id`: Numeric order identifier.
- `status`: Order status (`shipped`, `pending`, or `delivered`).
- `total`: Numeric order amount.
- `created_at`: ISO 8601 timestamp with an explicit timezone.

The demo uses fictional sample data rather than production customer records.

## 🔍 Design & Implementation

SpecPatch follows a constrained execution architecture:

1. **Retrieval:** Finds relevant requirements from `knowledge/reporting-spec.json`.
2. **Planning:** Maps the request to supported reporting features using deterministic rules.
3. **Execution:** Generates feature modules from reviewed code templates.
4. **Tool Communication:** Uses MCP stdio locally and JSON-RPC handlers for the hosted Worker.
5. **Validation:** Checks the generated outputs against bundled sample data.

This approach makes the workflow inspectable and keeps generated code within explicitly supported capabilities.

## 🏗️ Build

To generate the dependency-free Worker entry point:

```bash
npm run build
```

The generated entry point is available at:

```text
dist/server/index.js
```

## 🚧 Current Scope & Limitations

- Supports two predefined Orders Dashboard reporting requests.
- Uses bundled sample Orders data.
- Uses keyword-based knowledge retrieval and rule-based planning.
- Generates code from reviewed templates rather than unrestricted model-driven code editing.
- Live GitHub integration and external repositories are outside the current implementation.

## 🎯 Project Objective

SpecPatch explores how MCP-based tool integration, knowledge-grounded workflows, and constrained code generation can make AI-assisted software development more transparent, reliable, and verifiable.

---

**Developed by Satyarth Keshri**

[GitHub](https://github.com/satyarth98) · [LinkedIn](https://www.linkedin.com/)

