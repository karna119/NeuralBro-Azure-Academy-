import type { CertificationTrack } from '../types/lms';

export const AI_CLOUD_TRACKS: CertificationTrack[] = [
  {
    code: 'AI-200',
    title: 'Azure AI Cloud Developer',
    officialCredential: 'Microsoft Certified: Azure AI Cloud Developer Associate',
    category: 'AI & Agents',
    level: 'Associate',
    passingScore: 700,
    examDurationMin: 100,
    totalQuestionsExam: 55,
    imagePath: '/src/assets/images/hero_azure_neural_workspace_1797327131588.jpg',
    shortDescription:
      'Build scalable, containerized AI cloud backends on Azure using Container Apps, AKS, Azure data stores, SDKs, Managed Identities, and OpenTelemetry.',
    domains: [
      {
        id: 'ai200-d1',
        name: 'Develop containerized solutions on Azure',
        weightPercent: 23,
        summary: 'Azure Container Registry, App Service containers, Azure Container Apps (KEDA/revisions), and AKS (20–25%).',
      },
      {
        id: 'ai200-d2',
        name: 'Develop AI solutions by using Azure data management services',
        weightPercent: 32,
        summary: 'Cosmos DB NoSQL vector search, Azure Database for PostgreSQL (pgvector), AI Search, and Azure Managed Redis caching (30–35%).',
      },
      {
        id: 'ai200-d3',
        name: 'Connect to and consume Azure services',
        weightPercent: 23,
        summary: 'Azure Service Bus, Event Grid, Azure Functions triggers/bindings, Foundry/OpenAI SDKs, and APIM backoff (20–25%).',
      },
      {
        id: 'ai200-d4',
        name: 'Secure, monitor, and troubleshoot Azure solutions',
        weightPercent: 22,
        summary: 'Microsoft Entra Managed Identities, Key Vault, App Configuration, Private Endpoints, and OpenTelemetry tracing (20–25%).',
      },
    ],
    modules: [
      {
        id: 'ai200-m1',
        order: 1,
        title: 'Containerized AI Backends & Scale-to-Zero',
        description: 'Package Python/FastAPI AI backends into lean containers and autoscale on queue depth.',
        lessons: [
          {
            id: 'ai200-l1',
            title: 'Azure Container Apps & Serverless GPUs',
            durationMin: 18,
            domainId: 'ai200-d1',
            summary:
              'Deploy containerized AI inference microservices with KEDA event-driven autoscaling, traffic splitting revisions, and serverless GPU workload profiles.',
            keyConcepts: [
              'KEDA scales replicas from 0 to N based on Service Bus queue length or HTTP concurrency',
              'Revisions allow zero-downtime blue/green traffic splitting between model endpoints',
              'Azure Container Registry (ACR) Tasks build images securely inside Azure without local Docker',
            ],
            examTip:
              'For spiky asynchronous document ingestion queues, configure KEDA Service Bus scaler on Container Apps rather than idle VMs.',
            lab: {
              title: 'Deploy Container App with Managed Identity & KEDA Scaling',
              language: 'bash',
              code: `az containerapp up \\
  --name ai-worker-api \\
  --resource-group rg-ai200-prod \\
  --environment cae-neural-prod \\
  --image acrneural.azurecr.io/rag-worker:v2 \\
  --ingress external --target-port 8080

az containerapp identity assign \\
  --name ai-worker-api \\
  --resource-group rg-ai200-prod \\
  --system-assigned`,
            },
          },
          {
            id: 'ai200-l2',
            title: 'AKS Workloads, Node Pools & Ingress Routing',
            durationMin: 16,
            domainId: 'ai200-d1',
            summary:
              'Configure dedicated GPU node pools with taints/tolerations and Application Gateway for Containers for long-running AI orchestration services.',
            keyConcepts: [
              'Separate system node pools from GPU user node pools to isolate inference workloads',
              'Use Kubernetes Secrets Store CSI Driver with Azure Key Vault instead of plain ConfigMaps',
              'Horizontal Pod Autoscaler (HPA) + Cluster Autoscaler balance pod and VM capacity',
            ],
            examTip:
              'Apply node taints on GPU pools so non-GPU web proxies never schedule onto expensive A100/H100 nodes.',
          },
        ],
      },
      {
        id: 'ai200-m2',
        order: 2,
        title: 'Resilient AI API Integration & Data Pipelines',
        description: 'Handle token rate limits (429), streaming responses, and hybrid search indexes.',
        lessons: [
          {
            id: 'ai200-l3',
            title: 'Event-Driven AI Consumption: Service Bus, Functions & APIM',
            durationMin: 18,
            domainId: 'ai200-d3',
            summary:
              'Connect AI backends via Azure Service Bus queues, Event Grid topics, Azure Functions triggers/bindings, exponential HTTP 429 backoff, and APIM AI Gateway policies.',
            keyConcepts: [
              'Use Service Bus queues + Azure Functions triggers for durable async document processing and dead-letter recovery',
              'Honor Retry-After headers and jitter when Azure OpenAI returns HTTP 429 TPM limit errors',
              'Load-balance across multiple regional Foundry deployments using APIM backend pools and token limits',
            ],
            examTip:
              'When one region hits Provisioned Throughput (PTU) capacity, APIM circuit-breaker policies automatically fail over to pay-as-you-go endpoints.',
            lab: {
              title: 'Passwordless Azure OpenAI Client with Exponential Retry',
              language: 'python',
              code: `from azure.identity import DefaultAzureCredential, get_bearer_token_provider
from openai import AzureOpenAI

token_provider = get_bearer_token_provider(
    DefaultAzureCredential(),
    "https://cognitiveservices.azure.com/.default"
)

client = AzureOpenAI(
    azure_endpoint="https://aoai-prod.openai.azure.com/",
    azure_ad_token_provider=token_provider,
    api_version="2025-01-01-preview",
    max_retries=4
)`,
            },
          },
          {
            id: 'ai200-l4',
            title: 'Cosmos DB Vectors, PostgreSQL pgvector & Managed Redis',
            durationMin: 16,
            domainId: 'ai200-d2',
            summary:
              'Query vector embeddings in Azure Cosmos DB for NoSQL and Azure Database for PostgreSQL (`pgvector`), plus Azure Managed Redis semantic caching and hybrid AI Search.',
            keyConcepts: [
              'Cosmos DB DiskANN vector indexing and PostgreSQL `pgvector` HNSW indexes accelerate nearest-neighbor retrieval',
              'Semantic caching in Azure Managed Redis serves recurring high-similarity prompts in <15ms without LLM cost',
              'Azure AI Search Reciprocal Rank Fusion (RRF) merges BM25 keyword and vector similarity scores',
            ],
            examTip:
              'Use Cosmos DB Change Feed or Azure Functions to keep vector embeddings synchronized whenever source documents update.',
          },
        ],
      },
      {
        id: 'ai200-m3',
        order: 3,
        title: 'Zero-Secret Security & OpenTelemetry Observability',
        description: 'Eliminate API keys using Managed Identities, Private Link, and distributed tracing.',
        lessons: [
          {
            id: 'ai200-l5',
            title: 'Managed Identities, RBAC & Private Endpoints',
            durationMin: 15,
            domainId: 'ai200-d4',
            summary:
              'Replace static API keys with Cognitive Services OpenAI User RBAC roles and lock endpoints inside VNet Private Endpoints.',
            keyConcepts: [
              'Disable local auth (disableLocalAuth: true) on Azure AI resources to enforce Entra ID tokens',
              'Assign "Cognitive Services OpenAI User" role to the Container App Managed Identity',
              'Private Endpoints + Private DNS Zones prevent model traffic from traversing public internet',
            ],
            examTip:
              'Cognitive Services OpenAI User allows inference calls; Cognitive Services Contributor does NOT automatically grant data-plane inference.',
          },
          {
            id: 'ai200-l6',
            title: 'Tracing Token Latency & Failures with OpenTelemetry',
            durationMin: 15,
            domainId: 'ai200-d4',
            summary:
              'Export GenAI semantic spans (prompt tokens, completion tokens, time-to-first-token) to Azure Monitor Application Insights.',
            keyConcepts: [
              'Instrument Python/TypeScript backends with azure-monitor-opentelemetry',
              'Correlate end-to-end trace IDs across Container Apps, Service Bus, and Foundry calls',
              'Alert on p95 time-to-first-token degradation or 429 burst rates',
            ],
            examTip:
              'Enable diagnostic settings on Azure OpenAI to log token usage and HTTP status codes into Log Analytics.',
          },
        ],
      },
    ],
    questions: [
      {
        id: 'ai200-q1',
        domainId: 'ai200-d4',
        difficulty: 'Scenario',
        prompt:
          'Your security team mandates that production microservices must authenticate to Azure OpenAI without storing API keys in Key Vault or environment variables. What should you configure?',
        options: [
          'Enable system-assigned Managed Identity on Container Apps and assign the Cognitive Services OpenAI User RBAC role',
          'Store the primary API key in a Docker build argument',
          'Pass the subscription ID in an HTTP header',
          'Enable anonymous public access on the Foundry resource',
        ],
        correctIndex: 0,
        explanation:
          'Managed Identities acquire short-lived Entra ID bearer tokens and authorize inference via the Cognitive Services OpenAI User role with zero stored secrets.',
      },
      {
        id: 'ai200-q2',
        domainId: 'ai200-d3',
        difficulty: 'Scenario',
        prompt:
          'During peak traffic, your backend receives HTTP 429 Too Many Requests from a single Azure OpenAI deployment. How should you eliminate user-facing failures across regions?',
        options: [
          'Switch all requests to synchronous single-threaded polling',
          'Configure Azure API Management with an AI backend pool, circuit breaker, and multi-region failover',
          'Disable TLS certificate verification',
          'Increase container CPU request to 16 vCPUs',
        ],
        correctIndex: 1,
        explanation:
          'APIM backend pools with circuit breakers detect 429 responses and automatically route overflow requests to secondary regional deployments.',
      },
      {
        id: 'ai200-q3',
        domainId: 'ai200-d1',
        difficulty: 'Standard',
        prompt:
          'You deploy an asynchronous document-embedding worker to Azure Container Apps that should scale to zero replicas when an Azure Service Bus queue is empty. Which mechanism handles this?',
        options: [
          'Azure Traffic Manager DNS weighting',
          'KEDA Service Bus scaler rule',
          'Static VM Scale Set schedule',
          'Azure Bastion tunneling',
        ],
        correctIndex: 1,
        explanation:
          'Azure Container Apps embeds KEDA, enabling event-driven scaling from 0 replicas based on Service Bus queue message counts.',
      },
      {
        id: 'ai200-q4',
        domainId: 'ai200-d2',
        difficulty: 'Scenario',
        prompt:
          'Users repeatedly ask near-identical compliance questions, causing redundant LLM token costs and 2-second latency. Which Azure service pattern cuts both cost and latency?',
        options: [
          'Azure Managed Redis semantic vector cache checking cosine similarity before calling the LLM',
          'Moving all documents to Archive Blob tier',
          'Increasing max_tokens to 8192',
          'Running full table scans in Azure Table Storage',
        ],
        correctIndex: 0,
        explanation:
          'Azure Managed Redis with RediSearch vector indexing caches prompt embeddings and returns cached answers when cosine similarity exceeds a threshold.',
      },
      {
        id: 'ai200-q5',
        domainId: 'ai200-d2',
        difficulty: 'Standard',
        prompt:
          'Which Azure AI Search feature combines lexical BM25 keyword scores with vector similarity scores in a single query?',
        options: [
          'Blob Index Tags',
          'Hybrid Search with Reciprocal Rank Fusion (RRF)',
          'Azure Files SMB Snapshots',
          'Static Synonym Maps alone',
        ],
        correctIndex: 1,
        explanation:
          'Hybrid search executes keyword and vector searches in parallel and merges results using Reciprocal Rank Fusion.',
      },
      {
        id: 'ai200-q6',
        domainId: 'ai200-d4',
        difficulty: 'Standard',
        prompt:
          'Which setting on an Azure OpenAI / Foundry account guarantees that legacy subscription API keys can no longer be used even if leaked?',
        options: [
          'disableLocalAuth set to true',
          'TLS 1.2 minimum version',
          'Enable CORS wildcard',
          'Soft delete retention 7 days',
        ],
        correctIndex: 0,
        explanation:
          'Setting disableLocalAuth = true blocks key-based authentication and enforces Microsoft Entra ID RBAC tokens.',
      },
    ],
    flashcards: [
      {
        id: 'ai200-fc1',
        domainId: 'ai200-d1',
        front: 'KEDA in Azure Container Apps',
        back: 'Kubernetes Event-driven Autoscaling built into Container Apps that scales replicas 0..N based on HTTP concurrency, Service Bus, or Event Hubs lag.',
        reference: 'AI-200 Domain 1',
      },
      {
        id: 'ai200-fc2',
        domainId: 'ai200-d3',
        front: 'HTTP 429 vs 503 Handling',
        back: 'Respect the Retry-After header with exponential backoff + jitter; pair with APIM circuit breakers for multi-region PTU/PAYG spillover.',
        reference: 'AI-200 Domain 3',
      },
      {
        id: 'ai200-fc3',
        domainId: 'ai200-d4',
        front: 'Cognitive Services OpenAI User Role',
        back: 'Data-plane RBAC role required by Managed Identities to invoke chat completions and embeddings when Entra ID auth is enforced.',
        reference: 'AI-200 Domain 4',
      },
      {
        id: 'ai200-fc4',
        domainId: 'ai200-d2',
        front: 'Reciprocal Rank Fusion (RRF)',
        back: 'Rank-merging algorithm in Azure AI Search that blends lexical BM25 matches and dense vector similarity results.',
        reference: 'AI-200 Domain 2',
      },
      {
        id: 'ai200-fc5',
        domainId: 'ai200-d4',
        front: 'disableLocalAuth = true',
        back: 'Resource property disabling API key authentication so only Microsoft Entra ID OAuth tokens are accepted.',
        reference: 'AI-200 Domain 4',
      },
      {
        id: 'ai200-fc6',
        domainId: 'ai200-d4',
        front: 'Time-to-First-Token (TTFT)',
        back: 'Key streaming latency metric tracked via OpenTelemetry representing duration from request start until the first streamed SSE chunk arrives.',
        reference: 'AI-200 Domain 4',
      },
    ],
  },
  {
    code: 'AI-103',
    title: 'Azure AI App and Agent Developer',
    officialCredential: 'Microsoft Certified: Azure AI Apps and Agents Developer Associate',
    category: 'AI & Agents',
    level: 'Associate',
    passingScore: 700,
    examDurationMin: 100,
    totalQuestionsExam: 55,
    imagePath: '/src/assets/images/track_ai_agents_foundry_1797327132007.jpg',
    shortDescription:
      'Design and build intelligent generative applications and multi-agent workflows in Python using Microsoft Foundry, MCP tools, model routing, and evaluations.',
    domains: [
      {
        id: 'ai103-d1',
        name: 'Plan and manage an Azure AI solution',
        weightPercent: 27,
        summary: 'Microsoft Foundry resources/projects, credentials, Responsible AI governance, model deployment, and evaluation/monitoring (25–30%).',
      },
      {
        id: 'ai103-d2',
        name: 'Implement generative AI and agentic solutions',
        weightPercent: 34,
        summary: 'Foundry/OpenAI SDKs, RAG knowledge grounding, single/multi-agent workflows, MCP servers, and OpenAPI tools (30–35%).',
      },
      {
        id: 'ai103-d3',
        name: 'Implement computer vision solutions',
        weightPercent: 13,
        summary: 'Image analysis, object detection, OCR, multimodal vision chat prompts, and visual embeddings (10–15%).',
      },
      {
        id: 'ai103-d4',
        name: 'Implement text analysis solutions',
        weightPercent: 13,
        summary: 'Azure AI Language NLP (PII redaction, NER, CLU, summarization), translation, and speech pipelines (10–15%).',
      },
      {
        id: 'ai103-d5',
        name: 'Implement information extraction solutions',
        weightPercent: 13,
        summary: 'Structured & unstructured extraction from forms, PDFs, audio, and video via Azure Content Understanding and Document Intelligence (10–15%).',
      },
    ],
    modules: [
      {
        id: 'ai103-m1',
        order: 1,
        title: 'Microsoft Foundry Projects & Model Routing',
        description: 'Connect Python apps to Microsoft Foundry hubs, model routers, and structured JSON schemas.',
        lessons: [
          {
            id: 'ai103-l1',
            title: 'Foundry SDK, Model Routing & Structured Outputs',
            durationMin: 18,
            domainId: 'ai103-d1',
            summary:
              'Use `azure-ai-projects` and model routing to dynamically dispatch simple queries to fast/cheap SLMs (gpt-4o-mini / Phi) and complex reasoning to frontier models.',
            keyConcepts: [
              'AIProjectClient centralizes connections to AI Search, Storage, and Model Inference endpoints',
              'Model Router optimizes cost and latency by routing prompts based on complexity',
              'Structured Outputs (json_schema with strict: true) guarantee schema-valid JSON responses',
            ],
            examTip:
              'Prefer `json_schema` strict structured outputs over prompt-only JSON instructions when downstream code parses fields.',
            lab: {
              title: 'Create a Foundry Agent with Azure AI Project SDK',
              language: 'python',
              code: `from azure.ai.projects import AIProjectClient
from azure.identity import DefaultAzureCredential

project = AIProjectClient(
    endpoint="https://my-hub.services.ai.azure.com/api/projects/agent-prod",
    credential=DefaultAzureCredential()
)

agent = project.agents.create_agent(
    model="gpt-4o",
    name="azure-triage-agent",
    instructions="Diagnose Azure deployment errors using attached runbooks and MCP tools."
)
print("Created agent:", agent.id)`,
            },
          },
          {
            id: 'ai103-l2',
            title: 'Safety Guardrails & Streaming Agent Runs',
            durationMin: 14,
            domainId: 'ai103-d1',
            summary:
              'Configure custom Content Safety blocklists, jailbreak shields, and Server-Sent Events (SSE) streaming for responsive agent UX.',
            keyConcepts: [
              'Foundry Guardrails attach severity thresholds (Low/Medium/High) per deployment',
              'Blocklists enforce organization-specific prohibited terms and competitor restrictions',
              'Streaming runs emit delta text and tool-call status events in real time',
            ],
            examTip:
              'Attach Content Safety policies at the Foundry Project / Deployment level rather than duplicating regex checks in client UI.',
          },
        ],
      },
      {
        id: 'ai103-m2',
        order: 2,
        title: 'Generative AI, Agentic Workflows & MCP Tools',
        description: 'Connect agents to enterprise systems via Model Context Protocol (MCP), OpenAPI, and multi-agent routing.',
        lessons: [
          {
            id: 'ai103-l3',
            title: 'Model Context Protocol (MCP) & OpenAPI Tooling',
            durationMin: 18,
            domainId: 'ai103-d2',
            summary:
              'Standardize external tool discovery and execution using remote MCP servers alongside OpenAPI specs and Azure AI Search RAG grounding.',
            keyConcepts: [
              'MCP exposes Tools, Resources, and Prompts over a standardized client-server schema',
              'Foundry Agents can connect to remote MCP servers with scoped OAuth/Entra credentials',
              'OpenAPI 3.0 tool definitions let agents call internal REST microservices deterministically',
            ],
            examTip:
              'Choose MCP when multiple agent frameworks or IDEs need to share one reusable tool server without custom glue code.',
            lab: {
              title: 'Register an MCP Tool Definition for a Foundry Agent',
              language: 'python',
              code: `from azure.ai.agents.models import McpTool

mcp_tool = McpTool(
    server_label="azure_docs_mcp",
    server_url="https://mcp.example.internal/azure/sse",
    allowed_tools=["search_runbooks", "get_service_limits"]
)
mcp_tool.set_approval_mode("always")  # Require approval for mutating tool calls`,
            },
          },
          {
            id: 'ai103-l4',
            title: 'Multi-Agent Patterns: Router, Sequential & Supervisor',
            durationMin: 16,
            domainId: 'ai103-d2',
            summary:
              'Architect specialized sub-agents (Planner, Researcher, Verifier) with bounded iteration limits and human-in-the-loop approval.',
            keyConcepts: [
              'Supervisor/Orchestrator delegates sub-tasks to domain-focused agents with narrow tool sets',
              'Set max_turns / max_steps bounds to prevent infinite agent-to-agent loops',
              'Connected Agents pattern isolates PII-sensitive tools inside restricted sub-agents',
            ],
            examTip:
              'Always bound agent loops with explicit step limits and require explicit approval before executing destructive write tools.',
          },
        ],
      },
      {
        id: 'ai103-m3',
        order: 3,
        title: 'Vision, Text Analysis & Information Extraction',
        description: 'Build multimodal vision, NLP/speech, Foundry evaluation, and Content Understanding pipelines.',
        lessons: [
          {
            id: 'ai103-l5',
            title: 'Computer Vision & Multimodal Image Analysis',
            durationMin: 15,
            domainId: 'ai103-d3',
            summary:
              'Analyze images using Azure AI Vision SDKs, multimodal chat prompts (`image_url`), object detection, and visual vector embeddings.',
            keyConcepts: [
              'Multimodal chat messages accept mixed text and image_url content parts for visual reasoning',
              'Azure AI Vision image embeddings power visual similarity search in Azure AI Search',
              'Custom Vision and Spatial Analysis address specialized object detection and shelf/safety monitoring',
            ],
            examTip:
              'Use multimodal Foundry models for open-ended visual reasoning and Azure AI Vision Image Analysis for fast tagging, OCR, and bounding boxes.',
          },
          {
            id: 'ai103-l6',
            title: 'Text Analysis, PII Redaction, Translation & Speech',
            durationMin: 14,
            domainId: 'ai103-d4',
            summary:
              'Combine Azure AI Language PII redaction, NER, CLU, Translator, and Speech SDKs alongside Foundry Evaluation SDK checks.',
            keyConcepts: [
              'PII Detection redacts SSNs, emails, and keys before sending user text to external LLMs',
              'Conversational Language Understanding (CLU) and Azure AI Speech handle voice-to-intent routing',
              'ToolCallAccuracyEvaluator and IntentResolutionEvaluator debug multi-step agent text/tool failures',
            ],
            examTip:
              'Run Azure AI Language PII redaction as a pre-processing step before logging transcripts or calling LLM prompts.',
          },
          {
            id: 'ai103-l7',
            title: 'Information Extraction with Content Understanding & Document Intelligence',
            durationMin: 15,
            domainId: 'ai103-d5',
            summary:
              'Extract structured fields, tables, and schemas from complex PDFs, forms, images, audio, and video using Azure Content Understanding and Document Intelligence.',
            keyConcepts: [
              'Azure Content Understanding defines multimodal analyzers to transform unstructured docs/audio/video into JSON schemas',
              'Document Intelligence prebuilt models parse invoices, receipts, W-2s, and layout hierarchies (Markdown output for RAG)',
              'Use Document Intelligence Layout Markdown output to preserve multi-column tables when chunking PDFs for AI Search',
            ],
            examTip:
              'When building RAG over PDFs containing complex financial tables, use Document Intelligence Layout (`output_content_format="markdown"`) before chunking.',
          },
        ],
      },
    ],
    questions: [
      {
        id: 'ai103-q1',
        domainId: 'ai103-d2',
        difficulty: 'Scenario',
        prompt:
          'You want multiple Foundry Agents and developer tools to discover and invoke your internal incident-lookup functions using one standardized open protocol without writing per-framework wrappers. What should you implement?',
        options: [
          'A Model Context Protocol (MCP) server exposing the lookup tools',
          'A hardcoded regex parser inside each agent prompt',
          'An Azure Storage static website',
          'A custom binary TCP socket protocol',
        ],
        correctIndex: 0,
        explanation:
          'MCP provides a standard discovery and execution protocol for tools and resources across AI agents and clients.',
      },
      {
        id: 'ai103-q2',
        domainId: 'ai103-d1',
        difficulty: 'Scenario',
        prompt:
          'Your Python application needs to extract ticket metadata from user messages into a guaranteed JSON object matching a strict Pydantic schema with zero malformed keys. Which API feature ensures this?',
        options: [
          'Setting temperature to 1.2',
          'Structured Outputs with response_format type json_schema and strict: true',
          'Adding "please return JSON" to the user message',
          'Using Azure AI Translator',
        ],
        correctIndex: 1,
        explanation:
          'Constrained decoding via `json_schema` (`strict: true`) guarantees the model output conforms strictly to the supplied JSON Schema.',
      },
      {
        id: 'ai103-q3',
        domainId: 'ai103-d1',
        difficulty: 'Standard',
        prompt:
          'Which evaluator in Microsoft Foundry specifically checks whether an agent selected the appropriate function/API and supplied valid parameters?',
        options: [
          'FluencyEvaluator',
          'ToolCallAccuracyEvaluator',
          'BleuScoreEvaluator',
          'SentimentEvaluator',
        ],
        correctIndex: 1,
        explanation:
          'ToolCallAccuracyEvaluator assesses whether the agent chose the right tool and populated accurate arguments.',
      },
      {
        id: 'ai103-q4',
        domainId: 'ai103-d2',
        difficulty: 'Scenario',
        prompt:
          'An autonomous finance agent can refund customer invoices via an OpenAPI tool. Compliance requires a human supervisor to approve refunds above $500 before execution. How should you design this?',
        options: [
          'Use tool approval mode / human-in-the-loop interruption before invoking the refund endpoint',
          'Increase max_tokens to 4096',
          'Let the agent auto-approve if confidence is high',
          'Move the tool into the system prompt text',
        ],
        correctIndex: 0,
        explanation:
          'Requiring tool-call approval pauses execution and surfaces the proposed arguments for human verification before mutating state.',
      },
      {
        id: 'ai103-q5',
        domainId: 'ai103-d3',
        difficulty: 'Scenario',
        prompt:
          'You are building an industrial inspection assistant that must accept uploaded equipment photos, detect defective welds with bounding boxes, and pass visual embeddings to an index. Which capability fits?',
        options: [
          'Azure AI Vision Image Analysis / Custom Vision Object Detection and multimodal vision APIs',
          'Azure AI Translator document mode',
          'Speech-to-Text diarization',
          'PII redaction pipeline',
        ],
        correctIndex: 0,
        explanation:
          'Computer vision services (Azure AI Vision, Custom Vision Object Detection, and multimodal vision models) handle bounding-box detection and visual embeddings.',
      },
      {
        id: 'ai103-q6',
        domainId: 'ai103-d4',
        difficulty: 'Scenario',
        prompt:
          'Before sending customer support transcripts to a reasoning model, you must mask Social Security Numbers and credit card numbers. Which service handles this deterministically?',
        options: [
          'Azure AI Language PII Detection & Redaction',
          'Azure AI Speech Synthesis',
          'Azure Container Registry',
          'Model Router',
        ],
        correctIndex: 0,
        explanation:
          'Azure AI Language PII detection identifies and masks sensitive entities before text reaches an LLM or logging sink.',
      },
      {
        id: 'ai103-q7',
        domainId: 'ai103-d5',
        difficulty: 'Scenario',
        prompt:
          'Your RAG ingestion pipeline struggles because financial tables inside scanned multi-column PDFs lose row alignment under plain text extraction. Which Azure capability preserves table structure for chunking?',
        options: [
          'Azure AI Document Intelligence Layout model outputting Markdown (`output_content_format="markdown"`) or Azure Content Understanding',
          'Lowering LLM temperature to 0.0',
          'Using Speech-to-Text on the PDF file name',
          'Enabling CORS on Azure Storage',
        ],
        correctIndex: 0,
        explanation:
          'Document Intelligence Layout and Azure Content Understanding preserve reading order, headers, and Markdown table formatting for accurate RAG chunking.',
      },
    ],
    flashcards: [
      {
        id: 'ai103-fc1',
        domainId: 'ai103-d1',
        front: 'AIProjectClient Role',
        back: 'Unified Microsoft Foundry SDK entry point connecting projects, model inference, agent threads, AI Search indexes, and evaluations.',
        reference: 'AI-103 Domain 1',
      },
      {
        id: 'ai103-fc2',
        domainId: 'ai103-d2',
        front: 'Model Context Protocol (MCP)',
        back: 'Open client-server protocol enabling AI agents to dynamically discover and invoke external tools, resources, and prompt templates.',
        reference: 'AI-103 Domain 2',
      },
      {
        id: 'ai103-fc3',
        domainId: 'ai103-d2',
        front: 'Connected Agents Pattern',
        back: 'A supervisor agent delegates specialized subtasks to scoped child agents so each agent holds only minimal required tools.',
        reference: 'AI-103 Domain 2',
      },
      {
        id: 'ai103-fc4',
        domainId: 'ai103-d1',
        front: 'Core Agent Evaluators',
        back: 'Groundedness, Relevance, Coherence, Intent Resolution, Task Adherence, and Tool Call Accuracy in Microsoft Foundry Evaluation SDK.',
        reference: 'AI-103 Domain 1',
      },
      {
        id: 'ai103-fc5',
        domainId: 'ai103-d3',
        front: 'Azure AI Vision Embeddings & Multimodal Prompts',
        back: 'Generate vector representations of images for similarity search or send mixed text + image_url frames to vision-enabled models.',
        reference: 'AI-103 Domain 3',
      },
      {
        id: 'ai103-fc6',
        domainId: 'ai103-d4',
        front: 'Azure AI Language PII Redaction',
        back: 'Identifies and masks personally identifiable information (SSNs, emails, phone numbers) prior to LLM inference or transcript storage.',
        reference: 'AI-103 Domain 4',
      },
      {
        id: 'ai103-fc7',
        domainId: 'ai103-d5',
        front: 'Azure Content Understanding & Document Layout Markdown',
        back: 'Extracts structured JSON schemas from multimodal files (docs, audio, video) and outputs layout-aware Markdown tables for RAG.',
        reference: 'AI-103 Domain 5',
      },
    ],
  },
];
