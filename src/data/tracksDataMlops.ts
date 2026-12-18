import type { CertificationTrack } from '../types/lms';

export const DATA_MLOPS_TRACKS: CertificationTrack[] = [
  {
    code: 'AI-300',
    title: 'Azure MLOps Engineer',
    officialCredential: 'Microsoft Certified: Machine Learning Operations Engineer Associate',
    category: 'Data & MLOps',
    level: 'Associate',
    passingScore: 700,
    examDurationMin: 100,
    totalQuestionsExam: 55,
    imagePath: '/src/assets/images/track_mlops_pipeline_1797327131996.jpg',
    shortDescription:
      'Operationalize traditional ML and Generative AI lifecycles across Azure Machine Learning and Microsoft Foundry with CI/CD, evaluations, and drift monitoring.',
    domains: [
      {
        id: 'ai300-d1',
        name: 'Design and implement an MLOps infrastructure',
        weightPercent: 18,
        summary: 'Azure ML workspaces, Bicep/CLI v2 IaC, GitHub Actions OIDC CI/CD, RBAC, and network security (15–20%).',
      },
      {
        id: 'ai300-d2',
        name: 'Implement machine learning model lifecycle and operations',
        weightPercent: 27,
        summary: 'Azure ML Registries, MLflow tracking, sweep jobs, pipeline components, and online/batch endpoints (25–30%).',
      },
      {
        id: 'ai300-d3',
        name: 'Design and implement a GenAIOps infrastructure',
        weightPercent: 25,
        summary: 'Microsoft Foundry projects, serverless/managed deployments, prompt versioning, and CI evaluation gates (20–25%).',
      },
      {
        id: 'ai300-d4',
        name: 'Implement generative AI quality assurance and observability',
        weightPercent: 15,
        summary: 'Automated Foundry evaluators, content safety monitoring, OpenTelemetry tracing, and drift alerts (10–15%).',
      },
      {
        id: 'ai300-d5',
        name: 'Optimize generative AI systems and model performance',
        weightPercent: 15,
        summary: 'Provisioned Throughput Units (PTUs), latency/TTFT tuning, caching, compute autoscaling, and cost governance (10–15%).',
      },
    ],
    modules: [
      {
        id: 'ai300-m1',
        order: 1,
        title: 'MLOps Foundations, Registries & CI/CD Pipelines',
        description: 'Promote models cleanly from dev experimentation to staging and production workspaces.',
        lessons: [
          {
            id: 'ai300-l1',
            title: 'Azure ML Registries, Environments & CLI v2',
            durationMin: 16,
            domainId: 'ai300-d1',
            summary:
              'Decouple training workspaces from production deployment subscriptions using cross-workspace Azure ML Registries and versioned Docker/Conda environments.',
            keyConcepts: [
              'Azure ML Registries share models, components, and environments across multiple workspaces/regions',
              'Curated vs custom Environments lock exact Python/CUDA dependency hashes for reproducibility',
              'OIDC Federated Credentials let GitHub Actions deploy without long-lived service principal secrets',
            ],
            examTip:
              'When teams train in a Dev subscription and deploy to a Prod subscription, store promoted models in an Azure ML Registry.',
            lab: {
              title: 'Define an Azure ML v2 Training Pipeline Component',
              language: 'yaml',
              code: `$schema: https://azuremlschemas.azureedge.net/latest/pipelineJob.schema.json
type: pipeline
display_name: churn-retrain-pipeline
experiment_name: mlops-prod-churn
settings:
  default_compute: azureml:cpu-cluster-v2
jobs:
  prep_data:
    type: command
    component: azureml:data_prep@latest
    inputs:
      raw_data:
        type: uri_folder
        path: azureml:customer_events:3
  train_model:
    type: command
    component: azureml:xgb_train@latest
    inputs:
      training_data: \${{parent.jobs.prep_data.outputs.clean_data}}`,
            },
          },
          {
            id: 'ai300-l2',
            title: 'MLflow Experiment Tracking & Hyperparameter Sweeps',
            durationMin: 15,
            domainId: 'ai300-d2',
            summary:
              'Log parameters, metrics, and artifacts automatically with MLflow and optimize models via Azure ML sweep jobs with early termination policies.',
            keyConcepts: [
              'BanditPolicy terminates poorly performing sweep trials early to save GPU compute budget',
              'MLflow autologging records hyperparams, confusion matrices, and signature schemas',
              'Low-priority (Spot) compute clusters cut batch training cost by up to 80%',
            ],
            examTip:
              'Use MedianStoppingPolicy or BanditPolicy on sweep jobs whenever compute budget is constrained.',
          },
        ],
      },
      {
        id: 'ai300-m2',
        order: 2,
        title: 'GenAIOps Evaluation Gates & Safe Rollouts',
        description: 'Automate prompt/agent evaluation in CI/CD before shifting production endpoint traffic.',
        lessons: [
          {
            id: 'ai300-l3',
            title: 'Managed Online Endpoints & Blue-Green Traffic Shifting',
            durationMin: 16,
            domainId: 'ai300-d2',
            summary:
              'Deploy candidate models as a green deployment alongside the active blue deployment, mirror shadow traffic, and shift traffic incrementally.',
            keyConcepts: [
              'Traffic mirroring sends a copy of live requests to the new deployment without affecting users',
              'Shadow/canary rollouts (10% -> 50% -> 100%) isolate regressions before full cutover',
              'Batch endpoints asynchronously score large datasets stored in Blob/OneLake',
            ],
            examTip:
              'Need to validate latency and error rates of a v2 model on real production payloads with zero user impact? Enable traffic mirroring.',
            lab: {
              title: 'Shift Canary Traffic to Green Deployment via Azure ML CLI',
              language: 'bash',
              code: `az ml online-deployment create --file green-deployment.yml --all-traffic false
az ml online-endpoint update \\
  --name foundry-router-ep \\
  --traffic "blue=90 green=10" \\
  --mirror-traffic "green=10"`,
            },
          },
          {
            id: 'ai300-l4',
            title: 'GenAIOps Infrastructure & Evaluation Gates in Foundry',
            durationMin: 16,
            domainId: 'ai300-d3',
            summary:
              'Provision Microsoft Foundry hubs, serverless/managed endpoints, and golden-dataset evaluations (Groundedness, Coherence, Safety Defect Rate) inside PR pipelines.',
            keyConcepts: [
              'Version prompts, system instructions, and chunking configs together as immutable artifacts',
              'Block PR merges if Groundedness drops below threshold (e.g. < 4.2/5.0) or defect rate rises',
              'Compare base model vs fine-tuned model side-by-side on held-out evaluation sets',
            ],
            examTip:
              'Treat prompt templates and RAG retrieval parameters with the exact same Git + CI evaluation discipline as model weights.',
          },
        ],
      },
      {
        id: 'ai300-m3',
        order: 3,
        title: 'GenAI Quality Assurance, Observability & Optimization',
        description: 'Trace production AI pipelines, detect drift, and tune PTU latency and cost.',
        lessons: [
          {
            id: 'ai300-l5',
            title: 'Quality Assurance, Observability & Drift Monitoring',
            durationMin: 15,
            domainId: 'ai300-d4',
            summary:
              'Configure Azure ML Model Monitor data collectors, OpenTelemetry GenAI traces, and continuous groundedness/safety sampling.',
            keyConcepts: [
              'Data Drift compares feature distributions (PSI / Wasserstein); Feature Attribution Drift tracks SHAP shifts',
              'Continuous GenAI monitoring samples live traces for groundedness and content safety',
              'Log Analytics + Azure Monitor Action Groups trigger Event Grid webhooks to launch retraining pipelines',
            ],
            examTip:
              'When input feature distributions shift (e.g. seasonal spike) before ground-truth labels arrive, Data Drift detects degradation first.',
          },
          {
            id: 'ai300-l6',
            title: 'Optimizing GenAI Throughput, PTUs & Cost Governance',
            durationMin: 14,
            domainId: 'ai300-d5',
            summary:
              'Optimize latency (TTFT), Provisioned Throughput Units (PTUs) with PAYG spillover, compute cluster scale-to-zero, and model archiving.',
            keyConcepts: [
              'Size PTUs using baseline tokens-per-minute (TPM) and fail over bursts to pay-as-you-go endpoints',
              'Configure idle_time_before_scale_down on compute clusters to scale to 0 nodes',
              'Archive obsolete models instead of hard-deleting when audit lineage is required',
            ],
            examTip:
              'Archive rather than delete old model versions so audit trails can still reproduce historical predictions.',
          },
        ],
      },
    ],
    questions: [
      {
        id: 'ai300-q1',
        domainId: 'ai300-d1',
        difficulty: 'Scenario',
        prompt:
          'Your ML team trains models in a Development Azure ML workspace and must promote approved models to separate Staging and Production workspaces in another region. Which resource enables cross-workspace sharing?',
        options: [
          'Azure ML Registry',
          'Workspace Local Datastore',
          'Compute Instance SSH Key',
          'Local Conda YAML file on a laptop',
        ],
        correctIndex: 0,
        explanation:
          'Azure ML Registries store models, environments, and pipeline components centrally so any authorized workspace across subscriptions or regions can deploy them.',
      },
      {
        id: 'ai300-q2',
        domainId: 'ai300-d2',
        difficulty: 'Scenario',
        prompt:
          'Before routing live customer traffic to a newly deployed Green model version, you want to test it against real production payloads without returning its responses to end users. What should you configure?',
        options: [
          'Traffic mirroring (shadow traffic) on the Managed Online Endpoint',
          'Batch Endpoint schedule',
          'Set blue=0 green=100 immediately',
          'Disable Application Insights logging',
        ],
        correctIndex: 0,
        explanation:
          'Traffic mirroring duplicates a percentage of live requests to the candidate deployment asynchronously while returning the Blue deployment response to users.',
      },
      {
        id: 'ai300-q3',
        domainId: 'ai300-d4',
        difficulty: 'Standard',
        prompt:
          'Ground-truth labels for fraud predictions take 30 days to arrive, but you need early warning if incoming customer feature values diverge from the training dataset. Which monitor metric detects this?',
        options: [
          'Data Drift (input feature distribution shift)',
          'Confusion Matrix accuracy only',
          'GPU memory temperature',
          'Container image layer count',
        ],
        correctIndex: 0,
        explanation:
          'Data Drift compares live inference input distributions against the training baseline without waiting for delayed ground-truth labels.',
      },
      {
        id: 'ai300-q4',
        domainId: 'ai300-d2',
        difficulty: 'Standard',
        prompt:
          'You are running a 50-trial hyperparameter sweep job in Azure ML and want to automatically cancel underperforming trials early to save GPU hours. What should you add?',
        options: [
          'An early termination policy such as BanditPolicy or MedianStoppingPolicy',
          'Increase max_total_trials to 500',
          'Disable MLflow logging',
          'Run all trials sequentially on 1 CPU node',
        ],
        correctIndex: 0,
        explanation:
          'Early termination policies evaluate primary metrics per epoch and cancel trials that lag behind the best run.',
      },
      {
        id: 'ai300-q5',
        domainId: 'ai300-d3',
        difficulty: 'Scenario',
        prompt:
          'A GenAIOps team updates a RAG system prompt and retrieval chunk size. How should CI/CD prevent regressions before deployment?',
        options: [
          'Run Microsoft Foundry Evaluation SDK checks against a curated golden dataset and fail the pipeline if groundedness or relevance drops below threshold',
          'Manually read 3 sample answers after deploying to production',
          'Bypass staging environments for prompt-only edits',
          'Lower temperature to 0 without testing',
        ],
        correctIndex: 0,
        explanation:
          'GenAIOps treats prompts and retrieval configurations as code, gating merges with automated golden-set evaluation metrics.',
      },
      {
        id: 'ai300-q6',
        domainId: 'ai300-d1',
        difficulty: 'Standard',
        prompt:
          'Which authentication mechanism allows GitHub Actions CI/CD workflows to trigger Azure ML pipelines without storing static client secrets?',
        options: [
          'Workload Identity Federation (OIDC)',
          'Hardcoded Storage Account SAS token in repo',
          'Personal Access Token shared across developers',
          'Anonymous workspace endpoint',
        ],
        correctIndex: 0,
        explanation:
          'OIDC Workload Identity Federation issues short-lived tokens per workflow run with zero stored passwords or secrets.',
      },
      {
        id: 'ai300-q7',
        domainId: 'ai300-d5',
        difficulty: 'Scenario',
        prompt:
          'Your enterprise chat endpoint experiences predictable daytime traffic requiring guaranteed sub-second time-to-first-token (TTFT) plus occasional evening spikes. Which deployment capacity strategy optimizes performance and cost?',
        options: [
          'Size Provisioned Throughput Units (PTUs) for steady baseline load and configure APIM spillover to pay-as-you-go endpoints for burst traffic',
          'Over-provision PTUs for 10x annual peak 24/7',
          'Disable streaming responses',
          'Route all requests to a single CPU Batch Endpoint',
        ],
        correctIndex: 0,
        explanation:
          'Combining PTUs for steady predictable latency with PAYG spillover during peaks maximizes throughput efficiency without paying for idle peak capacity.',
      },
    ],
    flashcards: [
      {
        id: 'ai300-fc1',
        domainId: 'ai300-d2',
        front: 'Azure ML Registry vs Workspace Model',
        back: 'Workspace models live inside one workspace; Registry assets are global organizational artifacts deployable across dev, staging, and prod workspaces.',
        reference: 'AI-300 Domain 2',
      },
      {
        id: 'ai300-fc2',
        domainId: 'ai300-d2',
        front: 'BanditPolicy in Sweep Jobs',
        back: 'Early termination policy using slack factor/amount to stop training trials whose primary metric lags too far behind the best trial.',
        reference: 'AI-300 Domain 2',
      },
      {
        id: 'ai300-fc3',
        domainId: 'ai300-d3',
        front: 'GenAIOps Evaluation Gate',
        back: 'Automated CI check running Groundedness, Relevance, Coherence, and Safety Defect Rate scoring on a golden test set prior to promotion.',
        reference: 'AI-300 Domain 3',
      },
      {
        id: 'ai300-fc4',
        domainId: 'ai300-d4',
        front: 'Data Drift vs Prediction Drift',
        back: 'Data Drift measures input feature distribution changes; Prediction Drift measures shifts in the model output distribution.',
        reference: 'AI-300 Domain 4',
      },
      {
        id: 'ai300-fc5',
        domainId: 'ai300-d1',
        front: 'OIDC Federated Credentials',
        back: 'Passwordless GitHub Actions / Azure DevOps authentication exchanging short-lived JWTs for Entra ID access tokens.',
        reference: 'AI-300 Domain 1',
      },
      {
        id: 'ai300-fc6',
        domainId: 'ai300-d5',
        front: 'PTU + PAYG Spillover Pattern',
        back: 'Reserve Provisioned Throughput Units for guaranteed baseline latency and fail over overflow bursts to pay-as-you-go Foundry deployments.',
        reference: 'AI-300 Domain 5',
      },
    ],
  },
  {
    code: 'DP-800',
    title: 'Azure SQL AI Developer Associate',
    officialCredential: 'Microsoft Certified: SQL AI Developer Associate',
    category: 'Data & MLOps',
    level: 'Associate',
    passingScore: 700,
    examDurationMin: 100,
    totalQuestionsExam: 55,
    imagePath: '/src/assets/images/track_data_sql_vector_1797327134247.jpg',
    shortDescription:
      'Build AI-enabled database solutions across Azure SQL Database, SQL Server, and SQL in Microsoft Fabric using native VECTOR types, DiskANN, RAG, and Data API builder.',
    domains: [
      {
        id: 'dp800-d1',
        name: 'Design and develop database solutions',
        weightPercent: 37,
        summary: 'T-SQL programmability, native JSON, temporal tables, Data API builder (REST/GraphQL), and SQL in Microsoft Fabric (35–40%).',
      },
      {
        id: 'dp800-d2',
        name: 'Secure, optimize, and deploy database solutions',
        weightPercent: 36,
        summary: 'TDE, Always Encrypted, Row-Level Security, Dynamic Data Masking, query/index tuning, and DACPAC CI/CD pipelines (35–40%).',
      },
      {
        id: 'dp800-d3',
        name: 'Implement AI capabilities in database solutions',
        weightPercent: 27,
        summary: 'Native VECTOR(N) type, VECTOR_DISTANCE, DiskANN VECTOR_SEARCH(), sp_invoke_external_rest_endpoint, AI_GENERATE_EMBEDDINGS, and RAG (25–30%).',
      },
    ],
    modules: [
      {
        id: 'dp800-m1',
        order: 1,
        title: 'Design & Develop SQL Solutions, DAB & Fabric',
        description: 'Build programmable T-SQL objects, native JSON models, Data API builder endpoints, and Fabric SQL pipelines.',
        lessons: [
          {
            id: 'dp800-l3',
            title: 'Advanced T-SQL, Native JSON & Temporal Grounding',
            durationMin: 16,
            domainId: 'dp800-d1',
            summary:
              'Design stored procedures, views, TVFs, native `JSON` columns, window functions, and system-versioned Temporal Tables across Azure SQL, SQL Server, and Fabric SQL.',
            keyConcepts: [
              'Native JSON type stores binary parsed JSON for faster path queries and schema checks',
              'System-versioned Temporal Tables let apps and agents audit historical row state (`FOR SYSTEM_TIME AS OF`)',
              'Views, inline table-valued functions, and stored procedures encapsulate business contracts cleanly',
            ],
            examTip:
              'Prefer inline table-valued functions (iTVFs) over multi-statement scalar UDFs so the SQL optimizer can inline predicates.',
          },
          {
            id: 'dp800-l4',
            title: 'Data API Builder (DAB) & SQL Database in Microsoft Fabric',
            durationMin: 15,
            domainId: 'dp800-d1',
            summary:
              'Expose Azure SQL tables, views, and stored procedures as GraphQL/REST APIs via `dab-config.json` and mirror Fabric SQL tables into OneLake automatically.',
            keyConcepts: [
              'DAB eliminates boilerplate CRUD controllers while supporting OpenAPI and GraphQL introspection',
              'SQL database in Fabric auto-mirrors operational tables to OneLake Delta Parquet with zero ETL code',
              'Expose vector-search stored procedures as typed REST/GraphQL actions for AI agents',
            ],
            examTip:
              'SQL database in Fabric mirrors operational data to OneLake automatically—no Data Factory copy pipeline required.',
          },
        ],
      },
      {
        id: 'dp800-m2',
        order: 2,
        title: 'Security, Performance Tuning & Database CI/CD',
        description: 'Protect sensitive columns, tune execution plans, and automate DACPAC deployments.',
        lessons: [
          {
            id: 'dp800-l5',
            title: 'Database Security: Always Encrypted, TDE, RLS & Masking',
            durationMin: 16,
            domainId: 'dp800-d2',
            summary:
              'Apply defense-in-depth using TDE, Always Encrypted, Row-Level Security (`SESSION_CONTEXT`), Dynamic Data Masking, and Managed Identity.',
            keyConcepts: [
              'Row-Level Security (RLS) enforces per-tenant isolation inside the SQL engine across every query',
              'Always Encrypted ensures DBAs and cloud operators cannot read plaintext sensitive columns',
              'Dynamic Data Masking obfuscates PII at query output for non-privileged roles without altering stored bytes',
            ],
            examTip:
              'Apply SQL Row-Level Security (RLS) so multi-tenant AI agents sharing one table never retrieve another tenant’s chunks.',
          },
          {
            id: 'dp800-l6',
            title: 'Query Tuning, Indexing & DACPAC CI/CD Deployment',
            durationMin: 16,
            domainId: 'dp800-d2',
            summary:
              'Diagnose execution plans and Query Store regressions, optimize covering indexes, and deploy declarative SQL Projects via `sqlpackage` and GitHub Actions.',
            keyConcepts: [
              'Query Store captures historical execution plans and automatically detects plan regressions',
              'Covering nonclustered indexes (`INCLUDE`) eliminate expensive key lookups on high-frequency queries',
              'SDK-style SQL Projects build `.dacpac` artifacts deployed idempotently via `SqlPackage` in CI/CD',
            ],
            examTip:
              'Use SDK-style SQL database projects (`Microsoft.Build.Sql`) + `SqlPackage` in GitHub Actions for repeatable schema CI/CD.',
          },
        ],
      },
      {
        id: 'dp800-m3',
        order: 3,
        title: 'Native Vector Search, DiskANN & In-Database AI',
        description: 'Implement native VECTOR columns, DiskANN indexes, and REST model invocation in T-SQL.',
        lessons: [
          {
            id: 'dp800-l1',
            title: 'VECTOR Data Type, VECTOR_DISTANCE & DiskANN Search',
            durationMin: 18,
            domainId: 'dp800-d3',
            summary:
              'Store float32 embeddings using `VECTOR(1536)` columns, compute cosine distance, and scale to millions of rows via DiskANN `CREATE VECTOR INDEX` and `VECTOR_SEARCH()`.',
            keyConcepts: [
              'Native `VECTOR(dimensions)` validates vector length and stores compact binary floats',
              '`VECTOR_DISTANCE(\'cosine\', v1, v2)` returns 0 for identical vectors (`ORDER BY distance ASC`)',
              'DiskANN (`CREATE VECTOR INDEX ... TYPE = \'DiskANN\'`) enables sub-10ms ANN retrieval via `VECTOR_SEARCH()`',
            ],
            examTip:
              'In Azure SQL `VECTOR_DISTANCE(\'cosine\', a, b)` returns cosine distance (smaller = more similar), so always `ORDER BY distance ASC`.',
            lab: {
              title: 'Create DiskANN Vector Index & Execute VECTOR_SEARCH',
              language: 'sql',
              code: `CREATE TABLE dbo.KnowledgeChunks (
    ChunkId INT IDENTITY PRIMARY KEY,
    TenantId NVARCHAR(36) NOT NULL,
    DocTitle NVARCHAR(200) NOT NULL,
    ChunkText NVARCHAR(MAX) NOT NULL,
    Embedding VECTOR(1536) NOT NULL
);

CREATE VECTOR INDEX idx_chunks_diskann
ON dbo.KnowledgeChunks (Embedding)
WITH (METRIC = 'cosine', TYPE = 'DiskANN');

DECLARE @queryVec VECTOR(1536) = CAST(N'[0.012, -0.041, ...]' AS VECTOR(1536));

SELECT t.ChunkId, t.DocTitle, s.distance
FROM VECTOR_SEARCH(
    TABLE = dbo.KnowledgeChunks AS t,
    COLUMN = Embedding,
    SIMILAR_TO = @queryVec,
    METRIC = 'cosine',
    TOP_N = 5
) AS s
ORDER BY s.distance ASC;`,
            },
          },
          {
            id: 'dp800-l2',
            title: 'Calling Azure OpenAI from T-SQL & RAG Grounding',
            durationMin: 18,
            domainId: 'dp800-d3',
            summary:
              'Invoke Foundry / Azure OpenAI endpoints from stored procedures via `sp_invoke_external_rest_endpoint` and `AI_GENERATE_EMBEDDINGS` using Managed Identity.',
            keyConcepts: [
              'DATABASE SCOPED CREDENTIAL with `IDENTITY = \'Managed Identity\'` avoids embedding API keys in SQL',
              '`sp_invoke_external_rest_endpoint` enforces HTTPS allowlists and returns structured JSON responses',
              '`AI_GENERATE_EMBEDDINGS` / `AI_GENERATE_CHUNKS` streamline RAG ingestion directly inside SQL',
            ],
            examTip:
              'Always configure a Managed Identity Database Scoped Credential rather than hardcoding an Azure OpenAI key inside stored procedure code.',
            lab: {
              title: 'Configure Managed Identity Credential & Invoke Embedding Endpoint',
              language: 'sql',
              code: `CREATE DATABASE SCOPED CREDENTIAL [https://aoai-prod.openai.azure.com]
WITH IDENTITY = 'Managed Identity',
     SECRET = '{"resourceid":"https://cognitiveservices.azure.com"}';

DECLARE @resp NVARCHAR(MAX), @ret INT;
DECLARE @payload NVARCHAR(MAX) = JSON_OBJECT('input': 'Azure SQL DiskANN indexing');

EXEC @ret = sp_invoke_external_rest_endpoint
    @url = N'https://aoai-prod.openai.azure.com/openai/deployments/text-embedding-3-small/embeddings?api-version=2024-06-01',
    @method = 'POST',
    @credential = [https://aoai-prod.openai.azure.com],
    @payload = @payload,
    @response = @resp OUTPUT;`,
            },
          },
        ],
      },
    ],
    questions: [
      {
        id: 'dp800-q1',
        domainId: 'dp800-d3',
        difficulty: 'Scenario',
        prompt:
          'A table in Azure SQL Database stores 4 million 1536-dimensional embeddings. Exact `VECTOR_DISTANCE` scans have become too slow. Which feature delivers fast sub-10ms approximate nearest-neighbor search without exhausting memory?',
        options: [
          'Create a DiskANN vector index (`CREATE VECTOR INDEX ... TYPE = \'DiskANN\'`) and query with `VECTOR_SEARCH()`',
          'Convert the VECTOR column to NVARCHAR(MAX)',
          'Add a clustered index on the text column only',
          'Disable query plan caching',
        ],
        correctIndex: 0,
        explanation:
          'DiskANN vector indexes in Azure SQL use SSD-optimized graph indexing for fast approximate nearest-neighbor retrieval via `VECTOR_SEARCH()`.',
      },
      {
        id: 'dp800-q2',
        domainId: 'dp800-d3',
        difficulty: 'Scenario',
        prompt:
          'You call an Azure OpenAI embeddings endpoint from a stored procedure using `sp_invoke_external_rest_endpoint`. How should you authenticate securely without storing API keys in T-SQL?',
        options: [
          'Create a DATABASE SCOPED CREDENTIAL configured with IDENTITY = \'Managed Identity\'',
          'Pass the API key as a literal string parameter inside the stored procedure',
          'Disable HTTPS TLS checks',
          'Use SA SQL login credentials in the JSON payload',
        ],
        correctIndex: 0,
        explanation:
          'A Database Scoped Credential using Managed Identity lets Azure SQL obtain Entra ID tokens seamlessly without hardcoded secrets.',
      },
      {
        id: 'dp800-q3',
        domainId: 'dp800-d2',
        difficulty: 'Standard',
        prompt:
          'Your team manages Azure SQL schemas in Git and needs automated, repeatable CI/CD deployments from GitHub Actions without manual SSMS script runs. Which artifact and CLI tool fit best?',
        options: [
          'Build a `.dacpac` from an SDK-style SQL Project and deploy via `SqlPackage`',
          'Email `.sql` files to DBAs on release day',
          'Store DDL inside an unversioned temp table',
          'Disable foreign keys in production',
        ],
        correctIndex: 0,
        explanation:
          'SDK-style SQL Projects compile declarative `.dacpac` artifacts that `SqlPackage` diffs and deploys safely in CI/CD pipelines.',
      },
      {
        id: 'dp800-q4',
        domainId: 'dp800-d1',
        difficulty: 'Scenario',
        prompt:
          'An AI agent needs a GraphQL and REST API over an Azure SQL vector-search stored procedure with Entra ID role enforcement, without writing custom Express or ASP.NET controllers. What tool should you use?',
        options: [
          'Data API builder (DAB)',
          'Azure Bastion',
          'SQL Server Profiler',
          'Azure Migrate',
        ],
        correctIndex: 0,
        explanation:
          'Data API builder exposes Azure SQL tables, views, and stored procedures directly as secure REST and GraphQL endpoints.',
      },
      {
        id: 'dp800-q5',
        domainId: 'dp800-d2',
        difficulty: 'Scenario',
        prompt:
          'Multiple corporate tenants share one `KnowledgeChunks` vector table in Azure SQL. You must guarantee an AI agent querying on behalf of Tenant A never retrieves Tenant B embeddings even if application filtering has a bug. What should you implement?',
        options: [
          'SQL Row-Level Security (RLS) predicate bound to SESSION_CONTEXT tenant ID',
          'Separate client-side CSS classes',
          'A Database Trigger that deletes Tenant B rows',
          'Store all tenants in one unindexed JSON blob',
        ],
        correctIndex: 0,
        explanation:
          'Row-Level Security enforces tenant isolation inside the SQL database engine across every query and vector search.',
      },
      {
        id: 'dp800-q6',
        domainId: 'dp800-d1',
        difficulty: 'Standard',
        prompt:
          'What key advantage does SQL database in Microsoft Fabric provide for AI analytics pipelines?',
        options: [
          'Operational tables are automatically mirrored into OneLake in Delta Parquet format with zero ETL code',
          'It replaces T-SQL with MongoDB query syntax only',
          'It requires manual nightly CSV exports',
          'It prohibits GraphQL endpoints',
        ],
        correctIndex: 0,
        explanation:
          'SQL database in Microsoft Fabric automatically mirrors transactional tables to OneLake Delta Parquet for analytics and AI workloads.',
      },
    ],
    flashcards: [
      {
        id: 'dp800-fc1',
        domainId: 'dp800-d3',
        front: 'VECTOR(N) & VECTOR_DISTANCE',
        back: 'Native Azure SQL float32 embedding type; `VECTOR_DISTANCE(\'cosine\', a, b)` returns distance (0 = identical), so sort `ORDER BY distance ASC`.',
        reference: 'DP-800 Domain 3',
      },
      {
        id: 'dp800-fc2',
        domainId: 'dp800-d3',
        front: 'DiskANN in Azure SQL',
        back: 'Graph-based Approximate Nearest Neighbor (ANN) index (`CREATE VECTOR INDEX ... TYPE = \'DiskANN\'`) queried with `VECTOR_SEARCH()` for million-scale vector search.',
        reference: 'DP-800 Domain 3',
      },
      {
        id: 'dp800-fc3',
        domainId: 'dp800-d2',
        front: 'Always Encrypted vs TDE vs Dynamic Data Masking',
        back: 'TDE encrypts storage at rest; Always Encrypted protects sensitive columns even from DBAs; Dynamic Data Masking obfuscates output for unprivileged users.',
        reference: 'DP-800 Domain 2',
      },
      {
        id: 'dp800-fc4',
        domainId: 'dp800-d2',
        front: 'Row-Level Security + DACPAC CI/CD',
        back: 'RLS isolates multi-tenant rows inside the SQL engine; SDK-style `.dacpac` projects deploy schema updates via `SqlPackage`.',
        reference: 'DP-800 Domain 2',
      },
      {
        id: 'dp800-fc5',
        domainId: 'dp800-d1',
        front: 'Data API builder (DAB)',
        back: 'Declarative runtime exposing Azure SQL tables, views, and stored procedures as REST and GraphQL APIs with Entra ID RBAC.',
        reference: 'DP-800 Domain 1',
      },
      {
        id: 'dp800-fc6',
        domainId: 'dp800-d1',
        front: 'SQL Database in Microsoft Fabric',
        back: 'SaaS operational SQL database that automatically mirrors data into OneLake Delta Parquet for real-time AI and BI consumption.',
        reference: 'DP-800 Domain 1',
      },
    ],
  },
];
