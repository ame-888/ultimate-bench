import type { Article } from '../articleTypes';

export const hardwareArticles: readonly Article[] = [
    {
        slug: 'memory-bandwidth-versus-flops-in-llm-inference',
        title: 'Memory bandwidth versus FLOPs in LLM inference',
        description:
            'Why prompt prefill saturates tensor cores while autoregressive token generation stalls on HBM bandwidth, and how arithmetic intensity guides hardware sizing.',
        category: 'Hardware & Inference Systems',
        tags: ['inference', 'memory-bandwidth', 'roofline', 'gpu-architecture'],
        date: '2026-11-28',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'Two phases with opposite hardware bottlenecks',
                paragraphs: [
                    'Large language model serving executes two distinct computational phases that stress completely different parts of an accelerator. During prompt prefill, the engine ingests the entire input sequence in parallel, turning linear projections into dense matrix-matrix multiplications. Because every model weight loaded from high-bandwidth memory is reused across hundreds or thousands of input tokens, tensor cores stay heavily occupied and latency scales primarily with peak floating-point throughput.',
                    'Autoregressive decoding flips that profile immediately. Once the first token appears, the model generates one token per step for each active request, conditioning on the cached keys and values of prior positions. At batch size one, each linear layer becomes a matrix-vector multiplication: the GPU must stream every parameter of the network out of HBM just to perform two floating-point operations—one multiply and one accumulate—per weight. The arithmetic units finish almost instantaneously and spend most of the step waiting on memory controllers.',
                ],
            },
            {
                heading: 'Reading the roofline and ridge point',
                paragraphs: [
                    'The roofline model captures this boundary through arithmetic intensity, defined as floating-point operations performed per byte transferred from off-chip memory. Every accelerator has a ridge point equal to its peak compute rate divided by its sustained memory bandwidth. Workloads below the ridge point are memory-bandwidth bound; workloads above it are compute bound.',
                    'Consider a data-center GPU delivering roughly 990 TFLOP/s of dense FP16 tensor compute and 3.35 TB/s of HBM3 bandwidth. Its ridge point sits near 295 FLOPs per byte. Because an FP16 parameter occupies two bytes, reading weights for a single token yields an arithmetic intensity of roughly one FLOP per byte—nearly three hundred times below compute saturation. Until batch concurrency grows large enough to reuse each loaded weight across roughly 150 to 300 tokens, adding raw TFLOPs barely moves per-token generation latency.',
                ],
            },
            {
                heading: 'Why weight quantization accelerates decode more than prefill',
                paragraphs: [
                    'Lowering weight precision from 16-bit floating point to 8-bit or 4-bit integers directly shrinks the number of bytes fetched from HBM on every decode step. For a 70-billion-parameter dense model, moving from BF16 at roughly 140 GB to INT4 at roughly 35 GB cuts memory traffic by nearly a factor of four, translating almost linearly into higher single-stream tokens per second on the same GPU.',
                    'During prompt prefill, weight-only quantization behaves differently. When prefill is already compute bound, unpacking INT4 weights back into FP16 registers adds dequantization instructions without increasing tensor core throughput. Prefill speeds up meaningfully when both weights and activations use a format with native low-precision matrix instructions, such as FP8 tensor cores, rather than software-unpacked weight-only schemes.',
                ],
            },
            {
                heading: 'Amortizing weight reads with batching and disaggregation',
                paragraphs: [
                    'Serving engines raise decode arithmetic intensity by grouping concurrent requests into larger batches so each weight matrix loaded from HBM computes logits for dozens of sequences at once. Throughput rises until either the batch reaches the compute ridge point or KV cache reads grow so large that attention memory traffic overtakes weight traffic—a common crossover on long-context workloads.',
                    'Mixing massive prompt prefills and interactive decode steps inside the same forward pass creates severe jitter because a single compute-heavy prefill stalls every waiting user stream. Production stacks mitigate this through chunked prefill, which slices long prompts into small bounded pieces, or through prefill-decode disaggregation, which routes prompt ingestion to compute-dense nodes and transfers the resulting KV cache to bandwidth-optimized decode pools.',
                ],
            },
            {
                heading: 'Matching silicon specs to real traffic profiles',
                paragraphs: [
                    'Hardware selection starts with your workload ratio between input tokens, output tokens, and target concurrency. Interactive coding assistants and chat interfaces with strict inter-token latency budgets benefit most from aggregate HBM bandwidth, smaller active parameter counts, and aggressive weight compression. High-volume document extraction, reranking, and offline batch summarization spend far more cycles in prefill and reward peak low-precision FLOPs.',
                    'Before committing to an instance family, benchmark both time-to-first-token and inter-token latency across realistic prompt lengths and request concurrency rather than relying on peak theoretical TFLOPs from a spec sheet. The bottleneck shifts as traffic grows, and the cheapest GPU per million tokens at steady batch saturation is rarely the fastest GPU for a lone interactive session.',
                ],
            },
        ],
    },
    {
        slug: 'speculative-decoding-and-lossless-inference-acceleration',
        title: 'Speculative decoding and lossless inference acceleration',
        description:
            'How draft-and-verify decoding converts idle GPU compute into faster token generation while mathematically preserving the target model output distribution.',
        category: 'Hardware & Inference Systems',
        tags: ['speculative-decoding', 'latency', 'sampling', 'inference'],
        date: '2026-11-20',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'Converting idle tensor cores into lower latency',
                paragraphs: [
                    'Autoregressive decoding at low batch sizes leaves modern GPUs overwhelmingly underutilized because streaming weights from HBM takes far longer than executing the arithmetic. Crucially, verifying a short sequence of five or eight candidate tokens in a single parallel forward pass of the target model moves the exact same model weights once and therefore takes almost the same wall-clock time as generating a single token.',
                    'Speculative decoding exploits that gap by decoupling easy token prediction from full verification. A lightweight drafting mechanism proposes a short burst of K candidate tokens quickly, and the large target model scores all K candidates plus one extra position in a single batched pass. Whenever the target model agrees with the draft, the engine advances multiple tokens for the memory cost of one step.',
                ],
            },
            {
                heading: 'Rejection sampling and the residual distribution',
                paragraphs: [
                    'Keeping speculative decoding lossless requires a strict stochastic verification step rather than naive top-one matching. For each drafted token x proposed with draft probability q(x), the target model computes its own exact probability p(x). If p(x) is greater than or equal to q(x), the token is accepted unconditionally. If p(x) is smaller than q(x), the verifier accepts x with probability p(x) / q(x).',
                    'At the first rejected position, all later drafted tokens in that window are discarded because they were conditioned on an unaccepted prefix. Instead of wasting the forward pass, the engine immediately draws a replacement token from the normalized residual distribution proportional to max(0, p - q). If all K drafted tokens pass verification, the verifier also emits the bonus token already computed at position K + 1, guaranteeing between one and K + 1 valid tokens every cycle.',
                ],
            },
            {
                heading: 'Why exact target probabilities remain unchanged',
                paragraphs: [
                    'The acceptance rule and residual correction cancel out every bias introduced by the drafter. When the draft model overestimates a token relative to the target, rejection trims its acceptance probability down to p(x) exactly; when the draft underestimates a token, the missing probability mass flows directly into the residual distribution max(0, p - q) sampled upon a rejection.',
                    'Summing both paths shows that every token emitted at every position follows the unmodified target distribution p exactly. At temperature zero, the rule reduces cleanly to matching greedy argmax tokens until the first mismatch, where the target model supplies its own argmax token. Unlike quantization, pruning, or early-exit approximations, speculative decoding imposes zero quality loss.',
                ],
            },
            {
                heading: 'Drafting architectures and workload acceptance rates',
                paragraphs: [
                    'Teams choose among several drafting designs based on memory budget and deployment simplicity. Classic two-model speculation pairs a large target model with a smaller sibling sharing the exact same tokenizer. Newer single-model approaches avoid managing two separate checkpoints: multi-head adapters such as Medusa predict several future positions from the final hidden state, EAGLE feeds target feature embeddings into a tiny autoregressive head, and n-gram or prompt-lookup drafters copy matching spans straight from the input prompt without neural compute.',
                    'Effective speedup depends on mean accepted tokens per step minus the wall-clock cost of drafting. Code editing, structured JSON generation, document summarization, and retrieval-grounded answers routinely achieve high acceptance lengths because syntax and copied phrases are highly predictable. Open-ended brainstorming or terse multilingual translation produces lower acceptance rates and smaller net gains.',
                ],
            },
            {
                heading: 'When high concurrency erases speculative gains',
                paragraphs: [
                    'Speculative decoding works because spare compute is nearly free in the bandwidth-bound regime. As serving concurrency climbs and active batches approach the GPU roofline ridge point, verifying K extra candidate tokens per request consumes real tensor core cycles and inflates KV cache traffic. Beyond that crossover, speculation can lower aggregate server throughput even if individual requests finish slightly faster.',
                    'Well-engineered serving engines address this with dynamic speculation controllers that monitor active batch size and recent acceptance rates in real time. Under light traffic, the scheduler drafts aggressively to deliver snappy streaming latency; as queues deepen, it trims draft length K downward and disables speculation altogether at saturation so compute goes exclusively toward verified tokens.',
                ],
            },
        ],
    },
    {
        slug: 'continuous-batching-and-paged-attention-in-serving-engines',
        title: 'Continuous batching and PagedAttention in serving engines',
        description:
            'How iteration-level scheduling and virtualized KV cache blocks eliminate padding waste and memory fragmentation in high-concurrency LLM serving.',
        category: 'Hardware & Inference Systems',
        tags: ['batching', 'paged-attention', 'kv-cache', 'serving'],
        date: '2026-11-09',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'Why static batching leaves accelerators half empty',
                paragraphs: [
                    'Early inference servers inherited batching semantics from image classification and embedding models: collect a fixed group of requests, pad every input to the length of the longest sequence, execute until every item finishes, and return the batch together. That design breaks down badly for autoregressive generation because response lengths span two orders of magnitude within the same traffic stream.',
                    'When one prompt generates 40 tokens and a neighbor in the same batch generates 1,800 tokens, the shorter sequence holds its GPU memory slot hostage for more than 1,700 wasted steps while newly arrived requests wait outside the batch. Meanwhile, padding tokens consume compute in dense matrix operations and inflate KV cache footprints with empty placeholders.',
                ],
            },
            {
                heading: 'Iteration-level scheduling and ragged execution',
                paragraphs: [
                    'Continuous batching—also called in-flight or iteration-level batching—moves scheduling decisions from request boundaries down to individual decode steps. After every forward pass, the scheduler inspects active sequences: any request that emits an end-of-sequence token or reaches its generation cap exits immediately, freeing its slot for a queued request on the very next iteration.',
                    'To avoid padding waste across sequences of different lengths, modern serving runtimes pack active tokens contiguously into flattened ragged tensors and pass offset metadata into attention kernels. Linear projections run over pure active tokens with zero filler, while attention kernels use sequence boundary tables to keep each request isolated. Together, iteration-level scheduling and ragged packing routinely lift throughput severalfold under mixed-length traffic.',
                ],
            },
            {
                heading: 'How contiguous KV buffers cause severe VRAM fragmentation',
                paragraphs: [
                    'Even with continuous batching, naive GPU memory management caps how many concurrent requests fit in VRAM. Because the engine cannot predict how many tokens a generation will produce, contiguous allocators must reserve a single unbroken buffer sized to the maximum allowed sequence length for every admitted request.',
                    'That over-reservation creates two layers of waste. Internal fragmentation locks away gigabytes of unused memory for short replies that never approach the context limit, while external fragmentation scatters free gaps between active allocations so new requests fail to fit even when total free memory looks adequate. In practice, static contiguous KV caches often leave more than half of allocated cache memory unused, directly throttling batch concurrency.',
                ],
            },
            {
                heading: 'Virtualizing KV memory with PagedAttention',
                paragraphs: [
                    'PagedAttention borrows the paging abstraction from operating systems to decouple logical token order from physical GPU memory layout. Instead of reserving one massive contiguous tensor per sequence, the allocator divides KV cache VRAM into uniform fixed-size blocks—typically holding 16 or 32 tokens each—and maintains a lightweight block table mapping each sequence’s logical positions to non-contiguous physical block addresses.',
                    'Blocks are claimed lazily as generation progresses, shrinking internal memory waste to at most a single partially filled trailing block per sequence and eliminating external fragmentation completely. Because block tables are indirection pointers, multiple requests sharing an identical system prompt, few-shot prefix, or parallel sampling branch can point to the exact same physical KV blocks with copy-on-write semantics, multiplying effective cache capacity without duplicating bytes.',
                ],
            },
            {
                heading: 'Balancing scheduler policies under heavy load',
                paragraphs: [
                    'Pairing continuous batching with paged KV pools turns serving performance into a scheduling problem. When a wave of long-context prompts arrives, running an entire 32,000-token prefill uninterrupted freezes inter-token latency for every ongoing decode stream. Chunked prefill solves this by metering prompt ingestion into fixed token budgets—such as 512 or 2,048 tokens per step—interleaved with active decodes so latency stays predictable.',
                    'Engines also need clear preemption policies when concurrent generations grow faster than free KV blocks allow. Under memory pressure, the scheduler pauses the lowest-priority or newest sequence and either swaps its KV blocks over PCIe to host RAM or evicts them for later recomputation. Tuning chunk sizes, admission limits, and swap thresholds against real prompt distributions determines whether a cluster degrades gracefully or suffers tail-latency collapse during bursts.',
                ],
            },
        ],
    },
    {
        slug: 'gpu-interconnects-nvlink-and-tensor-parallelism-basics',
        title: 'GPU interconnects, NVLink, and tensor parallelism basics',
        description:
            'How multi-GPU serving splits transformer weights across accelerators, why all-reduce collectives dominate latency, and where PCIe falls short of NVLink.',
        category: 'Hardware & Inference Systems',
        tags: ['tensor-parallelism', 'nvlink', 'multi-gpu', 'interconnects'],
        date: '2026-10-29',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'Why serving outgrows a single accelerator',
                paragraphs: [
                    'Multi-GPU inference becomes mandatory for two distinct operational reasons: capacity and latency. Capacity is straightforward—a dense model whose weights plus target KV cache exceed 80 GB or 141 GB simply cannot reside on a single accelerator without aggressive quantization. Latency is subtler: even when a quantized model fits onto one GPU, splitting its weights across four devices quadruples aggregate HBM bandwidth, cutting single-request decode latency when memory bandwidth is the bottleneck.',
                    'Engineers distribute inference across devices using three primary strategies. Data parallelism duplicates the full model onto independent GPUs to scale total request throughput with zero inter-GPU synchronization. Pipeline parallelism assigns contiguous ranges of transformer layers to different GPUs sequentially. Tensor parallelism slices individual weight matrices across GPUs so every accelerator collaborates on every single layer.',
                ],
            },
            {
                heading: 'Megatron-style sharding and minimizing synchronization',
                paragraphs: [
                    'Naively splitting every matrix multiply across GPUs would trigger an expensive cross-device sum after each linear projection. Standard transformer inference avoids that overhead using Megatron-style column-and-row sharding. Within each multi-layer perceptron block, the first linear layer is split column-wise so each GPU computes a subset of hidden channels independently and applies the elementwise activation locally with no communication.',
                    'The second linear projection is split row-wise across matching input slices, producing partial output vectors on every GPU that are summed via a single all-reduce collective. Self-attention follows the exact same paired structure: attention heads are partitioned across GPUs during QKV projection and attention scoring, followed by a row-parallel output projection and one all-reduce. Each transformer layer therefore requires exactly two blocking all-reduce synchronizations.',
                ],
            },
            {
                heading: 'Why interconnect fabric dictates scaling efficiency',
                paragraphs: [
                    'Two all-reduces per layer accumulate rapidly. An 80-layer model running tensor parallelism executes 160 synchronous collective operations for every generated token. During low-batch interactive decode, each message is small—often tens of kilobytes to a few megabytes—so link setup latency and hop count hurt just as much as peak bandwidth.',
                    'Direct high-speed fabrics such as NVLink paired with NVSwitch give every GPU inside an eight-card node hundreds of gigabytes per second of bidirectional all-to-all bandwidth with microsecond-scale latency. On PCIe-only servers lacking direct peer bridges, collectives must traverse slower PCIe switches or cross host CPU root complexes, turning 160 sync barriers into a severe latency floor where four-way or eight-way tensor parallelism can actually run slower than two-way.',
                ],
            },
            {
                heading: 'Comparing tensor, pipeline, and expert parallelism',
                paragraphs: [
                    'Tensor parallelism shines inside a single NVLink domain (typically two, four, or eight GPUs) because it directly lowers per-token latency. Crossing Ethernet or InfiniBand links between separate servers adds network serialization and latency that quickly wipes out tensor-parallel gains during autoregressive decode.',
                    'When a model must span multiple nodes, pipeline parallelism is far friendlier to the network because GPUs exchange activations once per stage boundary rather than twice per layer, though it does not speed up single-request decode and requires high concurrency to hide pipeline bubbles. Sparse Mixture-of-Experts models introduce expert parallelism, placing distinct experts on separate GPUs and using all-to-all collectives to route tokens—an approach whose efficiency hinges on balanced expert utilization and fast peer fabrics.',
                ],
            },
            {
                heading: 'Topology checks before deploying multi-GPU shards',
                paragraphs: [
                    'Never assume that renting an eight-GPU instance guarantees flat interconnect performance. Inspect the physical device topology before sizing tensor-parallel degree: verify whether NVLink links are active across all GPUs, check PCIe switch groupings and NUMA affinity, and confirm that peer-to-peer DMA and custom low-latency all-reduce kernels are enabled in your serving runtime.',
                    'A common production rule is to keep tensor parallelism as narrow as your latency SLO and VRAM footprint permit, then scale fleet capacity horizontally via independent data-parallel replicas. Using two four-GPU replicas instead of one eight-GPU tensor-parallel deployment cuts collective overhead, reduces blast radius during hardware faults, and almost always delivers higher tokens per dollar.',
                ],
            },
        ],
    },
    {
        slug: 'on-device-and-edge-ai-inference-constraints',
        title: 'On-device and edge AI inference constraints',
        description:
            'Engineering tradeoffs for local AI on phones, laptops, and embedded SoCs: unified memory bandwidth, thermal throttling, NPU quantization, and battery draw.',
        category: 'Hardware & Inference Systems',
        tags: ['edge-ai', 'on-device', 'npu', 'quantization'],
        date: '2026-10-17',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'Unified memory as both an advantage and a ceiling',
                paragraphs: [
                    'Phones, tablets, and unified-memory laptops share one LPDDR memory pool across CPU cores, integrated GPUs, and neural processing units. That architecture eliminates PCIe transfers between host RAM and accelerator memory and lets compact consumer devices load multi-gigabyte models that would never fit on discrete low-power GPUs.',
                    'The trade-off is raw bandwidth and contention. Smartphone LPDDR5X subsystems typically deliver 50 to 85 GB/s, while high-end unified-memory laptops reach 150 to 500 GB/s—still far below multi-terabyte data-center HBM. Worse, local inference shares that bus with the operating system, display compositor, camera ISP, and audio pipelines. Because autoregressive decoding is bandwidth bound, a 4-bit model occupying 4 GB of weights on a 68 GB/s phone bus faces a hard physical speed limit well under 17 tokens per second before accounting for KV cache reads or OS contention.',
                ],
            },
            {
                heading: 'Thermal envelopes separate burst from sustained speed',
                paragraphs: [
                    'Handheld hardware and fanless laptops operate under strict passive dissipation budgets—often 3 to 6 watts sustained on a smartphone—even though the silicon can draw twice that power for brief bursts. Cold benchmarks that run a single short prompt right after launch measure peak turbo clocks rather than real user experience.',
                    'Over multi-turn conversations, long document summarization, or continuous multimodal camera streams, die and chassis temperatures climb rapidly, triggering dynamic voltage and frequency scaling that throttles NPU, GPU, and memory clocks. Reliable edge evaluation requires running workloads through a thermal soak of several minutes while logging skin temperature, power draw in milliwatts, and sustained inter-token latency.',
                    'Battery budgets tighten the constraint further. Sustaining a five-watt inference draw for thirty minutes consumes 2.5 watt-hours—roughly 15% of a typical smartphone battery—before counting display backlight or cellular radios. Background features such as local photo indexing or inbox summarization therefore schedule work in short bursts or defer heavy prefill passes until the handset is plugged into wall power.',
                ],
            },
            {
                heading: 'NPU compiler realities and quantization sensitivity',
                paragraphs: [
                    'Dedicated neural processing units achieve substantially better tokens per joule than mobile GPUs, making them essential for battery preservation. However, NPUs typically favor static tensor shapes, fused integer kernels, and narrow sets of supported operators. Dynamic sequence lengths, unusual rotary embeddings, or unsupported activation functions force graph partitions that fall back to CPU or GPU, incurring layout conversions and memory copies that erase the efficiency gain.',
                    'Integer quantization adds numerical fragility. While 4-bit weight compression is routine on edge devices, quantizing activations down to INT8 or INT4 exposes outlier channels and degrades softmax stability across long contexts. Practical deployments rely on calibration-aware mixed precision—such as 4-bit weights with 16-bit or carefully scaled 8-bit activations—and pre-compiled bucketed sequence lengths to keep the entire transformer inside the NPU.',
                ],
            },
            {
                heading: 'Memory residency, cold loads, and OS eviction',
                paragraphs: [
                    'Holding a 3 GB model permanently in mobile RAM conflicts with foreground applications and invites aggressive operating-system memory killers. Mapping quantized weights from flash storage with memory-mapped files speeds startup and lets the OS reclaim clean pages under pressure, yet forcing decode steps to page weights back from flash destroys responsiveness and spikes storage power consumption.',
                    'Production edge apps therefore budget total residency tightly: they restrict maximum local context windows, quantize KV caches to 8-bit or 4-bit formats, share one base model across multiple lightweight LoRA adapters for different features, and release model buffers promptly during idle periods while keeping startup warm paths lean.',
                ],
            },
            {
                heading: 'Designing explicit edge-to-cloud escalation paths',
                paragraphs: [
                    'Local inference excels where privacy, offline availability, zero marginal API cost, or sub-100-millisecond trigger latency matter most—such as speech wake detection, local transcription, smart reply suggestions, PII redaction, and structured intent routing. Pushing frontier reasoning or massive multi-document synthesis onto a battery-powered SoC rarely serves the user well.',
                    'Durable product architectures combine compact on-device models with deterministic routing rules to remote servers. Escalate based on measurable boundaries—input token count, requested tool complexity, battery level, or thermal state—and communicate clearly when a request stays local versus when it leaves the device.',
                ],
            },
        ],
    },
    {
        slug: 'gpu-vram-sizing-for-weights-activations-and-kv-cache',
        title: 'GPU VRAM sizing for weights, activations, and KV cache',
        description:
            'A concrete capacity planning breakdown for LLM GPU memory: calculating weight footprints, concurrent KV cache growth, activation peaks, and runtime headroom.',
        category: 'Hardware & Inference Systems',
        tags: ['vram', 'kv-cache', 'capacity-planning', 'gpu-memory'],
        date: '2026-10-06',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'Why weight size alone underestimates GPU memory',
                paragraphs: [
                    'The most common capacity planning mistake in LLM deployment is multiplying parameter count by bytes per weight and treating the remainder of VRAM as free margin. A 70-billion-parameter model stored in BF16 occupies roughly 140 GB across two 80 GB GPUs, leaving 20 GB total—10 GB per device—on paper. Under real serving traffic, that margin vanishes almost immediately.',
                    'Total VRAM occupancy is the sum of four competing pools: static model weights, per-sequence KV caches that grow linearly with active tokens, transient activation buffers during prefill and matrix multiplies, and fixed runtime overhead from CUDA contexts, communication buffers, and captured execution graphs. Sizing hardware accurately requires budgeting every pool explicitly before launching production traffic.',
                ],
            },
            {
                heading: 'Exact KV cache math per token and per request',
                paragraphs: [
                    'Every cached token stores one key vector and one value vector across every transformer layer. The exact memory per token is 2 * num_layers * num_kv_heads * head_dim * bytes_per_element. Architecture choices matter enormously here: Grouped-Query Attention (GQA) reduces num_kv_heads by a factor of four to eight compared with classic Multi-Head Attention, shrinking KV footprints dramatically.',
                    'Work through a concrete example for an 80-layer model using GQA with 8 KV heads, head dimension 128, and FP16 cache precision (2 bytes): each token requires 2 * 80 * 8 * 128 * 2 = 327,680 bytes, or 320 KiB per token. One 32,768-token context consumes 10 GiB of KV cache by itself. Serving 20 concurrent requests averaging 8,192 tokens each demands 50 GiB of KV memory on top of the model weights—forcing either more GPUs, weight quantization, or tighter concurrency caps.',
                ],
            },
            {
                heading: 'Activation spikes, CUDA graphs, and runtime workspaces',
                paragraphs: [
                    'Intermediate activations peak during prompt prefill when thousands of tokens pass through MLP projections and normalization layers together. FlashAttention avoids materializing the quadratic N * N attention matrix in HBM, keeping attention memory linear in sequence length, yet large unchunked prefills still allocate multi-gigabyte temporary tensors for hidden states and logit projections.',
                    'Fixed framework allocations add another quiet tax. Each GPU reserves roughly 1 to 2 GB for CUDA driver contexts and allocator metadata, plus workspaces for cuBLAS, FlashInfer, and NCCL all-reduce rings in tensor-parallel deployments. Enabling CUDA graphs across dozens of batch-size buckets captures static buffer pointers that can consume another 1 to 4 GB per GPU depending on model width and vocabulary size.',
                ],
            },
            {
                heading: 'Memory levers that expand concurrency on existing hardware',
                paragraphs: [
                    'When sizing shows a VRAM shortfall, four practical levers reclaim substantial headroom without adding accelerators. Quantizing weights from BF16 to FP8 or INT4 cuts static residency in half or by three-quarters, converting freed gigabytes directly into KV blocks. Quantizing the KV cache itself to FP8 halves per-token cache consumption with minimal accuracy drift on most tasks once scaling factors are calibrated.',
                    'Automatic prefix caching deduplicates KV blocks across concurrent sessions that share long system instructions, API tool definitions, or common retrieved documents. Finally, setting chunked prefill ceilings bounds activation spikes cleanly, preventing a single long prompt from pushing an otherwise healthy server into out-of-memory failure.',
                ],
            },
            {
                heading: 'Turning sizing math into a repeatable worksheet',
                paragraphs: [
                    'Base your deployment worksheet on the 95th-percentile active token length and peak concurrent sessions rather than mean prompt length, because long-tail conversations dominate KV occupancy. Compute static weights plus fixed runtime overhead first, subtract that sum from total GPU VRAM, and divide the remaining pool by your per-token KV cost to obtain the exact ceiling on simultaneous active tokens.',
                    'Always retain 10% to 15% of free KV capacity as an operational buffer and enforce explicit maximum concurrency and context caps at the scheduler. A server that queues excess requests gracefully delivers predictable throughput; a server tuned to 99% VRAM utilization falls into KV eviction loops and sudden worker restarts during ordinary traffic spikes.',
                ],
            },
        ],
    },
    {
        slug: 'cold-starts-autoscaling-and-gpu-serverless-tradeoffs',
        title: 'Cold starts, autoscaling, and GPU serverless tradeoffs',
        description:
            'Breaking down GPU cold-start latency from container pull to CUDA graph capture, and choosing between warm pools, weight streaming, and dedicated capacity.',
        category: 'Hardware & Inference Systems',
        tags: ['autoscaling', 'serverless', 'cold-start', 'infrastructure'],
        date: '2026-09-25',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'Anatomy of a slow GPU cold start',
                paragraphs: [
                    'Stateless CPU microservices scale out in under a second because container images are tiny and application state starts empty. GPU inference workers face a completely different initialization chain: the orchestrator must locate an available accelerator node, pull a multi-gigabyte CUDA runtime image, download tens of gigabytes of model weights, deserialize tensors into VRAM, initialize collective communicators, and warm up execution graphs.',
                    'Left unoptimized, those stages routinely add up to 60 to 180 seconds before a fresh replica serves its first token. During sudden traffic spikes, a two-minute cold start is effectively an outage for interactive applications—queued users time out and retry, amplifying load further while new GPUs are still reading weights from object storage.',
                ],
            },
            {
                heading: 'Attacking every stage of model initialization',
                paragraphs: [
                    'Bringing GPU cold starts down into the five-to-fifteen-second band requires eliminating bottlenecks sequentially rather than optimizing only one layer. Pre-baking lean runtime images onto node disks or using lazy container filesystems removes image pull delays. Storing pre-sharded tensor-parallel checkpoints avoids expensive runtime weight slicing across GPUs.',
                    'Weight loading itself is usually the dominant phase. Streaming safetensors shards over parallel 100 Gbps links or local NVMe RAID directly into pinned host buffers and GPUDirect Storage saturates hardware bandwidth and bypasses redundant CPU copies. For CUDA graph capture—which can otherwise add ten to thirty seconds—engines can start serving immediately in eager mode for the first few requests while compiling graphs asynchronously, or restore from pre-warmed memory snapshots when the platform supports GPU state checkpointing.',
                    'Orchestration hygiene matters just as much as storage throughput. Separate container liveness probes from model-loaded readiness probes so load balancers do not dispatch live traffic to workers still deserializing weights or running warmup passes. Caching frequently pulled model artifacts on node-local NVMe volumes turns repeated scale-out events from cross-network downloads into local disk reads.',
                ],
            },
            {
                heading: 'Why utilization metrics mislead LLM autoscalers',
                paragraphs: [
                    'Standard Kubernetes autoscaling rules based on CPU load or raw GPU SM utilization fail badly on language model servers. A GPU decoding a single request at batch size one can report high clock activity while running at a tiny fraction of its sustainable throughput. Conversely, a server whose KV cache is 95% full may reject or stall incoming requests while compute utilization looks deceptively moderate.',
                    'Reliable LLM autoscaling tracks serving-native signals: waiting queue depth, active KV cache occupancy percentage, and real-time time-to-first-token SLO burn. Scaling out when KV cache pressure crosses 70% to 75% or when queue wait exceeds a tight millisecond threshold triggers new replicas before latency spirals out of control.',
                ],
            },
            {
                heading: 'Warm pools and multi-adapter consolidation',
                paragraphs: [
                    'True scale-to-zero serverless GPUs save substantial spend on sporadic batch jobs, internal prototypes, and low-traffic webhooks where a ten-second startup delay is acceptable. Interactive consumer or enterprise endpoints with strict p99 latency budgets almost always require a warm baseline pool sized to cover normal demand plus an absorption buffer spanning one full cold-start window.',
                    'Multi-tenant LoRA serving changes the economics of fine-tuned models dramatically. Instead of keeping separate warm GPU fleets for thirty specialized variants—or enduring full cold starts whenever a rare model receives traffic—one warm fleet keeps the frozen base weights resident in VRAM and swaps megabyte-scale LoRA adapters dynamically per request in milliseconds.',
                    'Scale-down discipline is equally important when operating warm or autoscaled pools. Tearing down a GPU replica thirty seconds after a burst subsides saves pennies while inviting repeated cold starts on the next wave of traffic; asymmetric policies that scale out rapidly and cool down over five to fifteen minutes prevent thrashing and stabilize p99 latency.',
                ],
            },
            {
                heading: 'Aligning serving topology with traffic shape',
                paragraphs: [
                    'Choose deployment models by measuring your peak-to-average traffic ratio and tolerance for tail latency. Flat, high-utilization workloads belong on reserved dedicated GPUs where per-hour costs are lowest. Predictable diurnal traffic pairs reserved baseline nodes with scheduled pre-warming ahead of known business-hour ramps.',
                    'Highly bursty workloads benefit from hybrid routing: keep a reserved warm pool handling baseline requests at minimal latency, and spill overflow bursts onto fast-booting serverless or on-demand replicas. Measure cold-start duration regularly in staging—every base image bump or checkpoint format change can quietly double boot latency if nobody tracks it.',
                ],
            },
        ],
    },
    {
        slug: 'energy-consumption-and-efficiency-metrics-in-ai-datacenters',
        title: 'Energy consumption and efficiency metrics in AI datacenters',
        description:
            'How to evaluate AI serving energy using joules per token, hardware utilization, and datacenter PUE without falling for apples-to-oranges efficiency claims.',
        category: 'Hardware & Inference Systems',
        tags: ['energy', 'efficiency', 'datacenter', 'metrics'],
        date: '2026-09-13',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'Why joules per token requires a full workload denominator',
                paragraphs: [
                    'Headline claims stating that an AI query uses a specific number of joules or watt-hours are meaningless without the accompanying serving conditions. Energy per generated token varies by more than an order of magnitude for the exact same model depending on weight precision, prompt length, batch size, and latency target.',
                    'An offline batch pipeline running with loose latency deadlines packs hundreds of requests onto each GPU, amortizing fixed board power across massive token throughput. An interactive endpoint serving low concurrency at a strict 20-millisecond inter-token latency target spreads nearly the same wattage across far fewer tokens per second. Comparing an offline throughput figure against a live interactive deployment creates an illusion of efficiency gains that vanish in production.',
                    'Input-to-output ratio shifts the denominator just as sharply. Prompt prefill tokens execute in dense matrix multiplications near peak hardware efficiency, costing a fraction of the joules required by low-batch autoregressive decode tokens. Reporting a single blended joules-per-token figure across prompts and completions obscures whether a system is cheap at reading long context or cheap at generating extended reasoning traces.',
                ],
            },
            {
                heading: 'Separating GPU telemetry from node and facility power',
                paragraphs: [
                    'Reading board wattage through GPU management APIs captures only part of the real electrical bill. An eight-GPU server also powers dual host CPUs, terabytes of DDR5 memory, high-speed InfiniBand or Ethernet NICs, local NVMe arrays, chassis fans, and power-supply AC-to-DC conversion losses. Non-GPU host components routinely add 25% to 45% on top of raw accelerator draw.',
                    'At the building boundary, Power Usage Effectiveness (PUE) multiplies IT rack load by cooling, chiller, and electrical distribution overhead—typically ranging from roughly 1.1 in hyperscale liquid-cooled facilities to 1.5 or higher in older air-cooled colocation halls. High-density AI racks increasingly adopt direct-to-chip liquid cooling, which lowers fan power and improves PUE but introduces water consumption tradeoffs captured separately by Water Usage Effectiveness (WUE).',
                ],
            },
            {
                heading: 'Idle power draw and the cost of spare headroom',
                paragraphs: [
                    'Modern accelerators do not scale power linearly down to zero when traffic dips. Even idling or executing lightly loaded bandwidth-bound decode kernels, an AI node draws hundreds of watts continuously to keep HBM stacks, voltage regulators, host processors, and network fabrics energized.',
                    'Consequently, fleet-wide utilization often outweighs micro-architectural differences in total datacenter electricity consumption. Provisioning dedicated clusters for rare peak bursts leaves GPUs burning energy overnight while waiting on empty queues. Consolidating daytime interactive traffic with nighttime batch jobs, right-sizing replica counts, and routing simple requests to smaller models cut facility watt-hours far more than minor kernel tweaks alone.',
                    'High utilization also amortizes embodied manufacturing energy across more delivered work. Replacing a working generation of accelerators every eighteen months for a modest operational watt-per-token gain can worsen lifecycle energy balance if the older fleet is retired prematurely rather than reassigned to lower-priority batch or embedding workloads.',
                ],
            },
            {
                heading: 'How serving optimizations bend the watts-per-token curve',
                paragraphs: [
                    'Several inference techniques directly reduce energy per token while improving cost. Moving from BF16 to FP8 or INT4 lowers both off-chip memory transfers and arithmetic switching energy. Continuous batching and prefix caching boost useful tokens per watt by eliminating wasted padding and redundant prompt recomputation.',
                    'Other optimizations carry nuanced energy tradeoffs. Speculative decoding cuts user latency under light load, yet when acceptance rates drop or concurrency climbs, rejected draft tokens consume extra energy without advancing output. Conversely, setting a modest GPU power cap 10% to 15% below maximum thermal design power often sacrifices only a few percent of throughput while trimming watts disproportionately because silicon voltage-frequency curves steepen sharply near peak clocks.',
                ],
            },
            {
                heading: 'Setting honest boundaries for energy audits',
                paragraphs: [
                    'Credible efficiency benchmarks specify exact measurement boundaries—accelerator-only, full node wall power via PDU metering, or facility PUE-adjusted energy—alongside full workload traces, prompt-to-output distributions, and tail-latency SLOs. Without those boundaries, published efficiency tables cannot be compared across vendors or generations.',
                    'Finally, anchor energy metrics to completed task outcomes rather than raw tokens alone. A compact model that emits fewer joules per token yet requires three user retries or verbose chain-of-thought recovery can consume more total electricity per solved task than a slightly larger model that answers accurately on the first attempt.',
                ],
            },
        ],
    },
    {
        slug: 'profiling-inference-pipelines-from-tokenization-to-streaming',
        title: 'Profiling inference pipelines from tokenization to streaming',
        description:
            'End-to-end latency profiling for LLM serving: tracing HTTP framing, tokenization, scheduler queues, GPU kernel launch gaps, and streaming client flush.',
        category: 'Hardware & Inference Systems',
        tags: ['profiling', 'latency', 'observability', 'gpu-kernels'],
        date: '2026-09-01',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'Why half of real latency bugs sit outside the GPU',
                paragraphs: [
                    'When users report sluggish responses, engineering teams instinctively inspect matrix multiplication kernels and GPU utilization graphs first. In production serving stacks, however, substantial latency routinely hides outside the accelerator—inside TLS handshakes, API gateway buffering, JSON schema validation, regex-heavy tokenizers, or Python control-plane contention.',
                    'Effective profiling starts at the caller socket and ends when the final streamed chunk renders on screen. Decompose every request into clean, non-overlapping spans: network ingress, authentication and request parsing, tokenization, scheduler queue wait, prompt prefill, per-token decode steps, detokenization, and network egress. Until you measure each segment separately, optimizing CUDA kernels can shave five milliseconds off a two-second bottleneck located elsewhere.',
                    'Client-side timestamps are essential because server logs blind you to connection reuse failures, DNS lookups, and ingress load-balancer queuing. Comparing the client’s observed time-to-first-token against the serving engine’s internal prefill start timestamp immediately isolates whether a delay occurred in transit, in gateway middleware, or inside the inference scheduler.',
                ],
            },
            {
                heading: 'Catching CPU preprocessing and scheduler stalls',
                paragraphs: [
                    'Many high-throughput LLM engines pair C++ and CUDA execution backends with Python orchestration loops. At hundreds of concurrent streams, synchronous tokenization of long inputs, Python Global Interpreter Lock contention, garbage collection pauses, or finite-state-machine masking for structured JSON outputs can stall the CPU scheduler between forward passes.',
                    'Instrumenting request admission, batch assembly, sampling, and detokenization with lightweight distributed tracing spans makes host stalls unmistakable. If GPU utilization drops rhythmically while CPU cores spike on a single worker process, offloading tokenization to separate processes, pre-compiling grammar masks, and decoupling HTTP serialization from the engine loop usually recover far more throughput than tuning GPU parameters.',
                ],
            },
            {
                heading: 'Spotting kernel launch bubbles on GPU timelines',
                paragraphs: [
                    'Once host overhead is ruled out, capture short device timelines using Nsight Systems or a framework profiler to inspect exact stream occupancy. Healthy compute-bound prefills look like dense, tightly packed GEMM and FlashAttention bars; unhealthy decode timelines often reveal white gaps between hundreds of tiny microsecond-long elementwise kernels.',
                    'Those gaps—known as kernel launch bubbles—indicate that the CPU cannot enqueue work faster than the GPU finishes small operations, or that accidental host-device synchronizations such as copying a scalar status tensor back to CPU every step are forcing the GPU pipeline to drain. Fusing RMSNorm, rotary embeddings, and activation layers, eliminating mid-step host syncs, and capturing decode steps inside CUDA graphs collapse launch overhead sharply.',
                    'Pair timeline traces with kernel-level counters in Nsight Compute to separate memory bottlenecks from launch inefficiencies cleanly. High HBM bandwidth saturation alongside low compute utilization is normal during small-batch decoding; low HBM throughput paired with low compute utilization points directly to launch overhead, uncoalesced memory access, or synchronization stalls waiting on host threads or collective peers.',
                ],
            },
            {
                heading: 'Tracing streaming stutter and proxy buffering',
                paragraphs: [
                    'Server telemetry can report a rock-steady 22-millisecond inter-token latency while end users watch text freeze for half a second and then dump twenty tokens at once. Streaming stutters almost always originate in transport framing rather than model inference.',
                    'Inspect every hop between the serving worker and the browser: reverse proxies buffering Server-Sent Events until a 4 KB buffer fills, HTTP gzip compression holding small token frames to improve compression ratios, TCP Nagle delays when TCP_NODELAY is unset, or client-side UI components re-parsing an entire Markdown document on the main thread for every single token event. Disabling proxy buffering for SSE routes and throttling UI re-renders to animation frames restores smooth visual cadence immediately.',
                ],
            },
            {
                heading: 'Running a sustainable production profiling loop',
                paragraphs: [
                    'Full device traces generate gigabytes per minute and perturb latency, so separate always-on metrics from targeted deep captures. Continuously record p50, p95, and p99 distributions for time-to-first-token, inter-token latency, queue wait, prompt length, and KV cache occupancy across every serving replica.',
                    'Whenever a release or traffic shift moves tail latency, replay a representative sample of anonymized real prompt and output length pairs against an isolated staging node with kernel profiling enabled. Profiling against realistic mixed lengths exposes scheduler starvation and memory pressure that synthetic fixed-length benchmarks systematically conceal.',
                ],
            },
        ],
    },
    {
        slug: 'deterministic-inference-floating-point-variance-and-reproducibility',
        title: 'Deterministic inference, floating-point variance, and reproducibility',
        description:
            'Why temperature zero still produces different LLM outputs across batch sizes, GPU architectures, and parallel reductions, and how to design stable tests.',
        category: 'Hardware & Inference Systems',
        tags: ['reproducibility', 'floating-point', 'determinism', 'evaluation'],
        date: '2026-08-14',
        readingTime: '6 min read',
        sections: [
            {
                heading: 'Why temperature zero still diverges mid-generation',
                paragraphs: [
                    'Engineers frequently assume that setting temperature to zero and fixing a random seed guarantees bitwise-identical replies from a language model. In practice, sending the exact same prompt twice to a shared serving cluster—or re-running it locally under different concurrency—often yields identical openings that unexpectedly branch into different phrasing thirty tokens later.',
                    'Autoregressive generation is exquisitely sensitive to tiny numerical perturbations. Whenever the top two candidate tokens have logits separated by a tiny margin, a rounding difference in the seventh decimal place can flip the argmax selection. Once a single token diverges, every subsequent forward pass conditions on a different prefix, magnifying an imperceptible floating-point discrepancy into visibly distinct answers.',
                ],
            },
            {
                heading: 'Floating-point non-associativity inside parallel GPU kernels',
                paragraphs: [
                    'The root mechanism lies in finite-precision arithmetic. Under IEEE 754 rules, floating-point addition is not associative: computing (a + b) + c can produce a slightly different rounded value than a + (b + c). Reduced-precision formats ubiquitous in inference amplify that sensitivity—BF16 carries only seven explicit mantissa bits and FP8 carries even fewer, leaving wide gaps between representable neighbors.',
                    'High-throughput matrix multiplication and attention kernels achieve speed by partitioning large dot products across hundreds of thread blocks and warp shuffles, then summing partial accumulators in parallel. If atomic additions finish in hardware-scheduled order or if kernels split reduction dimensions differently, the exact order of floating-point additions shifts slightly from one run to the next.',
                    'Those tiny differences propagate through nonlinear layers across dozens of transformer blocks. Exponential scaling inside attention softmax and layer normalization variance divisions can magnify small rounding errors across long contexts, nudging two closely competing vocabulary logits across each other by the time the hidden state reaches the output projection.',
                ],
            },
            {
                heading: 'How dynamic batching breaks batch invariance',
                paragraphs: [
                    'Even when every individual GPU kernel is configured to avoid nondeterministic atomics, continuous batching breaks strict request isolation. Inside a live server, a prompt’s forward pass executes alongside whichever other requests happen to occupy the same iteration, meaning matrix dimensions vary continuously from batch size 3 to batch size 42.',
                    'Linear algebra libraries such as cuBLAS and fused attention engines dispatch different kernel implementations, tile sizes, and split-K reduction strategies based on matrix shape. As a result, a single request evaluated alone follows a slightly different reduction tree than the exact same request evaluated inside a busy batch, producing different rounding noise in borderline logits even though no weights or sampling parameters changed.',
                ],
            },
            {
                heading: 'Sparse routing and cross-hardware numerical drift',
                paragraphs: [
                    'Sparse Mixture-of-Experts models amplify batch-dependent drift further. Router networks compute tight gating scores across experts, and implementations that enforce per-expert capacity caps can drop or reroute tokens based on which competing tokens appear in the same batch. Two identical inputs processed in different batches can occasionally activate different expert combinations.',
                    'Migrating identical weights across GPU generations, CUDA libraries, or tensor-parallel degrees introduces additional drift. Different accelerator families use distinct tensor-core accumulation precisions and fused multiply-add pipelines, while changing tensor-parallel world size alters the tree order of all-reduce sums across GPUs. Reproducing an exact output string months later requires matching not just checkpoint weights, but hardware topology, runtime versions, and batch composition.',
                ],
            },
            {
                heading: 'Designing evaluations and systems for realistic stability',
                paragraphs: [
                    'Enforcing strict bitwise determinism—fixed batch sizes, disabled split-K heuristics, and deterministic reduction algorithms—is possible in isolated debugging harnesses, yet the throughput penalty makes it impractical for multi-tenant serving clusters. Treating small numerical variance as an expected physical property leads to stronger engineering.',
                    'For benchmark and regression suites, pin exact model snapshot identifiers, quantization formats, and serving runtime versions, then measure variance across repeated trials rather than reading a single flipped case as a capability shift. For production pipelines that feed downstream code, never rely on temperature zero alone for contract compliance: combine constrained grammar decoding, strict schema validation, and idempotent retry logic so minor phrasing drift never breaks application state.',
                    'When debugging an unexpected output divergence, log top-k token log-probabilities alongside the generated text whenever the serving API exposes them. If the first differing token occurred at a position where the top two candidates sat within a hundredth of a log-probability unit, you are looking at benign floating-point tie-breaking rather than silent weight corruption or a broken prompt template.',
                ],
            },
        ],
    },
];
