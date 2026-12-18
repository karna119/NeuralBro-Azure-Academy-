import type { CertificationTrack } from '../types/lms';

export const FUNDAMENTALS_TRACKS: CertificationTrack[] = [
  {
    code: 'AZ-900',
    title: 'Azure Fundamentals',
    officialCredential: 'Microsoft Certified: Azure Fundamentals',
    category: 'Fundamentals',
    level: 'Fundamental',
    passingScore: 700,
    examDurationMin: 45,
    totalQuestionsExam: 40,
    imagePath: '/src/assets/images/track_fundamentals_cloud_1797327131561.jpg',
    shortDescription:
      'Foundational knowledge of cloud computing concepts, core Azure architectural components, compute, networking, storage, and governance.',
    domains: [
      {
        id: 'az900-d1',
        name: 'Describe cloud concepts',
        weightPercent: 30,
        summary: 'Cloud computing models, shared responsibility, CapEx vs OpEx, consumption-based model, IaaS/PaaS/SaaS (25–30%).',
      },
      {
        id: 'az900-d2',
        name: 'Describe Azure architecture and services',
        weightPercent: 38,
        summary: 'Regions, Availability Zones, Subscriptions, Compute, Networking, Storage, and Entra ID identity (35–40%).',
      },
      {
        id: 'az900-d3',
        name: 'Describe Azure management and governance',
        weightPercent: 32,
        summary: 'Cost Management, Azure Policy, RBAC, Resource Locks, Microsoft Purview, and Azure Monitor (30–35%).',
      },
    ],
    modules: [
      {
        id: 'az900-m1',
        order: 1,
        title: 'Cloud Economics & Shared Responsibility',
        description: 'Master cloud service models and security boundaries across IaaS, PaaS, and SaaS.',
        lessons: [
          {
            id: 'az900-l1',
            title: 'Shared Responsibility & Service Tiers',
            durationMin: 12,
            domainId: 'az900-d1',
            summary:
              'Understand how physical security, OS patching, network controls, and data governance shift between Microsoft and the customer across IaaS, PaaS, and SaaS.',
            keyConcepts: [
              'Customer always retains responsibility for Data, Endpoints, Account & Access Management',
              'IaaS delegates physical host/network to Azure while OS & runtime stay customer-managed',
              'PaaS removes OS patching overhead for App Service and Azure SQL Database',
            ],
            examTip:
              'If a question asks who owns identity and data classification in SaaS, the answer is always the customer.',
          },
          {
            id: 'az900-l2',
            title: 'Consumption Economics: CapEx vs OpEx',
            durationMin: 10,
            domainId: 'az900-d1',
            summary:
              'Evaluate consumption-based pricing, reserved instances, and serverless burst scaling compared to upfront datacenter capital expenditures.',
            keyConcepts: [
              'CapEx requires upfront physical hardware purchase and depreciation',
              'OpEx bills pay-as-you-go based on active compute, storage, and egress',
              'High availability vs disaster recovery (RTO/RPO) tradeoffs',
            ],
            examTip:
              'Serverless (Azure Functions) is the textbook example of true consumption-based OpEx scaling to zero.',
          },
        ],
      },
      {
        id: 'az900-m2',
        order: 2,
        title: 'Azure Regions, Compute & Networking',
        description: 'Design resilient workloads across Availability Zones, VNets, and App Services.',
        lessons: [
          {
            id: 'az900-l3',
            title: 'Regions, Availability Zones & Subscriptions',
            durationMin: 14,
            domainId: 'az900-d2',
            summary:
              'Explore Azure hierarchy: Management Groups -> Subscriptions -> Resource Groups -> Resources, plus Availability Zones for 99.99% VM SLA.',
            keyConcepts: [
              'Availability Zones are physically separate datacenters within one Azure Region',
              'Resource Groups hold metadata and enforce deployment lifecycle, not region isolation',
              'Region Pairs coordinate platform updates sequentially and replicate GRS storage',
            ],
            examTip:
              'Resources in a Resource Group do NOT have to reside in the same Azure Region as the Resource Group itself.',
            lab: {
              title: 'Inspect Azure Regions & Create a Resource Group',
              language: 'bash',
              code: `az account list-locations --query "[?metadata.regionCategory=='Recommended'].{Name:name,Display:displayName}" -o table\naz group create --name rg-az900-lab --location eastus2\naz group lock create --name lock-readonly --lock-type CanNotDelete --resource-group rg-az900-lab`,
            },
          },
          {
            id: 'az900-l4',
            title: 'Compute, Storage Redundancy & VNet Routing',
            durationMin: 16,
            domainId: 'az900-d2',
            summary:
              'Compare VMs, Container Apps, AKS, and Azure Functions alongside LRS, ZRS, GRS, and GZRS storage durability.',
            keyConcepts: [
              'LRS (3 copies in 1 datacenter) vs ZRS (3 Availability Zones) vs GRS (6 copies across paired regions)',
              'Blob access tiers: Hot, Cool, Cold, and Archive (offline, rehydration required)',
              'NSGs filter inbound/outbound traffic; VNet Peering connects VNets over Azure backbone',
            ],
            examTip:
              'Archive tier blobs cannot be read directly—they must be rehydrated to Hot or Cool before access.',
          },
        ],
      },
      {
        id: 'az900-m3',
        order: 3,
        title: 'Governance, Policy & Cost Controls',
        description: 'Enforce compliance guardrails with Azure Policy, RBAC, and Microsoft Entra ID.',
        lessons: [
          {
            id: 'az900-l5',
            title: 'Azure Policy, Resource Locks & RBAC',
            durationMin: 14,
            domainId: 'az900-d3',
            summary:
              'Differentiate who can act (RBAC) from what resource configurations are permitted (Azure Policy) and accidental deletion protection (Locks).',
            keyConcepts: [
              'RBAC grants permissions (Owner, Contributor, Reader); Policy enforces compliance (allowed SKUs/regions)',
              'Locks (CanNotDelete / ReadOnly) block even Subscription Owners until explicitly removed',
              'Azure Advisor surfaces cost, security, reliability, and performance recommendations',
            ],
            examTip:
              'A ReadOnly lock on a Storage Account blocks listing keys if that operation is treated as a POST write action.',
          },
          {
            id: 'az900-l6',
            title: 'Microsoft Entra ID, Zero Trust & Cost Calculator',
            durationMin: 12,
            domainId: 'az900-d3',
            summary:
              'Apply Conditional Access, MFA, and Defense-in-Depth alongside the Azure Pricing Calculator and TCO Calculator.',
            keyConcepts: [
              'Pricing Calculator estimates future Azure spend; TCO Calculator compares on-prem vs cloud migration',
              'Zero Trust pillars: Verify explicitly, Use least privilege access, Assume breach',
              'Azure Monitor collects metrics/logs; Service Health alerts on planned maintenance',
            ],
            examTip:
              'Use Azure Service Health—not Azure Advisor—to check for regional outages affecting your subscription.',
          },
        ],
      },
    ],
    questions: [
      {
        id: 'az900-q1',
        domainId: 'az900-d1',
        difficulty: 'Standard',
        prompt:
          'Under the Azure shared responsibility model, which responsibility ALWAYS remains with the customer regardless of whether IaaS, PaaS, or SaaS is selected?',
        options: [
          'Operating system security patching',
          'Physical datacenter perimeter security',
          'Information, data classification, and account access governance',
          'Virtual network hypervisor isolation',
        ],
        correctIndex: 2,
        explanation:
          'Across every cloud model (on-prem, IaaS, PaaS, SaaS), the customer always retains ownership of their data, endpoints, and account/identity access.',
      },
      {
        id: 'az900-q2',
        domainId: 'az900-d2',
        difficulty: 'Scenario',
        prompt:
          'You need to protect an Azure Storage account against a datacenter-level power failure within a single Azure region while minimizing replication latency. Which redundancy option should you configure?',
        options: [
          'Locally Redundant Storage (LRS)',
          'Zone-Redundant Storage (ZRS)',
          'Read-Access Geo-Redundant Storage (RA-GRS)',
          'Archive Access Tier',
        ],
        correctIndex: 1,
        explanation:
          'Zone-Redundant Storage (ZRS) synchronously replicates data across three separate Azure Availability Zones within the primary region.',
      },
      {
        id: 'az900-q3',
        domainId: 'az900-d3',
        difficulty: 'Scenario',
        prompt:
          'An administrator with the Owner role attempts to delete a critical production Virtual Network, and the deletion must be blocked until an explicit safeguard is removed. What should you apply?',
        options: [
          'An Azure Policy deny assignment for SKU size',
          'A CanNotDelete resource lock on the VNet or its Resource Group',
          'A Reader RBAC assignment for the administrator',
          'Microsoft Defender for Cloud recommendation',
        ],
        correctIndex: 1,
        explanation:
          'CanNotDelete locks override RBAC Owner permissions and prevent resource deletion until the lock itself is removed.',
      },
      {
        id: 'az900-q4',
        domainId: 'az900-d2',
        difficulty: 'Standard',
        prompt:
          'Which Azure networking feature allows two virtual networks in different regions to route traffic privately over the Microsoft backbone without traversing the public internet?',
        options: [
          'Azure Application Gateway',
          'Global Virtual Network Peering',
          'Network Security Group (NSG)',
          'Azure Bastion',
        ],
        correctIndex: 1,
        explanation:
          'Global Virtual Network Peering connects VNets across Azure regions directly over Microsoft’s private backbone network.',
      },
      {
        id: 'az900-q5',
        domainId: 'az900-d3',
        difficulty: 'Standard',
        prompt:
          'Which tool estimates the cost savings of migrating an existing on-premises datacenter footprint to Azure over a 3-to-5-year period?',
        options: [
          'Azure Pricing Calculator',
          'Total Cost of Ownership (TCO) Calculator',
          'Azure Cost Alerts',
          'Azure Advisor',
        ],
        correctIndex: 1,
        explanation:
          'The TCO Calculator models existing on-premises server, power, cooling, and labor costs against Azure cloud equivalents.',
      },
      {
        id: 'az900-q6',
        domainId: 'az900-d1',
        difficulty: 'Standard',
        prompt:
          'Which Azure compute service lets developers deploy event-driven code that executes on demand and automatically scales down to zero billing when idle?',
        options: [
          'Azure Virtual Machines',
          'Azure Functions (Consumption Plan)',
          'Azure Dedicated Host',
          'Azure VMware Solution',
        ],
        correctIndex: 1,
        explanation:
          'Azure Functions on a Consumption Plan provides serverless execution billed strictly per execution and memory-seconds.',
      },
    ],
    flashcards: [
      {
        id: 'az900-fc1',
        domainId: 'az900-d1',
        front: 'CapEx vs OpEx in Cloud Computing',
        back: 'CapEx is upfront spending on physical infrastructure; OpEx is pay-as-you-go operational consumption without upfront hardware commitments.',
        reference: 'AZ-900 Domain 1',
      },
      {
        id: 'az900-fc2',
        domainId: 'az900-d2',
        front: 'Availability Zones SLA & Design',
        back: 'Physically separated datacenters inside one Azure Region with independent power, cooling, and networking—delivering 99.99% VM uptime SLA across 2+ zones.',
        reference: 'AZ-900 Domain 2',
      },
      {
        id: 'az900-fc3',
        domainId: 'az900-d2',
        front: 'Archive Blob Storage Constraint',
        back: 'Lowest-cost offline tier for long-term retention; blobs cannot be read directly until rehydrated to Hot or Cool (up to 15 hours standard priority).',
        reference: 'AZ-900 Domain 2',
      },
      {
        id: 'az900-fc4',
        domainId: 'az900-d3',
        front: 'Azure Policy vs Azure RBAC',
        back: 'RBAC controls WHO can perform actions on resources; Azure Policy enforces WHAT properties and configurations resources are allowed to have.',
        reference: 'AZ-900 Domain 3',
      },
      {
        id: 'az900-fc5',
        domainId: 'az900-d3',
        front: 'CanNotDelete vs ReadOnly Locks',
        back: 'CanNotDelete allows read and modify but blocks deletion; ReadOnly blocks both modifications and deletions (including some list-keys POST operations).',
        reference: 'AZ-900 Domain 3',
      },
      {
        id: 'az900-fc6',
        domainId: 'az900-d3',
        front: 'Azure Arc Purpose',
        back: 'Extends Azure governance, Policy, Defender, and management APIs to multi-cloud, on-premises servers, and Kubernetes clusters outside Azure.',
        reference: 'AZ-900 Domain 3',
      },
    ],
  },
  {
    code: 'AI-901',
    title: 'Azure AI Fundamentals',
    officialCredential: 'Microsoft Certified: Azure AI Fundamentals',
    category: 'Fundamentals',
    level: 'Fundamental',
    passingScore: 700,
    examDurationMin: 45,
    totalQuestionsExam: 40,
    imagePath: '/src/assets/images/track_ai_agents_foundry_1797327132007.jpg',
    shortDescription:
      'Core concepts of machine learning, generative AI, AI agents, natural language processing, computer vision, speech, and responsible AI using Azure AI Foundry.',
    domains: [
      {
        id: 'ai901-d1',
        name: 'Identify AI concepts and capabilities',
        weightPercent: 42,
        summary: 'Principles of Responsible AI, common AI workloads (GenAI, agentic AI, NLP, vision, speech), and ML model capabilities (40–45%).',
      },
      {
        id: 'ai901-d2',
        name: 'Implement AI solutions by using Microsoft Foundry',
        weightPercent: 58,
        summary: 'Build GenAI & single-agent apps in Foundry, text/speech solutions, multimodal vision/image generation, and Content Understanding extraction (55–60%).',
      },
    ],
    modules: [
      {
        id: 'ai901-m1',
        order: 1,
        title: 'Responsible AI & Machine Learning Core',
        description: 'Distinguish ML paradigms and apply Microsoft Responsible AI guardrails.',
        lessons: [
          {
            id: 'ai901-l1',
            title: 'Six Principles of Responsible AI & Content Safety',
            durationMin: 12,
            domainId: 'ai901-d1',
            summary:
              'Apply Microsoft’s 6 Responsible AI principles alongside Azure AI Content Safety filters (Hate, Sexual, Violence, Self-Harm, Prompt Shields).',
            keyConcepts: [
              'Fairness mitigates demographic bias; Transparency documents model limitations',
              'Azure AI Content Safety blocks jailbreaks via Prompt Shields and Groundedness detection',
              'Accountability keeps human-in-the-loop sign-off for high-impact decisions',
            ],
            examTip:
              'Prompt Shields specifically detect indirect prompt injection hidden inside retrieved documents.',
          },
          {
            id: 'ai901-l2',
            title: 'AI Workloads & Model Components',
            durationMin: 14,
            domainId: 'ai901-d1',
            summary:
              'Match business scenarios to Regression, Classification, Clustering, Generative AI, and Agentic workloads alongside model parameters and embeddings.',
            keyConcepts: [
              'Regression predicts numeric values (RMSE, MAE metrics); Classification predicts discrete classes (Precision, Recall, AUC)',
              'Clustering (K-Means) discovers natural groupings without training labels',
              'Train/validation split prevents overfitting and evaluates generalization',
            ],
            examTip:
              'Predicting equipment failure in hours is Regression; predicting whether it will fail within 24 hours (Yes/No) is Binary Classification.',
          },
        ],
      },
      {
        id: 'ai901-m2',
        order: 2,
        title: 'Generative AI & Single Agents in Microsoft Foundry',
        description: 'Build grounded generative applications and single-agent workflows in Microsoft Foundry.',
        lessons: [
          {
            id: 'ai901-l3',
            title: 'Foundation Models, Prompt Engineering & RAG',
            durationMin: 15,
            domainId: 'ai901-d2',
            summary:
              'Understand tokens, embeddings, temperature, system/user prompts, and Retrieval-Augmented Generation using Microsoft Foundry and Azure AI Search.',
            keyConcepts: [
              'Lower temperature (0.0–0.2) produces deterministic factual answers; higher values increase creativity',
              'RAG grounds LLM responses in private indexed data without retraining model weights',
              'Azure AI Foundry unifies model catalog, prompt evaluation, and safety guardrails',
            ],
            examTip:
              'When an organization needs up-to-the-minute proprietary answers without fine-tuning cost, choose RAG over fine-tuning.',
            lab: {
              title: 'Invoke a Foundry Chat Completion with System Grounding',
              language: 'python',
              code: `from azure.ai.inference import ChatCompletionsClient
from azure.ai.inference.models import SystemMessage, UserMessage
from azure.identity import DefaultAzureCredential

client = ChatCompletionsClient(
    endpoint="https://my-foundry.services.ai.azure.com/models",
    credential=DefaultAzureCredential()
)
response = client.complete(
    model="gpt-4o",
    temperature=0.1,
    messages=[
        SystemMessage(content="Answer strictly using verified Azure documentation."),
        UserMessage(content="Summarize how Prompt Shields protect RAG pipelines.")
    ]
)
print(response.choices[0].message.content)`,
            },
          },
          {
            id: 'ai901-l4',
            title: 'AI Agents, Tool Calling & Multi-Step Reasoning',
            durationMin: 14,
            domainId: 'ai901-d2',
            summary:
              'Build and test lightweight single-agent solutions in Microsoft Foundry combining an LLM brain, instructions, stateful threads, and tools.',
            keyConcepts: [
              'Agents use function calling, Code Interpreter, and File Search / Azure AI Search tools',
              'Threads maintain multi-turn conversation memory across agent runs',
              'Human approval gates prevent unintended write actions in enterprise workflows',
            ],
            examTip:
              'An AI Agent differs from a single chat completion because it autonomously plans multi-step tool calls until a goal is satisfied.',
          },
        ],
      },
      {
        id: 'ai901-m3',
        order: 3,
        title: 'Vision, Speech, Text & Information Extraction',
        description: 'Implement multimodal vision, NLP/speech, and Azure Content Understanding extraction in Foundry.',
        lessons: [
          {
            id: 'ai901-l5',
            title: 'Computer Vision & Image Generation in Foundry',
            durationMin: 12,
            domainId: 'ai901-d2',
            summary:
              'Contrast Image Classification, Object Detection (bounding boxes), OCR (Read API), multimodal visual analysis, and image generation.',
            keyConcepts: [
              'Image Classification tags the whole image; Object Detection outputs coordinates (bounding boxes)',
              'Multimodal vision models interpret images directly inside Foundry chat completions',
              'Image generation models synthesize and edit visual assets from natural-language prompts',
            ],
            examTip:
              'Need to count items and locate where each item sits on a warehouse shelf? Choose Object Detection.',
          },
          {
            id: 'ai901-l6',
            title: 'Text, Speech & Content Understanding Extraction',
            durationMin: 14,
            domainId: 'ai901-d2',
            summary:
              'Match NLP tasks (sentiment, key phrase, entity detection, summarization), Speech-to-Text/TTS, and structured extraction using Azure Content Understanding and Document Intelligence.',
            keyConcepts: [
              'Azure Content Understanding and Document Intelligence extract structured fields from forms, invoices, audio, and video',
              'Azure AI Speech provides Speech-to-Text, Text-to-Speech, and real-time translation',
              'Conversational Language Understanding (CLU) maps user utterances to intents and entities',
            ],
            examTip:
              'Choose Document Intelligence or Azure Content Understanding (not basic OCR) when extracting structured key-value fields like InvoiceTotal.',
          },
        ],
      },
    ],
    questions: [
      {
        id: 'ai901-q1',
        domainId: 'ai901-d2',
        difficulty: 'Scenario',
        prompt:
          'A customer support assistant powered by an LLM frequently invents outdated return policies. You need answers grounded in daily-updated PDFs without retraining the model. What architecture should you choose?',
        options: [
          'Increase model temperature to 0.9',
          'Implement Retrieval-Augmented Generation (RAG) with Azure AI Search',
          'Switch to an unsupervised K-Means clustering model',
          'Train a custom Vision Object Detection model',
        ],
        correctIndex: 1,
        explanation:
          'RAG retrieves relevant chunks from an updated Azure AI Search index and injects them into the prompt context so the LLM generates grounded answers.',
      },
      {
        id: 'ai901-q2',
        domainId: 'ai901-d1',
        difficulty: 'Standard',
        prompt:
          'You want to segment retail shoppers into distinct behavioral groups based on purchase frequency and basket size without any pre-existing labels. Which ML approach applies?',
        options: [
          'Linear Regression',
          'Multi-class Classification',
          'Clustering',
          'Optical Character Recognition',
        ],
        correctIndex: 2,
        explanation:
          'Clustering is an unsupervised learning technique that discovers natural groupings in unlabeled data.',
      },
      {
        id: 'ai901-q3',
        domainId: 'ai901-d2',
        difficulty: 'Scenario',
        prompt:
          'An accounts-payable team needs to automatically extract vendor names, line-item tables, and tax amounts from scanned PDF invoices in Microsoft Foundry. Which capability is purpose-built for this?',
        options: [
          'Azure Content Understanding / Document Intelligence',
          'Azure AI Translator',
          'Azure AI Speech',
          'Custom Vision Classification',
        ],
        correctIndex: 0,
        explanation:
          'Azure Content Understanding and Document Intelligence extract structured key-value fields, tables, and totals from documents and media.',
      },
      {
        id: 'ai901-q4',
        domainId: 'ai901-d1',
        difficulty: 'Standard',
        prompt:
          'Which Azure AI Content Safety capability detects malicious instructions embedded inside third-party web pages or retrieved RAG documents designed to hijack an AI agent?',
        options: [
          'Prompt Shields (Indirect Attack Detection)',
          'K-Means Normalization',
          'Speech Diarization',
          'Precision-Recall Calibration',
        ],
        correctIndex: 0,
        explanation:
          'Prompt Shields explicitly detect both direct user jailbreaks and indirect prompt-injection attacks inside external documents.',
      },
      {
        id: 'ai901-q5',
        domainId: 'ai901-d2',
        difficulty: 'Standard',
        prompt:
          'In Microsoft Foundry, what distinguishes an AI Agent from a standard single-turn LLM completion?',
        options: [
          'Agents can only generate images',
          'Agents maintain threaded state and autonomously invoke tools/APIs across multiple reasoning steps',
          'Agents bypass all Responsible AI safety filters',
          'Agents require training a neural network from scratch',
        ],
        correctIndex: 1,
        explanation:
          'Foundry Agents pair a foundation model with persistent thread memory, instructions, and tool execution (code, search, REST APIs).',
      },
      {
        id: 'ai901-q6',
        domainId: 'ai901-d1',
        difficulty: 'Standard',
        prompt:
          'You need to identify both the type and exact pixel coordinates of safety helmets in construction site photos. Which computer vision workload should you select?',
        options: [
          'Image Classification',
          'Object Detection',
          'Sentiment Analysis',
          'Key Phrase Extraction',
        ],
        correctIndex: 1,
        explanation:
          'Object Detection identifies multiple objects within an image and returns bounding-box coordinates for each instance.',
      },
    ],
    flashcards: [
      {
        id: 'ai901-fc1',
        domainId: 'ai901-d1',
        front: '6 Microsoft Responsible AI Principles',
        back: 'Fairness, Reliability & Safety, Privacy & Security, Inclusiveness, Transparency, Accountability.',
        reference: 'AI-901 Domain 1',
      },
      {
        id: 'ai901-fc2',
        domainId: 'ai901-d1',
        front: 'Regression vs Classification vs Clustering',
        back: 'Regression = continuous numeric prediction; Classification = discrete category prediction; Clustering = unlabeled group discovery.',
        reference: 'AI-901 Domain 1',
      },
      {
        id: 'ai901-fc3',
        domainId: 'ai901-d2',
        front: 'Temperature Parameter in LLMs',
        back: 'Controls randomness of next-token sampling. Near 0 gives deterministic factual outputs; higher values (0.7–1.0) increase creative diversity.',
        reference: 'AI-901 Domain 2',
      },
      {
        id: 'ai901-fc4',
        domainId: 'ai901-d2',
        front: 'Groundedness Detection',
        back: 'Azure AI Content Safety check that verifies whether an LLM response is factually supported by the retrieved source context in a RAG pipeline.',
        reference: 'AI-901 Domain 2',
      },
      {
        id: 'ai901-fc5',
        domainId: 'ai901-d2',
        front: 'CLU vs Named Entity Recognition (NER)',
        back: 'CLU maps conversational utterances to custom intents and entities; NER extracts standard entities (people, dates, organizations) from unstructured text.',
        reference: 'AI-901 Domain 2',
      },
      {
        id: 'ai901-fc6',
        domainId: 'ai901-d2',
        front: 'Azure Content Understanding & Document Intelligence',
        back: 'Extracts structured key-value pairs, line items, and schemas from forms, invoices, images, audio, and video inside Microsoft Foundry.',
        reference: 'AI-901 Domain 2',
      },
    ],
  },
  {
    code: 'DP-900',
    title: 'Azure Data Fundamentals',
    officialCredential: 'Microsoft Certified: Azure Data Fundamentals',
    category: 'Fundamentals',
    level: 'Fundamental',
    passingScore: 700,
    examDurationMin: 45,
    totalQuestionsExam: 40,
    imagePath: '/src/assets/images/track_data_sql_vector_1797327134247.jpg',
    shortDescription:
      'Core data concepts, relational databases on Azure SQL, non-relational storage in Cosmos DB, and modern analytics in Microsoft Fabric.',
    domains: [
      {
        id: 'dp900-d1',
        name: 'Describe core data concepts',
        weightPercent: 28,
        summary: 'Structured/semi-structured/unstructured data, OLTP vs OLAP, ETL vs ELT, and data roles (25–30%).',
      },
      {
        id: 'dp900-d2',
        name: 'Identify considerations for relational data on Azure',
        weightPercent: 24,
        summary: 'Normalization, primary/foreign keys, Azure SQL Database, Managed Instance, and PostgreSQL (20–25%).',
      },
      {
        id: 'dp900-d3',
        name: 'Describe considerations for working with non-relational data on Azure',
        weightPercent: 20,
        summary: 'Azure Blob Storage, ADLS Gen2, Azure Files, Table Storage, and Azure Cosmos DB APIs (15–20%).',
      },
      {
        id: 'dp900-d4',
        name: 'Describe an analytics workload on Azure',
        weightPercent: 28,
        summary: 'Batch vs streaming, Data Lakes, Microsoft Fabric OneLake, Synapse, and Power BI (25–30%).',
      },
    ],
    modules: [
      {
        id: 'dp900-m1',
        order: 1,
        title: 'Data Workloads, Roles & Relational SQL',
        description: 'Contrast transactional and analytical workloads and Azure SQL deployment models.',
        lessons: [
          {
            id: 'dp900-l1',
            title: 'OLTP vs OLAP, ETL vs ELT & Data Roles',
            durationMin: 12,
            domainId: 'dp900-d1',
            summary:
              'Differentiate high-concurrency transactional systems (OLTP) from aggregated analytical stores (OLAP), and clarify DBA, Data Engineer, and Data Analyst responsibilities.',
            keyConcepts: [
              'OLTP optimizes normalized fast writes/reads; OLAP optimizes denormalized star-schema aggregations',
              'ELT loads raw data into cloud lakes first, then transforms using scalable compute',
              'Streaming ingestion processes unbounded real-time events via Event Hubs or Kafka',
            ],
            examTip:
              'Data Engineers build ingestion pipelines; DBAs manage security, backups, and indexing; Data Analysts build Power BI visuals.',
          },
          {
            id: 'dp900-l2',
            title: 'Azure SQL Family & Open-Source Relational Services',
            durationMin: 15,
            domainId: 'dp900-d2',
            summary:
              'Choose between SQL Server on Azure VMs (IaaS), Azure SQL Managed Instance (lift-and-shift PaaS), and Azure SQL Database (cloud-native PaaS).',
            keyConcepts: [
              'SQL Database supports Serverless auto-pause and Hyperscale up to 100+ TB',
              'SQL Managed Instance gives near-100% SQL Server engine compatibility (CLR, SQL Agent, cross-DB queries)',
              'Indexes speed up SELECT queries at the cost of extra write overhead on INSERT/UPDATE',
            ],
            examTip:
              'Need SQL Server Agent and cross-database queries without managing the OS? Choose Azure SQL Managed Instance.',
            lab: {
              title: 'Relational DDL & Query Projection in T-SQL',
              language: 'sql',
              code: `CREATE TABLE dbo.Sensors (
    SensorId INT PRIMARY KEY,
    FacilityCode NVARCHAR(16) NOT NULL,
    InstalledAt DATETIME2 DEFAULT SYSUTCDATETIME()
);

SELECT FacilityCode, COUNT(*) AS ActiveSensors
FROM dbo.Sensors
GROUP BY FacilityCode
ORDER BY ActiveSensors DESC;`,
            },
          },
        ],
      },
      {
        id: 'dp900-m2',
        order: 2,
        title: 'Non-Relational Storage & Azure Cosmos DB',
        description: 'Select Blob, Files, Tables, and multi-model Cosmos DB consistency levels.',
        lessons: [
          {
            id: 'dp900-l3',
            title: 'Azure Storage Services & Hierarchical Namespace',
            durationMin: 12,
            domainId: 'dp900-d3',
            summary:
              'Understand Blob containers, Azure Data Lake Storage Gen2 (ADLS Gen2) atomic directory operations, and SMB/NFS Azure Files shares.',
            keyConcepts: [
              'ADLS Gen2 adds a Hierarchical Namespace on top of Blob Storage for analytics workloads',
              'Azure Files provides managed SMB/NFS file shares mountable across Windows/Linux VMs',
              'Block blobs store media/backups; Page blobs back VM VHD disks',
            ],
            examTip:
              'ADLS Gen2 enables POSIX ACLs and atomic directory renames critical for Spark and Databricks.',
          },
          {
            id: 'dp900-l4',
            title: 'Azure Cosmos DB Partitioning & APIs',
            durationMin: 14,
            domainId: 'dp900-d3',
            summary:
              'Design globally distributed NoSQL databases with NoSQL, MongoDB, Cassandra, Gremlin, and Table APIs.',
            keyConcepts: [
              'Partition key determines horizontal physical placement and throughput scaling (RU/s)',
              '5 consistency levels: Strong, Bounded Staleness, Session (default), Consistent Prefix, Eventual',
              'Gremlin API handles graph relationships; NoSQL API stores JSON documents',
            ],
            examTip:
              'Session consistency is the default in Cosmos DB and guarantees read-your-own-writes for a single client session.',
          },
        ],
      },
      {
        id: 'dp900-m3',
        order: 3,
        title: 'Modern Analytics, Microsoft Fabric & Power BI',
        description: 'Unify lakehouse ingestion, real-time analytics, and semantic reporting.',
        lessons: [
          {
            id: 'dp900-l5',
            title: 'Microsoft Fabric OneLake & Lakehouse Architecture',
            durationMin: 14,
            domainId: 'dp900-d4',
            summary:
              'Understand how Microsoft Fabric integrates Data Factory, Synapse Data Engineering, Data Warehouse, and OneLake Delta Parquet tables.',
            keyConcepts: [
              'OneLake provides a single SaaS multi-cloud data lake backed by open Delta Parquet format',
              'Direct Lake mode lets Power BI query OneLake Parquet files without import duplication',
              'Real-Time Intelligence processes streaming telemetry via Eventstream and KQL databases',
            ],
            examTip:
              'Delta Lake format brings ACID transactions and time-travel versioning to Parquet files in OneLake.',
          },
          {
            id: 'dp900-l6',
            title: 'Power BI Data Modeling & Visualizations',
            durationMin: 11,
            domainId: 'dp900-d4',
            summary:
              'Build star-schema semantic models and select appropriate chart types (Key Influencers, Matrix, Treemap, Line).',
            keyConcepts: [
              'Star schema connects a central Fact table (events/sales) to Dimension tables (date, product)',
              'Import mode caches data in memory; DirectQuery queries source live at visualization time',
              'Power BI Paginated Reports optimize pixel-perfect printable multi-page invoices',
            ],
            examTip:
              'Use a Star Schema (Fact + Dimensions) in Power BI for optimal VertiPaq compression and DAX speed.',
          },
        ],
      },
    ],
    questions: [
      {
        id: 'dp900-q1',
        domainId: 'dp900-d2',
        difficulty: 'Scenario',
        prompt:
          'A company is migrating an on-premises SQL Server application to Azure PaaS and requires SQL Server Agent jobs and cross-database queries with minimal code changes. Which option fits best?',
        options: [
          'Azure SQL Database (Single Database)',
          'Azure SQL Managed Instance',
          'Azure Table Storage',
          'Azure Cosmos DB for Gremlin',
        ],
        correctIndex: 1,
        explanation:
          'Azure SQL Managed Instance provides near-100% SQL Server engine compatibility including SQL Agent and cross-database queries.',
      },
      {
        id: 'dp900-q2',
        domainId: 'dp900-d3',
        difficulty: 'Standard',
        prompt:
          'Which Azure Cosmos DB consistency level is selected by default and guarantees that a client reads its own writes?',
        options: ['Strong', 'Bounded Staleness', 'Session', 'Eventual'],
        correctIndex: 2,
        explanation:
          'Session consistency is the default in Cosmos DB and ensures monotonic reads/writes and read-your-own-writes within a client session.',
      },
      {
        id: 'dp900-q3',
        domainId: 'dp900-d1',
        difficulty: 'Standard',
        prompt:
          'Which statement accurately distinguishes OLTP from OLAP workloads?',
        options: [
          'OLTP stores denormalized historical aggregates for BI dashboards',
          'OLTP handles high-concurrency, normalized transactional inserts and updates',
          'OLAP prohibits indexing and SQL queries',
          'OLAP cannot be stored in relational databases',
        ],
        correctIndex: 1,
        explanation:
          'Online Transaction Processing (OLTP) is optimized for fast, atomic, normalized reads and writes from operational apps.',
      },
      {
        id: 'dp900-q4',
        domainId: 'dp900-d3',
        difficulty: 'Standard',
        prompt:
          'What feature must be enabled when creating an Azure Storage account so it operates as Azure Data Lake Storage Gen2 with atomic directory renames?',
        options: [
          'Soft delete for blobs',
          'Hierarchical Namespace',
          'Static website hosting',
          'Page blob tiering',
        ],
        correctIndex: 1,
        explanation:
          'Enabling Hierarchical Namespace transforms flat object storage into a true directory-tree filesystem for ADLS Gen2.',
      },
      {
        id: 'dp900-q5',
        domainId: 'dp900-d4',
        difficulty: 'Standard',
        prompt:
          'In Microsoft Fabric, what open table format underpins OneLake Lakehouse and Data Warehouse storage?',
        options: ['CSV with GZIP', 'Delta Lake (Parquet)', 'XML Schema', 'SQLite WAL'],
        correctIndex: 1,
        explanation:
          'Microsoft Fabric standardizes on Delta Lake (Parquet) in OneLake so Spark, SQL, and Power BI Direct Lake share one copy of data.',
      },
      {
        id: 'dp900-q6',
        domainId: 'dp900-d4',
        difficulty: 'Standard',
        prompt:
          'Which Power BI storage mode lets visuals query large OneLake tables directly without importing a duplicate copy into memory?',
        options: ['Import Mode', 'Direct Lake', 'Push Dataset', 'CSV Snapshot'],
        correctIndex: 1,
        explanation:
          'Direct Lake loads Delta Parquet columns directly from OneLake into the Power BI engine on demand.',
      },
    ],
    flashcards: [
      {
        id: 'dp900-fc1',
        domainId: 'dp900-d1',
        front: 'ETL vs ELT',
        back: 'ETL transforms data on an intermediate server before loading; ELT loads raw data into scalable cloud storage first and transforms inside the lake/warehouse.',
        reference: 'DP-900 Domain 1',
      },
      {
        id: 'dp900-fc2',
        domainId: 'dp900-d2',
        front: 'Primary Key vs Foreign Key',
        back: 'Primary Key uniquely identifies each row in a table; Foreign Key references a Primary Key in another table to enforce referential integrity.',
        reference: 'DP-900 Domain 2',
      },
      {
        id: 'dp900-fc3',
        domainId: 'dp900-d3',
        front: 'Cosmos DB Gremlin API',
        back: 'Graph database API storing vertices (entities) and edges (relationships) for social networks, fraud detection, and recommendation engines.',
        reference: 'DP-900 Domain 3',
      },
      {
        id: 'dp900-fc4',
        domainId: 'dp900-d3',
        front: 'Azure Files vs Blob Storage',
        back: 'Azure Files provides mountable SMB/NFS file shares; Blob Storage provides REST-accessible object storage for unstructured files, media, and lakes.',
        reference: 'DP-900 Domain 3',
      },
      {
        id: 'dp900-fc5',
        domainId: 'dp900-d4',
        front: 'Star Schema in Analytics',
        back: 'A central Fact table containing numeric measurements surrounded by denormalized Dimension tables (Customer, Date, Region).',
        reference: 'DP-900 Domain 4',
      },
      {
        id: 'dp900-fc6',
        domainId: 'dp900-d4',
        front: 'Tumbling vs Hopping vs Sliding Windows',
        back: 'Tumbling = fixed non-overlapping; Hopping = fixed overlapping by hop size; Sliding = emits output only when events enter/exit window.',
        reference: 'DP-900 Domain 4',
      },
    ],
  },
];
