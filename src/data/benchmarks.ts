export const benchmarks = {
    levels: [
        { id: 'lvl1', name: 'Level 1' },
        { id: 'lvl2', name: 'Level 2' },
        { id: 'lvl3', name: 'Level 3' }
    ],
    models: [
        {
            name: 'GPT-6.2 Sol (high)',
            scores: {
                'lvl1': 100,
                'lvl2': 90,
                'lvl3': 90,
                'lvl4': 72,
                'lvl5': 25,
                'lvl6': 21
            }
        },
        {
            name: 'Gemini 4 Neon (high)',
            scores: {
                'lvl1': 100,
                'lvl2': 89,
                'lvl3': 88,
                'lvl4': 98,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Gemini 4.0 Argon',
            comparison: { group: 'gemini-4-0-argon-code', condition: 'Code execution available' },
            scores: {
                'lvl1': 93,
                'lvl2': 94,
                'lvl3': 84,
                'lvl4': 71,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Gemini 4.0 Argon (without code execution)',
            comparison: { group: 'gemini-4-0-argon-code', condition: 'Code execution unavailable', baseline: true },
            scores: {
                'lvl1': 85,
                'lvl2': 85,
                'lvl3': 79,
                'lvl4': 35,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Muse Spark 1.1',
            scores: {
                'lvl1': 68,
                'lvl2': 40,
                'lvl3': 41,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'GPT-5.4',
            scores: {
                'lvl1': 72,
                'lvl2': 62,
                'lvl3': 55,
                'lvl4': 7,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'GPT-5.5 Instant (0529)',
            scores: {
                'lvl1': 48,
                'lvl2': 33,
                'lvl3': 34,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'GPT-5.4 Thinking Mini',
            scores: {
                'lvl1': 35,
                'lvl2': 38,
                'lvl3': 34,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Claude 4.5 Sonnet (adaptive thinking)',
            scores: {
                'lvl1': 24,
                'lvl2': 4,
                'lvl3': 0,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Claude 4.5 Haiku (adaptive thinking)',
            scores: {
                'lvl1': 6,
                'lvl2': 1,
                'lvl3': 2,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Gemini 3.5 Flash',
            comparison: { group: 'gemini-3-5-flash-code', condition: 'Code execution available' },
            scores: {
                'lvl1': 84,
                'lvl2': 92,
                'lvl3': 77,
                'lvl4': 'INVALID',
                'lvl5': 'INVALID',
                'lvl6': 0
            }
        },
        {
            name: 'Gemini 3.7 Flash (without code execution)',
            scores: {
                'lvl1': 84,
                'lvl2': 83,
                'lvl3': 74,
                'lvl4': 13,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Gemini 3.7 Flash',
            scores: {
                'lvl1': 90,
                'lvl2': 88,
                'lvl3': 82,
                'lvl4': 'INVALID',
                'lvl5': 'INVALID',
                'lvl6': 0
            }
        },
        {
            name: 'Claude 4.6 Sonnet (max thinking)',
            scores: {
                'lvl1': 14,
                'lvl2': 6,
                'lvl3': 6,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Claude 4.6 Sonnet (adaptive thinking)',
            scores: {
                'lvl1': 12,
                'lvl2': 5,
                'lvl3': 2,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            },
        },
        {
            name: 'Gemini 3.5 Flash (without code execution)',
            comparison: { group: 'gemini-3-5-flash-code', condition: 'Code execution unavailable', baseline: true },
            scores: {
                'lvl1': 79,
                'lvl2': 76,
                'lvl3': 64,
                'lvl4': 12,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Gemini 3.1 Pro Preview (without code execution)',
            comparison: { group: 'gemini-3-1-pro-code', condition: 'Code execution unavailable', baseline: true },
            scores: {
                'lvl1': 75,
                'lvl2': 64,
                'lvl3': 62,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            },
        },
        {
            name: 'Gemini 3.1 Pro Preview',
            comparison: { group: 'gemini-3-1-pro-code', condition: 'Code execution available' },
            scores: {
                'lvl1': 84,
                'lvl2': 73,
                'lvl3': 56,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            },
        },
        {
            name: 'Gemini 3.1 Flashlite GA (without code execution)',
            comparison: { group: 'gemini-3-1-flashlite-code', condition: 'Code execution unavailable', baseline: true },
            scores: {
                'lvl1': 38,
                'lvl2': 33,
                'lvl3': 39,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Gemini 3.1 Flashlite GA',
            comparison: { group: 'gemini-3-1-flashlite-code', condition: 'Code execution available' },
            scores: {
                'lvl1': 40,
                'lvl2': 33,
                'lvl3': 43,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Gemini 3.0 Flash Preview',
            comparison: { group: 'gemini-3-0-flash-code', condition: 'Code execution available' },
            scores: {
                'lvl1': 85,
                'lvl2': 61,
                'lvl3': 66,
                'lvl4': 4,
                'lvl5': 0,
                'lvl6': 0
            },
        },
        {
            name: 'Gemini 2.5 Pro (without code execution)',
            scores: {
                'lvl1': 40,
                'lvl2': 32,
                'lvl3': 44,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Gemini 3.0 Pro Preview (without code execution)',
            scores: {
                'lvl1': 42,
                'lvl2': 50,
                'lvl3': 35,
                'lvl4': 2,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Gemini 3.1 Flashlite Preview (without code execution)',
            scores: {
                'lvl1': 30,
                'lvl2': 29,
                'lvl3': 63,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Gemini 3.0 Flash Preview (without code execution)',
            comparison: { group: 'gemini-3-0-flash-code', condition: 'Code execution unavailable', baseline: true },
            scores: {
                'lvl1': 81,
                'lvl2': 60,
                'lvl3': 54,
                'lvl4': 3,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Gemini 2.5 Flash (without code execution)',
            scores: {
                'lvl1': 6,
                'lvl2': 11,
                'lvl3': 13,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Grok 4.20 Expert',
            scores: {
                'lvl1': 10,
                'lvl2': 7,
                'lvl3': 3,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            },
        },
        {
            name: 'Muse Spark (thinking)',
            scores: {
                'lvl1': 'INVALID',
                'lvl2': 'INVALID',
                'lvl3': 'INVALID',
                'lvl4': 'INVALID',
                'lvl5': 'INVALID',
                'lvl6': 0
            }
        },
        {
            name: 'GPT-5.5 Instant (0505)',
            scores: {
                'lvl1': 30,
                'lvl2': 38,
                'lvl3': 19,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Grok 4.3 Fast',
            scores: {
                'lvl1': 6,
                'lvl2': 4,
                'lvl3': 0,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'GPT-5.5',
            scores: {
                'lvl1': 71,
                'lvl2': 64,
                'lvl3': 64,
                'lvl4': 7,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'GPT-5.5 Instant (0624)',
            scores: {
                'lvl1': 42,
                'lvl2': 34,
                'lvl3': 35,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'GPT-6 Sol (High)',
            scores: {
                'lvl1': 95,
                'lvl2': 80,
                'lvl3': 80,
                'lvl4': 26,
                'lvl5': 8,
                'lvl6': 0
            }
        },
        {
            name: 'GPT-5.6 Sol (high) - JULY',
            scores: {
                'lvl1': 86,
                'lvl2': 71,
                'lvl3': 65,
                'lvl4': 25,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'GPT-5.6 Sol (high) - AUGUST',
            scores: {
                'lvl1': 92,
                'lvl2': 84,
                'lvl3': 85,
                'lvl4': 50,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Claude 5 Fable (high)',
            scores: {
                'lvl1': 72,
                'lvl2': 71,
                'lvl3': 49,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Gemini 3.6 Flash (without code execution)',
            scores: {
                'lvl1': 74,
                'lvl2': 67,
                'lvl3': 60,
                'lvl4': 3,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Gemini 3.6 Flash',
            scores: {
                'lvl1': 91,
                'lvl2': 87,
                'lvl3': 80,
                'lvl4': 'INVALID',
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Claude 4.8 Opus (high)',
            scores: {
                'lvl1': 60,
                'lvl2': 57,
                'lvl3': 55,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Claude 5 Opus (high)',
            scores: {
                'lvl1': 50,
                'lvl2': 26,
                'lvl3': 19,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Grok 4.5 Fast',
            scores: {
                'lvl1': 26,
                'lvl2': 9,
                'lvl3': 3,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Grok 4.5 Expert',
            scores: {
                'lvl1': 25,
                'lvl2': 19,
                'lvl3': 3,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Grok 4.7 Fast',
            scores: {
                'lvl1': 49,
                'lvl2': 23,
                'lvl3': 9,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Grok 4.7 Expert',
            scores: {
                'lvl1': 45,
                'lvl2': 19,
                'lvl3': 23,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        },
        {
            name: 'Claude 3 Opus',
            scores: {
                'lvl1': 0,
                'lvl2': 0,
                'lvl3': 0,
                'lvl4': 0,
                'lvl5': 0,
                'lvl6': 0
            }
        }
    ],
    dataRetrieval: [
        { name: 'GPT-6.2 Sol (high)', scores: { worm: 53, koala: 41, crow: 29, octopus: 7 } },
        { name: 'Gemini 4 Neon (high)', scores: { worm: 54, koala: 52, crow: 57, octopus: 0 } },
        { name: 'Muse Spark 1.1', scores: { worm: 24, koala: 'INVALID', crow: 11, octopus: 0 } },
        { name: 'Gemini 3.6 Flash (without code execution)', scores: { worm: 32, koala: 'INVALID', crow: 20, octopus: 'INVALID' } },
        { name: 'Gemini 3.6 Flash', scores: { worm: 24, koala: 'INVALID', crow: 'INVALID', octopus: 'INVALID' } },
        { name: 'Gemini 3.7 Flash (without code execution)', scores: { worm: 26, koala: 'INVALID', crow: 20, octopus: 'INVALID' } },
        { name: 'Gemini 3.7 Flash', scores: { worm: 30, koala: 'INVALID', crow: 20, octopus: 'INVALID' } },
        { name: 'Claude 4.6 Sonnet (max thinking)', scores: { worm: 11, koala: 20, crow: 10, octopus: 0 } },
        { name: 'GPT-5.5 Instant (0529)', scores: { worm: 28, koala: 1, crow: 0, octopus: 0 } },
        { name: 'Gemini 3.5 Flash (without code execution)', scores: { worm: 16, koala: 'INVALID', crow: 'INVALID', octopus: 'INVALID' } },
        { name: 'Grok 4.20 Expert', scores: { worm: 24, koala: "UNAVAILABLE", crow: "UNAVAILABLE", octopus: "UNAVAILABLE" }, },
        { name: 'Grok 4.3 Fast', scores: { worm: 27, koala: 21, crow: 7, octopus: 0 } },
        { name: 'Gemini 3.1 Pro Preview (without code execution)', scores: { worm: 20, koala: 11, crow: 11, octopus: 0 } },
        { name: 'Gemini 3.1 Pro Preview', scores: { worm: 21, koala: 'INVALID', crow: 14, octopus: 0 } },
        { name: 'Muse Spark (thinking)', scores: { worm: 13, koala: 'INVALID', crow: 'INVALID', octopus: 'INVALID' } },
        { name: 'Claude 4.6 Sonnet (adaptive thinking)', scores: { worm: 9, koala: 10, crow: 3, octopus: 0 }, },
        { name: 'GPT-5.5 Instant (0505)', scores: { worm: 34, koala: 3, crow: 0, octopus: 0 } },
        { name: 'Gemini 3.1 Flashlite GA (without code execution)', scores: { worm: 16, koala: 14, crow: 8, octopus: 0 } },
        { name: 'Gemini 3.0 Flash Preview (without code execution)', scores: { worm: 15, koala: 19, crow: 2, octopus: 0 } },
        { name: 'GPT-5.5', scores: { worm: 29, koala: 30, crow: 18, octopus: 0 } },
        { name: 'GPT-6 Sol (High)', scores: { worm: 43, koala: 33, crow: 28, octopus: 0 } },
        { name: 'GPT-5.6 Sol (high) - JULY', scores: { worm: 51, koala: 46, crow: 36, octopus: 3 } },
        { name: 'GPT-5.6 Sol (high) - AUGUST', scores: { worm: 57, koala: 49, crow: 33, octopus: 16 } },
        { name: 'Claude 5 Fable (high)', scores: { worm: 30, koala: 19, crow: 6, octopus: 0 } },
        { name: 'Claude 4.8 Opus (high)', scores: { worm: 14, koala: 0, crow: 0, octopus: 0 } },
        { name: 'Claude 5 Opus (high)', scores: { worm: 25, koala: 1, crow: 0, octopus: 0 } },
        { name: 'Grok 4.5 Fast', scores: { worm: 21, koala: 12, crow: 7, octopus: 0 } },
        { name: 'Grok 4.5 Expert', scores: { worm: 26, koala: 18, crow: 9, octopus: 0 } },
        { name: 'Claude 3 Opus', scores: { worm: 0, koala: 0, crow: 0, octopus: 0 } }
    ],
    chessModels: [
        // The supplied sixth value is Hydra: 0. Hydra is Locked, so its reserved zero is not a publishable model result.
        { name: 'GPT-6 Sol (High)', scores: { mouse: 66, spider: 60, wolf: 15, hawk: 0, python: 0 } },
        { name: 'Muse Spark 1.1', scores: { mouse: 0, spider: 0, wolf: 0, hawk: 0, python: 0 } },
        { name: 'Gemini 3.6 Flash (without code execution)', scores: { mouse: 65, spider: 34, wolf: 22, hawk: 0, python: 0 } },
        { name: 'Gemini 3.7 Flash (without code execution)', scores: { mouse: 84, spider: 65, wolf: 41, hawk: 0, python: 0 } },
        { name: 'Gemini 3.1 Flashlite GA (without code execution)', scores: { mouse: 0, spider: 0, wolf: 0, hawk: 0, python: 0 } },
        { name: 'Grok 4.3 Fast', scores: { mouse: 0, spider: 0, wolf: 0, hawk: 0, python: 0 } },
        { name: 'Gemini 3.1 Pro Preview (without code execution)', scores: { mouse: 75, spider: 91, wolf: 100, hawk: 0, python: 0 } },
        { name: 'GPT-5.5 Instant (0505)', scores: { mouse: 0, spider: 0, wolf: 0, hawk: 0, python: 0 } },
        { name: 'GPT-5.5 Instant (0529)', scores: { mouse: 0, spider: 0, wolf: 0, hawk: 0, python: 0 } },
        { name: 'Gemini 3.5 Flash (without code execution)', scores: { mouse: 40, spider: 43, wolf: 17, hawk: 0, python: 0 } },
        { name: 'Claude 4.6 Sonnet (max thinking)', scores: { mouse: 0, spider: 0, wolf: 0, hawk: 0, python: 0 } },
        { name: 'Claude 4.6 Sonnet (adaptive thinking)', scores: { mouse: 0, spider: 0, wolf: 0, hawk: 0, python: 0 } },
        { name: 'Muse Spark (thinking)', scores: { mouse: 3, spider: 0, wolf: 0, hawk: 0, python: 0 } },
        { name: 'Gemini 3.0 Flash Preview (without code execution)', scores: { mouse: 24, spider: 0, wolf: 0, hawk: 0, python: 0 } },
        { name: 'GPT-5.5', scores: { mouse: 39, spider: 48, wolf: 22, hawk: 0, python: 0 } },
        { name: 'GPT-5.6 Sol (high) - JULY', scores: { mouse: 97, spider: 68, wolf: 59, hawk: 0, python: 0 } },
        // The supplied sixth value is Hydra: 0. Hydra is Locked, so its reserved zero is not a publishable model result.
        { name: 'GPT-5.6 Sol (high) - AUGUST', scores: { mouse: 51, spider: 25, wolf: 0, hawk: 0, python: 0 } },
        { name: 'Claude 5 Fable (high)', scores: { mouse: 38, spider: 20, wolf: 15, hawk: 0, python: 0 } },
        { name: 'Claude 3 Opus', scores: { mouse: 0, spider: 0, wolf: 0, hawk: 0, python: 0 } },
        { name: 'Claude 4.8 Opus (high)', scores: { mouse: 56, spider: 94, wolf: 25, hawk: 0, python: 0 } },
        { name: 'Claude 5 Opus (high)', scores: { mouse: 62, spider: 28, wolf: 43, hawk: 0, python: 0 } },
        // The supplied sixth value is Hydra: 0. Hydra is Locked, so its reserved zero is not a publishable model result.
        { name: 'Grok 4.5 Fast', scores: { mouse: 2, spider: 0, wolf: 0, hawk: 0, python: 0 } },
        { name: 'Grok 4.5 Expert', scores: { mouse: 16, spider: 0, wolf: 0, hawk: 0, python: 0 } }
    ]
};
