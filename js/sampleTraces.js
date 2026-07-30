/**
 * Standard OTel Generative AI Semantic Conventions Sample Traces
 */

export const SAMPLE_TRACES = [
  {
    id: 'trace-financial-react-001',
    name: 'Financial Analyst ReAct Agent',
    description: 'Multi-step financial analysis agent performing RAG vector search, metric computation, and sub-agent valuation check.',
    timestamp: new Date().toISOString(),
    resource: {
      attributes: {
        'service.name': 'fin-agent-runtime',
        'service.version': '2.4.0',
        'deployment.environment': 'production'
      }
    },
    spans: [
      {
        traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
        spanId: '0000000000000001',
        parentSpanId: null,
        name: 'agent.execution: FinancialAnalyst',
        kind: 'SPAN_KIND_INTERNAL',
        startTimeUnixNano: '1785420000000000000',
        endTimeUnixNano: '1785420004850000000',
        attributes: {
          'gen_ai.system': 'custom_react_agent',
          'gen_ai.agent.name': 'FinancialAnalystPro',
          'gen_ai.agent.step_count': 4,
          'user.id': 'analyst_usr_9921',
          'gen_ai.prompt.user': 'Analyze NVDA Q3 financial health, revenue growth, and perform a DCF valuation check.'
        },
        status: { code: 'STATUS_CODE_OK' }
      },
      {
        traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
        spanId: '0000000000000002',
        parentSpanId: '0000000000000001',
        name: 'agent.step: 1_thought_and_rag',
        kind: 'SPAN_KIND_INTERNAL',
        startTimeUnixNano: '1785420000100000000',
        endTimeUnixNano: '1785420001200000000',
        attributes: {
          'gen_ai.agent.step': 'thought',
          'gen_ai.thought': 'I need to retrieve the latest NVDA 10-Q filing documents from the vector index before computing metrics.'
        },
        status: { code: 'STATUS_CODE_OK' }
      },
      {
        traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
        spanId: '0000000000000003',
        parentSpanId: '0000000000000002',
        name: 'vector_db.search: pinecone',
        kind: 'SPAN_KIND_CLIENT',
        startTimeUnixNano: '1785420000250000000',
        endTimeUnixNano: '1785420000950000000',
        attributes: {
          'db.system': 'pinecone',
          'db.operation': 'query',
          'db.collection': 'sec-filings-2026',
          'vector_db.top_k': 5,
          'vector_db.score_threshold': 0.88
        },
        status: { code: 'STATUS_CODE_OK' }
      },
      {
        traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
        spanId: '0000000000000004',
        parentSpanId: '0000000000000001',
        name: 'gen_ai.choice: llm_call_1',
        kind: 'SPAN_KIND_CLIENT',
        startTimeUnixNano: '1785420001250000000',
        endTimeUnixNano: '1785420002600000000',
        attributes: {
          'gen_ai.system': 'openai',
          'gen_ai.request.model': 'gpt-4o',
          'gen_ai.response.model': 'gpt-4o-2024-08-06',
          'gen_ai.usage.input_tokens': 1420,
          'gen_ai.usage.output_tokens': 380,
          'gen_ai.request.temperature': 0.2,
          'gen_ai.completion': 'Based on the retrieved 10-Q filing, NVDA quarterly revenue was $35.1B (+94% YoY). Next step: Invoke dcf_valuation_calculator tool.'
        },
        status: { code: 'STATUS_CODE_OK' }
      },
      {
        traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
        spanId: '0000000000000005',
        parentSpanId: '0000000000000001',
        name: 'tool.execute: dcf_valuation_calculator',
        kind: 'SPAN_KIND_INTERNAL',
        startTimeUnixNano: '1785420002650000000',
        endTimeUnixNano: '1785420003400000000',
        attributes: {
          'tool.name': 'dcf_valuation_calculator',
          'tool.parameters': JSON.stringify({ ticker: 'NVDA', wacc: 0.095, terminal_growth: 0.04, user_email: 'analyst@bloomberg.net' }),
          'tool.result': JSON.stringify({ intrinsic_value_per_share: 148.50, current_price: 135.20, upside_pct: 9.8 })
        },
        status: { code: 'STATUS_CODE_OK' }
      },
      {
        traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
        spanId: '0000000000000006',
        parentSpanId: '0000000000000001',
        name: 'sub_agent.spawn: RiskValidatorAgent',
        kind: 'SPAN_KIND_INTERNAL',
        startTimeUnixNano: '1785420003450000000',
        endTimeUnixNano: '1785420004300000000',
        attributes: {
          'gen_ai.system': 'anthropic',
          'gen_ai.request.model': 'claude-3-5-sonnet',
          'gen_ai.usage.input_tokens': 850,
          'gen_ai.usage.output_tokens': 210,
          'gen_ai.agent.sub_agent': 'RiskValidatorAgent',
          'gen_ai.completion': 'Risk evaluation completed: Low debt leverage ratio (0.15), supply chain dependency concentration risk highlighted.'
        },
        status: { code: 'STATUS_CODE_OK' }
      },
      {
        traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
        spanId: '0000000000000007',
        parentSpanId: '0000000000000001',
        name: 'gen_ai.choice: final_synthesis',
        kind: 'SPAN_KIND_CLIENT',
        startTimeUnixNano: '1785420004350000000',
        endTimeUnixNano: '1785420004840000000',
        attributes: {
          'gen_ai.system': 'openai',
          'gen_ai.request.model': 'gpt-4o',
          'gen_ai.usage.input_tokens': 2150,
          'gen_ai.usage.output_tokens': 540,
          'gen_ai.completion': 'NVDA displays robust Q3 financial health with revenue reaching $35.1B (+94% YoY). DCF intrinsic valuation indicates $148.50 per share (+9.8% upside).'
        },
        status: { code: 'STATUS_CODE_OK' }
      }
    ]
  },
  {
    id: 'trace-coder-agent-002',
    name: 'Autonomous Code Refactoring Agent',
    description: 'Multi-step coding loop with code parsing, DeepSeek R1 reasoning, test execution, and automatic error handling.',
    timestamp: new Date().toISOString(),
    resource: {
      attributes: {
        'service.name': 'dev-agent-backend',
        'service.version': '1.1.0',
        'deployment.environment': 'staging'
      }
    },
    spans: [
      {
        traceId: '9a7c3b21101928374650192837465012',
        spanId: '1000000000000001',
        parentSpanId: null,
        name: 'agent.execution: CodeRefactorBot',
        kind: 'SPAN_KIND_INTERNAL',
        startTimeUnixNano: '1785421000000000000',
        endTimeUnixNano: '1785421006500000000',
        attributes: {
          'gen_ai.system': 'deepseek',
          'gen_ai.agent.name': 'CodeRefactorBot',
          'gen_ai.prompt.user': 'Fix memory leak in AsyncWorkerQueue and refactor locks.'
        },
        status: { code: 'STATUS_CODE_OK' }
      },
      {
        traceId: '9a7c3b21101928374650192837465012',
        spanId: '1000000000000002',
        parentSpanId: '1000000000000001',
        name: 'gen_ai.choice: deepseek_r1_reasoning',
        kind: 'SPAN_KIND_CLIENT',
        startTimeUnixNano: '1785421000100000000',
        endTimeUnixNano: '1785421003200000000',
        attributes: {
          'gen_ai.system': 'deepseek',
          'gen_ai.request.model': 'deepseek-r1',
          'gen_ai.usage.input_tokens': 3200,
          'gen_ai.usage.output_tokens': 1400,
          'gen_ai.reasoning_content': 'Analyzing queue lock contention. Discovered cyclic reference in listener callback holding reference to worker task.',
          'gen_ai.completion': 'Proposed fix: Replace direct strong callback reference with WeakRef and implement explicit cleanup on task completion.'
        },
        status: { code: 'STATUS_CODE_OK' }
      },
      {
        traceId: '9a7c3b21101928374650192837465012',
        spanId: '1000000000000003',
        parentSpanId: '1000000000000001',
        name: 'tool.execute: run_pytest',
        kind: 'SPAN_KIND_INTERNAL',
        startTimeUnixNano: '1785421003300000000',
        endTimeUnixNano: '1785421005800000000',
        attributes: {
          'tool.name': 'run_pytest',
          'tool.parameters': JSON.stringify({ test_suite: 'tests/test_async_queue.py', flags: '-v' }),
          'tool.result': JSON.stringify({ passed: 14, failed: 0, duration_seconds: 2.45 })
        },
        status: { code: 'STATUS_CODE_OK' }
      }
    ]
  },
  {
    id: 'trace-customer-support-003',
    name: 'Customer Support Refund Agent',
    description: 'E-commerce support agent verifying identity, looking up order status, and invoking payment gateway API with error handling.',
    timestamp: new Date().toISOString(),
    resource: {
      attributes: {
        'service.name': 'support-agent-core',
        'service.version': '3.0.2',
        'deployment.environment': 'production'
      }
    },
    spans: [
      {
        traceId: 'ee221199887766554433221100998877',
        spanId: '2000000000000001',
        parentSpanId: null,
        name: 'agent.execution: SupportRefundAgent',
        kind: 'SPAN_KIND_INTERNAL',
        startTimeUnixNano: '1785422000000000000',
        endTimeUnixNano: '1785422003100000000',
        attributes: {
          'gen_ai.system': 'anthropic',
          'gen_ai.agent.name': 'SupportRefundAgent',
          'gen_ai.prompt.user': 'Customer request refund for Order #ORD-88192. User email: customer@example.com, IP: 192.168.1.50'
        },
        status: { code: 'STATUS_CODE_OK' }
      },
      {
        traceId: 'ee221199887766554433221100998877',
        spanId: '2000000000000002',
        parentSpanId: '2000000000000001',
        name: 'tool.execute: verify_customer_identity',
        kind: 'SPAN_KIND_INTERNAL',
        startTimeUnixNano: '1785422000100000000',
        endTimeUnixNano: '1785422000800000000',
        attributes: {
          'tool.name': 'verify_customer_identity',
          'tool.parameters': JSON.stringify({ email: 'customer@example.com', api_key: 'sk-prod-live-992182048' }),
          'tool.result': JSON.stringify({ verified: true, tier: 'VIP', account_id: 'acc_7718' })
        },
        status: { code: 'STATUS_CODE_OK' }
      },
      {
        traceId: 'ee221199887766554433221100998877',
        spanId: '2000000000000003',
        parentSpanId: '2000000000000001',
        name: 'gen_ai.choice: claude_refund_policy_check',
        kind: 'SPAN_KIND_CLIENT',
        startTimeUnixNano: '1785422000850000000',
        endTimeUnixNano: '1785422002100000000',
        attributes: {
          'gen_ai.system': 'anthropic',
          'gen_ai.request.model': 'claude-3-5-sonnet',
          'gen_ai.usage.input_tokens': 920,
          'gen_ai.usage.output_tokens': 160,
          'gen_ai.completion': 'Identity verified. Order #ORD-88192 is within the 30-day refund window ($129.99). Proceeding to issue Stripe refund.'
        },
        status: { code: 'STATUS_CODE_OK' }
      },
      {
        traceId: 'ee221199887766554433221100998877',
        spanId: '2000000000000004',
        parentSpanId: '2000000000000001',
        name: 'tool.execute: stripe_refund_api',
        kind: 'SPAN_KIND_INTERNAL',
        startTimeUnixNano: '1785422002150000000',
        endTimeUnixNano: '1785422003050000000',
        attributes: {
          'tool.name': 'stripe_refund_api',
          'tool.parameters': JSON.stringify({ order_id: 'ORD-88192', amount_cents: 12999 }),
          'tool.result': JSON.stringify({ status: 'succeeded', refund_id: 're_3Mv...' })
        },
        status: { code: 'STATUS_CODE_OK' }
      }
    ]
  }
];
