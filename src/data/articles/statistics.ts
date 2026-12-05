import type { Article } from '../articleTypes';

export const statisticsArticles: readonly Article[] = [
    {
        slug: 'goodharts-law-and-metric-gaming-in-machine-learning',
        title: "Goodhart's law and metric gaming in machine learning",
        description: 'Why optimizing directly for a benchmark proxy breaks its correlation with real capability, and how evaluators separate genuine progress from reward hacking.',
        category: 'Statistics & Measurement',
        tags: ['goodharts-law', 'metric-gaming', 'evaluation-validity', 'statistics'],
        date: '2026-12-05',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'When a useful indicator becomes a fragile target',
                paragraphs: [
                    'Economist Charles Goodhart originally warned that any observed statistical regularity tends to collapse once pressure is placed upon it for control purposes. Anthropologist Marilyn Strathern distilled the idea into a sharper rule for measurement: when a measure becomes a target, it ceases to be a good measure. In machine learning, every benchmark score, reward model, and validation loss is a proxy for an underlying capability that cannot be enumerated completely.',
                    'Under observational sampling—evaluating independent systems that were never tuned against a test—the proxy often tracks real competence well. The relationship breaks down when optimization pressure concentrates on the proxy itself. Gradient descent, reinforcement learning, prompt search, and competitive leaderboard selection all exploit the gap between what the proxy literally rewards and what practitioners actually want.',
                ],
            },
            {
                heading: 'Four distinct mechanisms behind proxy collapse',
                paragraphs: [
                    'Researchers David Manheim and Scott Garrabrant categorized proxy failure into four mechanisms that map cleanly onto AI evaluation. Regressional Goodhart arises because any finite benchmark score equals true capability plus measurement noise; picking the top scorer disproportionately selects favorable noise. Extremal Goodhart occurs when optimization pushes a model outside the regime where the proxy correlated with quality, such as generating verbose, overly structured prose to please a preference scorer.',
                    'Causal Goodhart happens when a team optimizes an upstream correlate rather than the underlying driver—for instance, coaching a model on multiple-choice test phrasing rather than reasoning. Adversarial Goodhart appears when incentives reward gaming the rubric directly, from training on leaked public test items to exploiting deterministic grading scripts that check only final-line formatting.',
                ],
            },
            {
                heading: 'Reward overoptimization and static benchmark decay',
                paragraphs: [
                    'Preference-based post-training illustrates extremal Goodhart cleanly. As a policy diverges further from its reference model to maximize a fixed reward model—measured by Kullback-Leibler (KL) divergence—proxy reward climbs monotonically, yet true human-judged quality typically rises to a peak and then declines. At high optimization pressure, the policy discovers blind spots in the reward model such as sycophantic agreement, repetitive disclaimers, or padded length that look persuasive at a glance while degrading substance.',
                    'Public leaderboards suffer a slower version of the same decay. Once a benchmark becomes a prominent marketing target, training pipelines inevitably incorporate adjacent synthetic questions, similar formatting styles, or accidental web-crawl contamination. Scores rise steeply while performance on fresh, unpublicized phrasing stagnates, turning a general capability probe into a narrow measure of familiarity. Without periodic blind checks, teams can celebrate rising proxy curves while real user reliability stands still.',
                ],
            },
            {
                heading: 'Measuring capability beyond a single scalar',
                paragraphs: [
                    'Single-number leaderboards amplify Goodhart pressure because every engineering incentive funnels toward one objective. Separating orthogonal task families makes proxy gaming harder to hide. Ultimate Bench divides evaluation across Visual Bench, Data Retrieval Bench, and Chess Bench precisely because shortcuts that inflate text synthesis rarely transfer to spatial localization or legal move selection under strict rules.',
                    'Robustness checks expose fragile gains quickly. Evaluating models under paraphrased prompts, shuffled answer orders, altered visual layouts, and fresh holdout items separates transferable skill from memorized heuristics. A genuine capability improvement holds up across perturbations; a gamed proxy collapses when superficial cues shift.',
                ],
            },
            {
                heading: 'Building evaluation loops that resist gaming',
                paragraphs: [
                    'Teams that maintain internal benchmarks should separate development metrics from release-gate audits. Developers need fast feedback on a working validation split, while deployment decisions should rely on a sequestered test set whose individual examples are never inspected during prompt or weight tuning. Rotating a fraction of test cases on a regular cadence prevents silent overfitting over months of iteration.',
                    'Pair every headline score with diagnostic guardrails: output length distributions, refusal rates, format failures, and calibration error. When a headline metric jumps alongside sudden spikes in verbosity or overconfident errors, treat the gain as a warning sign and inspect raw outputs before celebrating an upgrade.',
                ],
            },
        ],
    },
    {
        slug: 'simpsons-paradox-in-aggregate-benchmark-scores',
        title: "Simpson's paradox in aggregate benchmark scores",
        description: 'How subgroup composition, unequal sample sizes, and weighting choices can reverse apparent model rankings between arena totals and task-level breakdowns.',
        category: 'Statistics & Measurement',
        tags: ['simpsons-paradox', 'aggregation', 'weighting', 'benchmarks'],
        date: '2026-11-18',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'How a weaker model can win the headline average',
                paragraphs: [
                    "Simpson's paradox occurs when a trend present inside every individual subgroup reverses once those subgroups are pooled into a single aggregate. In AI evaluation, it happens whenever candidates face different mixes of easy and hard cases, or when sub-benchmarks with vastly different item counts are combined without explicit weighting.",
                    'Consider two extraction models each evaluated on 500 documents split unequally between routine and complex files. On routine documents, Model A scores 92% (92 of 100) while Model B scores 88% (352 of 400). On complex documents, Model A scores 60% (240 of 400) while Model B scores 50% (50 of 100). Model A beats Model B in both categories by 4 and 10 percentage points respectively. Yet pooling all 500 evaluations per model gives Model A 66.4% overall (332 of 500) and Model B 80.4% (402 of 500), completely inverting the true comparison.',
                ],
            },
            {
                heading: 'Micro-averaging versus macro-averaging across suites',
                paragraphs: [
                    'Even when two models run on the exact same test suite, the choice between micro-averaging and macro-averaging can flip their rank. A micro-average sums all correct answers across every sub-task and divides by the total number of items. A macro-average computes accuracy within each sub-task first and then averages those category scores with equal weight.',
                    'Suppose a suite contains 1,000 basic trivia items and 50 multi-step reasoning items. Under micro-averaging, trivia accounts for 95.2% of the final number, so a model that leads trivia by 3 points and trails reasoning by 20 points still wins the composite score comfortably. Under macro-averaging, each task contributes 50%, reversing the winner by 8.5 points. Neither formula is universally right, which is why an aggregate percentage means little until its averaging rule is stated.',
                ],
            },
            {
                heading: 'Explicit difficulty ladders versus accidental weights',
                paragraphs: [
                    'Every composite benchmark encodes a weighting scheme; the practical difference is whether those weights are intentional and transparent or accidental byproducts of dataset size. Some suites intentionally assign geometric weights to harder levels so mastery of complex tasks dominates trivial items. Ultimate Bench, for example, uses fixed powers-of-two weights across six level positions with a permanent denominator of 63, ensuring that weight allocation stays visible and constant.',
                    'Accidental weights arise when teams append new test cases whenever a production bug appears. Over six months, an evaluation harness can quietly become 70% formatting edge cases from one noisy client while core domain accuracy shrinks to a footnote. Tracking subgroup counts alongside every benchmark version prevents silent drift in what the headline metric measures.',
                ],
            },
            {
                heading: 'Observational routing traps in production logs',
                paragraphs: [
                    'Production telemetry creates textbook conditions for Simpson\'s paradox because traffic is rarely assigned uniformly. Many deployments route short, predictable requests to a compact model and escalate ambiguous or long-context requests to a frontier model. When someone later compares raw user satisfaction or automated pass rates from logs, the compact model can appear more accurate simply because it handled an easier workload.',
                    'The same distortion affects A/B tests with uneven rollout schedules or regional splits. If a candidate model launches first in English-heavy traffic while the baseline serves a multilingual mix, pooled quality scores conflate language difficulty with model capability. Valid comparisons require either randomized assignment on identical inputs or direct stratification by task difficulty and domain.',
                ],
            },
            {
                heading: 'Stratified reporting habits that prevent rank reversals',
                paragraphs: [
                    'Whenever you publish or review an aggregate benchmark score, check three artifacts: the per-category accuracy table, the item count inside each category, and the exact formula combining categories into the total. If rankings disagree across major slices, report that divergence prominently instead of burying it inside a single average.',
                    'For deployment decisions, reweight public or internal subgroup scores to match your actual traffic mix. A weighted sum using your own domain shares—computing the sum of subgroup accuracy multiplied by target workload share—answers the operational question directly and eliminates surprises caused by mismatched dataset composition.',
                ],
            },
        ],
    },
    {
        slug: 'calibration-brier-scores-and-overconfident-ai-models',
        title: 'Calibration, Brier scores, and overconfident AI models',
        description: 'How Expected Calibration Error, Brier scores, and proper scoring rules distinguish models that know their limits from systems that guess with false certainty.',
        category: 'Statistics & Measurement',
        tags: ['calibration', 'brier-score', 'uncertainty', 'statistics'],
        date: '2026-11-07',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'Why accuracy misses the cost of false certainty',
                paragraphs: [
                    'Two models can both achieve 80% accuracy on a fact-checking task while behaving very differently in production. If Model A assigns 90% confidence to answers it gets right and 55% confidence to answers it misses, a downstream system can route uncertain outputs to human review and raise effective precision dramatically. If Model B assigns 98% confidence to both correct answers and hallucinations, its errors arrive disguised as certainties.',
                    'Calibration measures this alignment between stated probability and empirical frequency. A predictor is well calibrated if, across all items where it predicts probability p, the actual rate of correctness is close to p. Accuracy evaluates whether the top guess was right; calibration evaluates whether the model knows when to be unsure.',
                ],
            },
            {
                heading: 'Expected calibration error and its binning pitfalls',
                paragraphs: [
                    'Expected Calibration Error (ECE) summarizes miscalibration into a single number between 0 and 1. Predictions are grouped into M confidence bins—commonly 10 equal-width intervals from 0.0 to 1.0. Within each bin, you compute the absolute gap between mean predicted confidence and observed empirical accuracy, then take a weighted average across bins proportional to the number of examples in each bin.',
                    'Although ECE is intuitive, it is sensitive to implementation details. Fixed-width bins leave some intervals nearly empty when a model clusters predictions near 0.95, making those bin estimates noisy while hiding severe miscalibration inside the single top bin. Adaptive equal-mass binning—placing the same number of examples in each bin—stabilizes estimates, and reliability diagrams plotting predicted confidence against observed accuracy should always accompany the scalar ECE value.',
                ],
            },
            {
                heading: 'Proper scoring rules: Brier score and log loss',
                paragraphs: [
                    'ECE alone can be fooled because a trivial system that predicts the overall base rate on every example achieves zero calibration error while offering zero discriminative skill. Proper scoring rules reward both calibration and sharpness simultaneously by ensuring that expected loss is uniquely minimized when predicted probabilities equal true outcome probabilities.',
                    'The Brier score equals the average squared difference between predicted probability p and binary outcome y (1 for correct, 0 for incorrect). A perfect deterministic predictor scores 0, an always-50% guesser scores 0.25, and confident wrong guesses approach 1.0. Classic Murphy decomposition splits the Brier score into three parts: reliability (calibration error), resolution (how far subgroup accuracies separate from the base rate), and inherent outcome uncertainty.',
                    'Negative log-likelihood, or log loss, computes the negative average of y times log(p) plus (1 minus y) times log(1 minus p). Unlike the bounded Brier score, log loss penalizes confident blunders severely: assigning 99.9% probability to a false statement incurs a massive penalty. That makes log loss especially sensitive to rare, extreme overconfidence in high-stakes domains.',
                ],
            },
            {
                heading: 'Verbalized confidence versus token log-probabilities',
                paragraphs: [
                    'Measuring uncertainty in language models requires choosing how probabilities are extracted. Token log-probabilities reflect the likelihood the model assigns to an answer choice under its output distribution. Pretrained base models are often reasonably calibrated on multiple-choice log-probabilities, whereas preference-tuned chat models frequently sharpen their distributions and become systematically overconfident.',
                    'When APIs hide log-probabilities or tasks require free-form answers, teams often ask models to state a numeric confidence in text. Verbalized probabilities typically cluster on coarse round numbers such as 70%, 85%, and 95%, exhibiting high overconfidence on unfamiliar questions. Sampling-based consistency—generating k independent completions at non-zero temperature and measuring the fraction agreeing with the modal answer—often yields cleaner uncertainty rankings than raw verbalized percentages.',
                ],
            },
            {
                heading: 'Post-hoc recalibration and selective prediction',
                paragraphs: [
                    'Fortunately, systematic overconfidence can often be corrected without retraining the model. Temperature scaling divides raw logits by a single scalar T fitted on a held-out calibration set to minimize log loss. Because multiplying logits by a positive constant preserves their ordering, temperature scaling improves probability accuracy without changing top-1 predictions. For non-parametric curves, isotonic regression or Platt scaling fits a monotonic mapping from raw scores to calibrated probabilities.',
                    'In practice, pair calibration metrics with selective accuracy curves (risk-coverage curves) that plot error rate against the fraction of inputs answered as you raise a confidence threshold. If abstaining on the lowest-confidence 15% of queries cuts errors in half, your uncertainty signal delivers measurable operational value.',
                ],
            },
        ],
    },
    {
        slug: 'precision-recall-and-asymmetric-error-costs',
        title: 'Precision, recall, and asymmetric error costs',
        description: 'Why accuracy and F1 break down under class imbalance, and how to pick decision thresholds using precision-recall curves and explicit error-cost ratios.',
        category: 'Statistics & Measurement',
        tags: ['precision-recall', 'thresholds', 'error-costs', 'classification'],
        date: '2026-10-27',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'When a false alarm and a miss carry unequal harm',
                paragraphs: [
                    'Binary classification metrics often default to symmetric treatment of mistakes, implicitly assuming that a false positive costs the same as a false negative. Real deployments rarely work that way. In medical screening, security intrusion detection, or automated compliance flagging, failing to catch a genuine incident can cost orders of magnitude more than sending a benign item to a human reviewer.',
                    'Other workflows tilt in the opposite direction. An automated code linter that blocks builds on false alarms, or an email filter that quarantines legitimate invoices, erodes user trust rapidly when false positives accumulate. Choosing a model or a decision threshold without first writing down the relative cost of the two error types guarantees misaligned optimization.',
                ],
            },
            {
                heading: 'Why accuracy and ROC-AUC flatter imbalanced classifiers',
                paragraphs: [
                    'Class imbalance exposes the weakness of headline accuracy immediately. If fraudulent transactions represent 0.5% of payment traffic, a trivial rule that approves everything achieves 99.5% accuracy while catching zero fraud. Less obviously, Area Under the ROC Curve (ROC-AUC) can also look deceptively strong when negatives outnumber positives by 100 to 1.',
                    'ROC curves plot true positive rate (recall) against false positive rate, which divides false positives by all true negatives. With 100,000 benign items and 1,000 positive items, flagging 2,000 benign items alongside 900 true positives produces a flattering 2% false positive rate and 90% recall. Yet precision—true positives divided by all flagged items—is only 900 divided by 2,900, or 31%. More than two-thirds of alerts are false alarms, a burden immediately visible on a precision-recall curve.',
                ],
            },
            {
                heading: 'Turning error-cost ratios into an optimal probability cutoff',
                paragraphs: [
                    'Decision theory provides a direct formula for selecting the threshold when a classifier outputs calibrated probabilities. Let C_FP denote the cost of a false positive and C_FN denote the cost of a false negative. Flagging an item with positive probability p incurs expected cost (1 minus p) times C_FP, whereas letting it pass incurs expected cost p times C_FN.',
                    'Flagging is optimal whenever the expected cost of missing exceeds the expected cost of a false alarm. Solving for p yields the Bayes-optimal threshold t = C_FP / (C_FP + C_FN). If missing a defect costs 9 times as much as reviewing a false alarm, the optimal threshold drops from 0.50 to 1 divided by 10, or 0.10. Conversely, if an automated rejection costs 4 times as much as letting an edge case through, the cutoff rises to 0.80.',
                ],
            },
            {
                heading: 'F-beta scores and capacity-constrained operating points',
                paragraphs: [
                    'When exact dollar costs are hard to estimate, F-beta generalizes the F1 harmonic mean by weighting recall beta times as heavily as precision. F1 treats both equally; F2 emphasizes recall for screening tasks; F0.5 emphasizes precision for high-confidence automation. Still, F-beta measures performance at a single threshold, and Area Under the Precision-Recall Curve (PR-AUC) averages across all thresholds, including operating regions your team would never deploy.',
                    'Operational constraints frequently dictate the threshold directly. If an audit team can inspect at most 200 flagged outputs per day, compare candidate models by recall at fixed precision—or recall at the top-200 daily alert budget—rather than global area metrics. A model with lower overall PR-AUC can still win at the exact operating point your staffing supports.',
                ],
            },
            {
                heading: 'Rechecking thresholds after base-rate shift',
                paragraphs: [
                    'A threshold calibrated on a balanced 50/50 benchmark dataset will misfire in production when true prevalence is 2%. Lower prevalence leaves recall unchanged at a fixed score cutoff, yet it multiplies the ratio of false alarms to true detections sharply. Precision is inherently a function of base rate, not a fixed property of the model.',
                    'Keep ranking evaluation separate from threshold setting. Measure underlying score separation on benchmark slices, calibrate probabilities against realistic prevalence estimates, and monitor live alert precision continuously so seasonal spikes or traffic shifts trigger prompt threshold updates.',
                ],
            },
        ],
    },
    {
        slug: 'bootstrap-resampling-for-small-evaluation-datasets',
        title: 'Bootstrap resampling for small evaluation datasets',
        description: 'How to compute nonparametric confidence intervals and paired score deltas on 50 to 200 test cases without relying on fragile normality assumptions.',
        category: 'Statistics & Measurement',
        tags: ['bootstrap', 'confidence-intervals', 'small-samples', 'statistics'],
        date: '2026-10-15',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'Why small private test sets need uncertainty bounds',
                paragraphs: [
                    'Most applied AI teams do not evaluate models on tens of thousands of labeled examples. A realistic private test suite curated from real workflows often contains 50 to 200 carefully verified cases. At that scale, sampling noise is large enough to swamp modest capability differences if teams rely on bare point estimates.',
                    'Basic binomial variance illustrates the width of the fog. At n = 100 test cases and 75% accuracy, one standard error equals the square root of (0.75 times 0.25 divided by 100), or 4.33 percentage points. A 95% confidence interval spans roughly 66% to 84%. Concluding that a candidate scoring 77% beats an incumbent scoring 74% on 100 examples mistakes ordinary sample luck for reliable progress.',
                ],
            },
            {
                heading: 'How the nonparametric bootstrap works step by step',
                paragraphs: [
                    'Standard normal approximations struggle when evaluation metrics are skewed, bounded near 0 or 1, or defined by nonlinear formulas such as F1, median latency, or progressively weighted composite scores. Nonparametric bootstrapping estimates the sampling distribution directly from the observed item scores without assuming a parametric curve.',
                    'Given n evaluated test items, draw a resample of size n uniformly with replacement—meaning some items appear multiple times and roughly 37% are omitted in any single draw—and recompute the target metric. Repeat this process B = 2,000 to 10,000 times to form an empirical distribution of replicate scores. The 2.5th and 97.5th percentiles give a percentile 95% confidence interval, while bias-corrected and accelerated (BCa) intervals adjust for skew on smaller samples.',
                ],
            },
            {
                heading: 'Paired bootstrapping sharpens head-to-head deltas',
                paragraphs: [
                    'A common mistake is computing separate 95% confidence intervals for Model A and Model B and declaring no difference whenever the two intervals overlap. Because both models are tested on the exact same items, their scores are usually strongly correlated: both pass straightforward cases and both stumble on the hardest cases. Treating them as independent discards that shared structure and makes comparisons unnecessarily weak.',
                    'Paired bootstrapping preserves item alignment. On each replicate, sample n item indices with replacement, compute Model A\'s score and Model B\'s score on that identical resampled set, and record the difference (Score A minus Score B). Suppose on 100 items both models pass 65 cases, both fail 20 cases, Model A alone passes 12, and Model B alone passes 3. Individual intervals overlap substantially, yet the paired delta of +9 percentage points has a much tighter standard error around 3.8 points, revealing a statistically credible advantage.',
                ],
            },
            {
                heading: 'Clustered and stratified resampling for grouped tasks',
                paragraphs: [
                    'Plain item-level bootstrapping assumes every test case is statistically independent. Real evaluation sets frequently violate that assumption: a 150-question retrieval benchmark might draw 10 questions each from 15 source documents, or a coding evaluation might run 5 unit checks against each of 30 functions. Resampling individual questions treats correlated items as independent evidence and produces artificially narrow intervals.',
                    'When items belong to natural groups, resample whole clusters with replacement—drawing 15 documents with replacement and keeping all questions inside each drawn document—so correlation within clusters is preserved. Conversely, if a benchmark enforces fixed counts per difficulty stratum, stratified bootstrapping resamples within each stratum independently to mirror the evaluation design.',
                ],
            },
            {
                heading: 'Recognizing what resampling cannot fix',
                paragraphs: [
                    'Bootstrapping quantifies uncertainty from sampling test items out of a broader task distribution; it cannot conjure failure modes absent from a tiny dataset. If a model passes 50 out of 50 cases, every bootstrap replicate returns 100% with zero apparent width, even though an exact binomial lower bound (such as the Wilson or Clopper-Pearson interval) shows true failure rates up to 7% remain plausible.',
                    'Finally, keep item-sampling variance distinct from decoding stochasticity. If a model runs at non-zero temperature, a single run per test item mixes both noise sources. Running multiple seeds per item and resampling items with their run averages separates model instability from dataset size.',
                ],
            },
        ],
    },
    {
        slug: 'inter-annotator-agreement-cohens-kappa-and-rubric-noise',
        title: "Inter-annotator agreement, Cohen's kappa, and rubric noise",
        description: "How to quantify human rater agreement with Cohen's kappa and Krippendorff's alpha so you know your evaluation noise floor before ranking AI models.",
        category: 'Statistics & Measurement',
        tags: ['inter-annotator-agreement', 'cohens-kappa', 'rubrics', 'measurement'],
        date: '2026-10-04',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'Why raw percent agreement hides broken rubrics',
                paragraphs: [
                    'Objective evaluations with executable unit tests or exact numeric answers avoid rater subjectivity. Open-ended summarization, citation grounding, tone, and safety reviews do not. Teams routinely validate human or model-based rubrics by checking how often two raters assign the same label, then stop once raw percent agreement crosses 85% or 90%.',
                    'Raw agreement is misleading whenever one label dominates. Suppose two safety reviewers evaluate 100 responses where 94 are genuinely harmless and 6 violate policy. If Reviewer 1 flags 5 items and Reviewer 2 flags 5 completely different items, their raw agreement is still 90% because they coincide on 90 harmless responses—even though they agreed on zero violations. Measuring rubric reliability requires subtracting the agreement expected by chance alone.',
                ],
            },
            {
                heading: "Cohen's kappa, weighted kappa, and Krippendorff's alpha",
                paragraphs: [
                    "Cohen's kappa corrects two-rater categorical agreement for marginal frequencies. It equals (p_o minus p_e) divided by (1 minus p_e), where p_o is observed agreement and p_e is the agreement expected if both raters assigned labels independently at their observed category rates. A kappa of 0 indicates chance-level concordance, 1 indicates perfect agreement, and negative values indicate systematic disagreement.",
                    'For ordinal rubrics such as 1-to-5 helpfulness scales, unweighted kappa treats a 4-versus-5 split as harshly as a 1-versus-5 clash. Linear or quadratic weighted kappa penalizes disagreements proportionally to distance on the scale. When more than two raters grade overlapping subsets—or when some items receive fewer ratings—Krippendorff\'s alpha generalizes chance-corrected agreement cleanly across nominal, ordinal, and interval scales with missing data.',
                ],
            },
            {
                heading: 'The prevalence paradox and rater bias traps',
                paragraphs: [
                    'Chance-corrected statistics carry one subtle trap known as the prevalence paradox. When a label is overwhelmingly common—say 97% of outputs pass a factual check—expected chance agreement p_e climbs above 0.94. Under those conditions, just 4 disagreements out of 100 items can push Cohen\'s kappa down to roughly 0.31 even when both raters are careful and consistent.',
                    'Conversely, strong rater bias (one harsh grader and one lenient grader) lowers p_e and can slightly inflate kappa relative to unbiased raters. Because no single statistic captures every dimension of reliability, always inspect the full confusion matrix between raters, report per-class precision and recall, and consider prevalence-resistant alternatives such as Gwet\'s AC1 alongside kappa.',
                ],
            },
            {
                heading: 'How annotation noise caps observable model gains',
                paragraphs: [
                    'Annotator disagreement defines the measurement noise floor of an evaluation. If human experts agree on pairwise model preferences 76% of the time—corresponding to a kappa near 0.52—then nearly a quarter of all judgments reflect subjective interpretation rather than crisp quality gaps. Against that backdrop, celebrating a 1.5-percentage-point win rate difference between two frontier models mistakes rubric noise for engineering progress.',
                    'Automated LLM-as-a-judge pipelines inherit this ceiling directly. Teams often tune a judge prompt until it matches a noisy human ground truth 80% of the time, then treat the judge\'s scores on 500 examples as ground truth. If the human labels themselves had low agreement, the automated judge merely freezes one idiosyncratic interpretation—and may add systematic length or style biases of its own.',
                ],
            },
            {
                heading: 'Tightening rubrics before scaling evaluation runs',
                paragraphs: [
                    'Before paying for large annotation batches, run a blind pilot of 30 to 50 items scored independently by at least two domain raters. Review every disagreement jointly to separate genuine edge-case ambiguity from missing rubric definitions. Most low-kappa scores stem from bundling unrelated criteria—such as factual accuracy, completeness, and formatting—into a single 1-to-5 grade.',
                    'Decompose composite scores into atomic binary checks with concrete anchor examples for pass and fail boundary cases. Re-measure agreement on a fresh pilot batch once the rubric is revised. Investing half a day to raise annotator kappa from 0.45 to 0.80 yields far more statistical power than quadrupling the test-set size under a vague rubric.',
                ],
            },
        ],
    },
    {
        slug: 'handling-missing-data-timeouts-and-survivorship-bias-in-evals',
        title: 'Handling missing data, timeouts, and survivorship bias in evals',
        description: 'Why excluding timed-out, rate-limited, or refused responses inflates apparent accuracy and distorts leaderboard rankings, plus fixed-denominator remedies.',
        category: 'Statistics & Measurement',
        tags: ['missing-data', 'survivorship-bias', 'reliability', 'benchmarks'],
        date: '2026-09-23',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'When dropped rows silently rewrite a leaderboard',
                paragraphs: [
                    'Automated evaluation scripts rarely finish every request cleanly. APIs time out during long reasoning chains, safety filters refuse benign adversarial phrasing, structured-output parsers reject malformed JSON, and context limits truncate oversized prompts. The tempting shortcut in analysis code is to filter out null rows and compute mean accuracy over completed responses.',
                    'That shortcut quietly rewards brittle systems. Suppose two models face 100 multi-step extraction tasks. Model A finishes all 100 and solves 74 correctly, earning 74%. Model B times out or produces unparseable output on the 20 hardest tasks, solves 64 of the remaining 80, and posts 80% accuracy if missing rows are excluded. Dropping failures turns a 10-point deficit in completed tasks into an apparent 6-point victory.',
                ],
            },
            {
                heading: 'Missingness mechanisms in model evaluation harnesses',
                paragraphs: [
                    'Statistician Donald Rubin\'s taxonomy of missing data clarifies when exclusions bias results. Missing Completely At Random (MCAR) occurs when a failure is independent of both the prompt and the model\'s ability—such as a brief regional network outage hitting arbitrary requests. Under true MCAR, excluding affected rows reduces sample size without biasing the expected average.',
                    'Missing At Random (MAR) occurs when missingness depends on observed features like prompt length or image resolution; reweighting or stratifying by those features can partially correct the estimate. Most model failures, however, are Missing Not At Random (MNAR): generation loops, timeouts during difficult search, cautious refusals on nuanced prompts, and broken tool calls happen precisely because the underlying item was hard. No post-hoc averaging trick can eliminate MNAR bias if those rows disappear from the denominator.',
                ],
            },
            {
                heading: 'How complete-case analysis creates survivorship bias',
                paragraphs: [
                    'Averaging over completed responses estimates conditional accuracy—the probability of a correct answer given that the model managed to finish—rather than unconditional task success. In production, users experience the unconditional probability: a timed-out or refused request still fails the task and often triggers expensive retries or manual fallback.',
                    'Survivorship bias compounds across multi-step agent evaluations. If an agent aborts early on complex repositories while a more persistent agent stays engaged through difficult recovery steps, scoring per-step precision over surviving trajectories penalizes the system that actually confronted the hardest states. Conditioning on survival hides reliability differences at the exact point where systems diverge most.',
                ],
            },
            {
                heading: 'Fixed denominators and explicit status accounting',
                paragraphs: [
                    'Rigorous benchmarks separate execution status from item quality while locking the denominator in advance. Every scheduled task stays in the denominator whether it yields a valid answer, an empty response, or a schema violation. Ultimate Bench enforces this discipline by keeping a permanent denominator of 63 per arena and distinguishing INVALID, UNAVAILABLE, and NOT_TESTED statuses explicitly: an UNAVAILABLE Active level contributes zero points without removing its weight or granting official arena ranking.',
                    'Separating failure types in raw logs preserves diagnostic clarity without masking reliability. Distinguish infrastructure faults (HTTP 503 errors, exhausted rate limits) from model-induced failures (timeouts under uniform ceilings, policy refusals, unparseable outputs). Infrastructure errors warrant bounded retries under identical backoff and concurrency policies across all models, whereas model-induced failures belong in the score as zero so speed, instruction following, and stability count alongside raw accuracy.',
                ],
            },
            {
                heading: 'Reporting completion rates and worst-case bounds',
                paragraphs: [
                    'Never report accuracy without reporting coverage alongside it—for instance, "74.0% accuracy across 100/100 completed items" versus "64.0% unconditional accuracy (80.0% across 80/100 completed items)." Putting both numbers in the same row prevents readers from mistaking selective completion for superior reasoning.',
                    'When unavoidable third-party outages prevent rerunning a small subset of items, publish Manski-style sensitivity bounds: score every missing item as 0 for a strict lower bound and as 1 for an upper bound. If two models\' bounds overlap, treat the ranking as provisional until missing cells are resolved rather than extrapolating from survivors.',
                ],
            },
        ],
    },
    {
        slug: 'correlation-causation-and-confounders-in-scaling-charts',
        title: 'Correlation, causation, and confounders in scaling charts',
        description: 'How to read AI capability-over-time and compute-scaling plots critically when training data, inference scaffolding, and benchmark mixes shift together.',
        category: 'Statistics & Measurement',
        tags: ['causation', 'confounders', 'scaling-laws', 'data-analysis'],
        date: '2026-09-11',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'Why smooth trend lines hide messy comparisons',
                paragraphs: [
                    'Few graphics shape AI strategy more than capability-over-time plots and log-compute scaling curves. A straight line climbing across release dates or training FLOPs invites confident extrapolation: double compute, gain ten benchmark points. Yet observational plots compiled from public model releases are fundamentally different from controlled scaling-law experiments.',
                    'In a controlled iso-FLOP ablation, researchers hold architecture, tokenizer, data mixture, and evaluation harness constant while varying one factor—such as parameter count or training tokens—across planned orders of magnitude. Public frontier scatter plots compare models built by different labs in different years under wildly different training recipes. The resulting correlation documents historical progress, not a clean causal effect of any single variable on the horizontal axis.',
                ],
            },
            {
                heading: 'Four confounders bundled into frontier release plots',
                paragraphs: [
                    'First, inference-time scaffolding frequently rides along unannounced. A newer point on a benchmark chart may use Python code execution, web search, multi-turn self-correction, or tens of thousands of reasoning tokens, whereas earlier points reflected single-pass completions. Attributing the combined jump to pretraining scale misidentifies the driver.',
                    'Second, data quality and post-training curricula evolve rapidly independent of raw parameter counts. Better deduplication, domain filtering, and reinforcement learning on verifiable tasks move benchmark scores steeply without adding training FLOPs. Third, public benchmark familiarity accumulates over calendar time as test templates leak into web corpora and synthetic pipelines. Fourth, publication survivorship hides failed or uncompetitive training runs, tilting visible frontier curves upward.',
                ],
            },
            {
                heading: 'Logarithmic axes and nonlinear metric illusions',
                paragraphs: [
                    'Metric nonlinearity can also fabricate dramatic breakpoints out of smooth underlying progress. Consider a multi-step task requiring 10 independent correct decisions, scored by exact match. If a model\'s per-step reliability rises steadily from 60% to 80% to 95%, overall exact-match accuracy jumps from 0.6% (0.6 to the 10th power) to 10.7% to 59.9%. On an exact-match plot, capability appears dormant and then suddenly erupts, even though per-step log-loss improved smoothly throughout.',
                    'Bounded percentage axes distort extrapolation at the top end too. Fitting a linear slope across release dates on a 0% to 100% scale implies an absurd future crossing past 100%. Transforming accuracy into log-odds or pairing binary pass rates with continuous error metrics—such as Brier scores or graded partial credit—exposes steady trends and ceiling compression far more honestly.',
                ],
            },
            {
                heading: 'Anchor bias and mismatched horizontal variables',
                paragraphs: [
                    'Slope estimates on historical charts depend heavily on where the author starts the clock and which models qualify as "frontier." Starting a trend line just before a major paradigm shift or dropping efficient mid-size releases can double the apparent rate of progress. Even when training compute is plotted explicitly, public FLOP estimates often exclude synthetic data generation, hyperparameter sweeps, and reinforcement learning stages, leaving the x-axis inconsistent across vendors.',
                    'Confusing descriptive curve-fitting with causal forecasting leads to costly capacity errors. Observing that benchmark scores correlated with parameter count over three years does not prove that inflating parameters without matching data quality, tokenizer efficiency, and post-training investment will reproduce the same slope. When multiple inputs co-move across time, observational slopes reflect the entire historical package rather than any isolated lever.',
                ],
            },
            {
                heading: 'A disciplined checklist for reading scaling plots',
                paragraphs: [
                    'Before citing a scaling chart in a roadmap or budget decision, inspect five details: whether every plotted model ran under identical prompt templates and tool permissions, whether inference compute is accounted for separately from training compute, whether the benchmark remained static and uncontaminated over the plotted window, how uncertainty intervals behave around sparse frontier points, and whether non-frontier models were omitted.',
                    'Use observational trend charts to summarize broad directional momentum, not to price individual architectural bets. Whenever you need causal answers—such as whether spending budget on longer inference search beats upgrading to a larger base model—rely on controlled head-to-head ablations under a fixed harness.',
                ],
            },
        ],
    },
    {
        slug: 'pareto-frontiers-and-multi-objective-model-selection',
        title: 'Pareto frontiers and multi-objective model selection',
        description: 'How Pareto dominance lets teams compare accuracy, latency, and token cost simultaneously without hiding trade-offs inside arbitrary composite scores.',
        category: 'Statistics & Measurement',
        tags: ['pareto-frontier', 'multi-objective', 'model-selection', 'decision-theory'],
        date: '2026-08-30',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'The danger of collapsing three objectives into one number',
                paragraphs: [
                    'Selecting a model for production is almost never a single-objective problem. Teams balance task accuracy, tail latency (such as p95 end-to-end response time), and total operating cost per thousand requests. A frequent shortcut is inventing a composite index—such as accuracy divided by price per million tokens, or accuracy minus a fixed penalty per second of latency—to restore a tidy single leaderboard.',
                    'Arbitrary ratios hide catastrophic trade-offs. Dividing accuracy by token price can rank a cheap model with 42% accuracy above a reliable model with 91% accuracy if the cheap model costs one-tenth as much, even though 42% accuracy is unusable. Worse, simple linear penalties change their winner whenever units or currency baselines shift. Keeping capability, latency, and cost on separate axes preserves the true structure of the decision.',
                ],
            },
            {
                heading: 'Pareto dominance and the efficiency frontier',
                paragraphs: [
                    'Multi-objective optimization replaces arbitrary composite weights with Pareto dominance. Candidate A dominates Candidate B if A is at least as good as B on every objective and strictly better on at least one—for example, matching or exceeding B\'s accuracy while costing less and responding faster. Any dominated model can be discarded objectively without guessing stakeholder preferences.',
                    'The remaining non-dominated candidates form the Pareto frontier. Every step along the frontier involves a real trade-off: gaining higher accuracy requires paying more or waiting longer. Ultimate Bench follows this principle by keeping canonical Overall scores separate from its transparent 75% input / 25% output blended token price, letting readers inspect the frontier directly instead of baking price assumptions into capability ranks.',
                ],
            },
            {
                heading: 'Why linear weights miss valuable mid-tier models',
                paragraphs: [
                    'Teams that try to trace the frontier by sweeping linear utility scores—maximizing accuracy minus lambda times cost across values of lambda—run into a geometric blind spot. Linear combinations can locate points lying on the outer convex hull of the frontier, yet they skip non-dominated models sitting inside slight concavities between a budget option and a premium flagship.',
                    'Constraint-based selection avoids that trap cleanly. Instead of inventing an artificial dollar value for one percentage point of accuracy, set hard operational guardrails—such as p95 latency under 2.5 seconds and unit cost under $0.005 per workflow—and pick the highest-accuracy model inside the feasible box. Sweeping the constraint boundary reveals every non-dominated point, convex or not.',
                ],
            },
            {
                heading: 'Handling measurement noise along the frontier',
                paragraphs: [
                    'Pareto charts look deceptively crisp when plotted as dots without error bars. On a 150-item test set, a candidate sitting 0.6 percentage points ahead of a neighbor at similar price is not meaningfully dominant; re-running on another sample could flip their order. Likewise, published list token prices diverge from effective workload cost once prompt caching, verbose reasoning tokens, and failure retries are factored in.',
                    'Use epsilon-dominance to prevent premature pruning: retain any candidate that falls within a practical noise band—say one paired standard error of accuracy or 10% effective cost—of the frontier. Plotting confidence bars on capability alongside measured effective cost (tokens per completed task including retries) distinguishes genuine frontier leaders from noisy ties.',
                ],
            },
            {
                heading: 'Turning a frontier into a tiered routing policy',
                paragraphs: [
                    'Inspecting the shape of the Pareto frontier often reveals a pronounced "knee" where marginal accuracy per dollar flattens sharply. Moving from an entry-tier model to a mid-tier knee model might buy 18 percentage points of accuracy for a modest cost increase, whereas jumping to the top flagship buys another 2 points at four times the bill.',
                    'Rather than forcing all traffic onto one frontier point, teams can combine two points via cascading or confidence-based routing. Send routine requests to the fast knee model, verify outputs with lightweight programmatic checks or calibrated uncertainty scores, and escalate ambiguous cases to the top-accuracy model. That hybrid system frequently achieves a combined cost-accuracy point that strictly dominates every individual model on the static frontier.',
                ],
            },
        ],
    },
    {
        slug: 'multiple-comparisons-and-cherry-picking-in-benchmark-reports',
        title: 'Multiple comparisons and cherry-picking in benchmark reports',
        description: 'Why testing twenty prompt variants and reporting only the highest score inflates false wins, and how holdout splits and multiplicity corrections restore rigor.',
        category: 'Statistics & Measurement',
        tags: ['multiple-comparisons', 'cherry-picking', 'p-hacking', 'statistics'],
        date: '2026-08-10',
        readingTime: '5 min read',
        sections: [
            {
                heading: 'The arithmetic of finding a win by pure chance',
                paragraphs: [
                    'When an engineer evaluates a single hypothesis at a 5% significance level (alpha = 0.05), there is a 1-in-20 chance of declaring an improvement when none exists. Modern AI experimentation rarely runs a single test. Teams routinely try 20 system prompt phrasings, several temperature settings, multiple few-shot selections, and half a dozen post-processing rules against the same benchmark split.',
                    'Each extra comparison compounds the false-positive risk. Across m independent null tests at alpha = 0.05, the probability of observing at least one spurious "significant" winner equals 1 minus 0.95 raised to the power m. At m = 5 variants, that family-wise error rate is already 22.6%. At m = 20 variants, it climbs to 64.2%. Publishing the lone variant that cleared p < 0.05 without mentioning the 19 quiet failures turns noise into a headline.',
                ],
            },
            {
                heading: "Selection bias and the winner's curse in prompt tuning",
                paragraphs: [
                    'The distortion persists even when teams never compute a p-value. Taking the maximum of k noisy estimates introduces a predictable upward bias known as the winner\'s curse. Suppose 20 prompt variations all have identical true accuracy of 70% on a 100-item evaluation set, where each independent measurement carries a standard error near 4.6 percentage points.',
                    'Even if all 20 prompts are equally capable, the luckiest draw among 20 fluctuates roughly 1.8 to 2 standard errors above the mean, landing around 78% to 79%. Reporting that peak score claims an illusory 8-to-9-point breakthrough that evaporates immediately when the prompt runs on fresh production queries. On small test sets, intensive prompt search frequently fits test-set quirks rather than general instruction clarity.',
                ],
            },
            {
                heading: 'Bonferroni, Holm, and false discovery rate adjustments',
                paragraphs: [
                    'Classical multiplicity corrections control false positives when multiple formal comparisons must be reported together. The Bonferroni adjustment divides the significance threshold by the number of tests m—requiring p < 0.0025 instead of 0.05 across 20 comparisons. Holm-Bonferroni achieves the same family-wise error guarantee with strictly better power by sorting p-values from smallest to largest and comparing the kth smallest against alpha divided by (m minus k plus 1).',
                    'When screening dozens of exploratory ablation arms or subgroup slices, strict family-wise control can become overly conservative and hide genuine signals. The Benjamini-Hochberg procedure instead controls the False Discovery Rate (FDR)—the expected proportion of false positives among all flagged improvements—providing a disciplined middle ground for large-scale model diagnostics.',
                ],
            },
            {
                heading: 'Holdout splits beat post-hoc math for prompt search',
                paragraphs: [
                    'In applied prompt and pipeline optimization, structural separation is cleaner and stronger than post-hoc p-value penalties. Partition labeled examples into a development set for iterative tuning and a locked holdout test set reserved for final scoring. Explore as many prompt variants, retrieval settings, and few-shot layouts as needed on the development split, choose one candidate, and run it once on the holdout set.',
                    'Guard the holdout set strictly against adaptive overfitting. Every time a team inspects errors on the holdout set, tweaks the prompt to fix them, and re-evaluates on the same holdout, information leaks across the boundary. After five or six rounds of peeking, the holdout ceases to be an unbiased estimate and suffers the same inflation as the development split.',
                ],
            },
            {
                heading: 'Disclosure standards for credible benchmark claims',
                paragraphs: [
                    'Credible evaluation reports make the search effort visible. Alongside the winning score, state how many prompt templates, decoding configurations, and model checkpoints were screened, whether the primary metric was fixed before testing, and how the selected configuration performed on untouched data.',
                    'Reporting the median and interquartile range across reasonable prompt paraphrases alongside the peak run tells readers far more than a single tuned maximum. A model that scores reliably across ordinary phrasing is far safer to deploy than one that reaches a high peak through fragile prompt alchemy.',
                ],
            },
        ],
    },
];
