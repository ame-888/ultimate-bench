export const ARTICLE_CATEGORIES = [
    'Evaluation & Benchmarks',
    'Computer Vision & Multimodal',
    'Search, RAG & Retrieval',
    'Chess & Strategic AI',
    'Model Economics & Pricing',
    'AI Architecture & Training',
    'Hardware & Inference Systems',
    'AI Software Engineering',
    'Statistics & Measurement',
    'Governance & Transparency',
] as const;

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

export interface ArticleSection {
    readonly heading: string;
    readonly paragraphs: readonly string[];
}

export interface Article {
    readonly slug: string;
    readonly title: string;
    readonly description: string;
    readonly category: ArticleCategory;
    readonly tags: readonly string[];
    readonly date: string;
    readonly readingTime: string;
    readonly sections: readonly ArticleSection[];
}
