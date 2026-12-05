import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const bundle = `/tmp/ultimate-bench-articles-${process.pid}.mjs`;
execFileSync('node_modules/.bin/esbuild', ['test/articles-api.ts', '--bundle', '--platform=node', '--format=esm', `--outfile=${bundle}`]);
const { articles, ARTICLE_CATEGORIES } = await import(pathToFileURL(bundle));

const ORIGINAL_SLUGS = new Set([
    'how-to-read-ai-benchmark',
    'cost-adjusted-ai-scores',
    'build-a-small-model-evaluation',
]);

test('article catalog includes the 3 original articles plus 100 new articles across all categories', () => {
    assert.equal(articles.length, 103);
    for (const slug of ORIGINAL_SLUGS) {
        assert.ok(articles.some((article) => article.slug === slug), `Missing original article: ${slug}`);
    }
    const categorySet = new Set(ARTICLE_CATEGORIES);
    const counts = new Map();
    for (const article of articles) {
        assert.ok(categorySet.has(article.category), `Unknown category "${article.category}" on ${article.slug}`);
        counts.set(article.category, (counts.get(article.category) ?? 0) + 1);
    }
    for (const category of ARTICLE_CATEGORIES) {
        assert.ok((counts.get(category) ?? 0) >= 10, `Category "${category}" has fewer than 10 articles`);
    }
});

test('article metadata, slugs, dates, SEO descriptions, and tags are unique and valid', () => {
    const slugs = new Set();
    const titles = new Set();
    const descriptions = new Set();
    for (let i = 0; i < articles.length; i += 1) {
        const article = articles[i];
        assert.match(article.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `Invalid slug: ${article.slug}`);
        assert.equal(slugs.has(article.slug), false, `Duplicate slug: ${article.slug}`);
        slugs.add(article.slug);

        assert.equal(titles.has(article.title), false, `Duplicate title: ${article.title}`);
        titles.add(article.title);

        assert.equal(descriptions.has(article.description), false, `Duplicate description on ${article.slug}`);
        descriptions.add(article.description);
        assert.ok(
            article.description.length >= 90 && article.description.length <= 185,
            `Description length out of bounds (${article.description.length}) on ${article.slug}`,
        );

        assert.match(article.date, /^\d{4}-\d{2}-\d{2}$/, `Invalid ISO date on ${article.slug}`);
        assert.ok(article.date <= '2026-12-05', `Future date ${article.date} on ${article.slug}`);
        assert.ok(article.date >= '2026-07-27', `Unexpectedly old date ${article.date} on ${article.slug}`);
        if (i > 0) {
            assert.ok(
                articles[i - 1].date >= article.date,
                `Articles not sorted newest-first at ${article.slug} (${article.date} after ${articles[i - 1].date})`,
            );
        }

        assert.match(article.readingTime, /^\d+ min read$/, `Invalid readingTime on ${article.slug}`);
        assert.ok(Array.isArray(article.tags) && article.tags.length >= 2 && article.tags.length <= 5, `Invalid tags on ${article.slug}`);
        for (const tag of article.tags) {
            assert.ok(typeof tag === 'string' && tag.trim().length >= 2, `Empty tag on ${article.slug}`);
        }
    }
});

test('all articles meet substantive editorial depth, uniqueness, and Ultimate Bench guideline checks', () => {
    const seenParagraphs = new Set();
    const bannedPatterns = [
        /progression-gated|failed prerequisite|passesProgressionGate|PROGRESSION_GATED|attempts Level|only after/i,
        /Position ID\s*[#:=-]?\s*\d{1,3}/i,
        /in today's (?:fast-paced|rapidly evolving)/i,
        /\bIn conclusion,/i,
        /excludes? an? Unavailable active level and its weight/i,
    ];

    for (const article of articles) {
        const isOriginal = ORIGINAL_SLUGS.has(article.slug);
        assert.ok(
            article.sections.length >= (isOriginal ? 3 : 4),
            `Too few sections (${article.sections.length}) on ${article.slug}`,
        );

        const fullTextParts = [article.title, article.description];
        let words = 0;

        for (const section of article.sections) {
            assert.ok(section.heading.trim().length >= 5, `Short heading on ${article.slug}`);
            assert.ok(section.paragraphs.length >= 2, `Section "${section.heading}" on ${article.slug} needs at least 2 paragraphs`);
            fullTextParts.push(section.heading);
            for (const paragraph of section.paragraphs) {
                const normalized = paragraph.trim().replace(/\s+/g, ' ');
                assert.ok(normalized.length >= 80, `Thin paragraph on ${article.slug}: ${normalized.slice(0, 60)}`);
                assert.equal(seenParagraphs.has(normalized), false, `Duplicate paragraph detected on ${article.slug}`);
                seenParagraphs.add(normalized);
                words += normalized.split(' ').length;
                fullTextParts.push(normalized);
            }
        }

        if (!isOriginal) {
            assert.ok(words >= 450, `Article ${article.slug} has only ${words} words (minimum 450)`);
        }

        const fullText = fullTextParts.join('\n');
        for (const pattern of bannedPatterns) {
            assert.doesNotMatch(fullText, pattern, `Guideline pattern ${pattern} matched in ${article.slug}`);
        }
    }
});
