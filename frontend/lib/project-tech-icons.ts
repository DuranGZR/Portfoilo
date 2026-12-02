export interface TechBadgeMeta {
  iconSrc?: string;
  monogram: string;
}

const EXACT_ICON_RULES: Array<[RegExp, TechBadgeMeta]> = [
  [/fastapi/i, { iconSrc: '/images/skills/fastapi.svg', monogram: 'FA' }],
  [/python/i, { iconSrc: '/images/skills/python.svg', monogram: 'PY' }],
  [/postgresql|pgvector/i, { iconSrc: '/images/skills/postgresql.svg', monogram: 'PG' }],
  [/docker/i, { iconSrc: '/images/skills/docker.svg', monogram: 'DK' }],
  [/react/i, { iconSrc: '/images/logos/react.png', monogram: 'RC' }],
  [/pytorch/i, { iconSrc: '/images/skills/pytorch.svg', monogram: 'PT' }],
  [/tensorflow/i, { iconSrc: '/images/skills/tensorflow.svg', monogram: 'TF' }],
  [/opencv/i, { iconSrc: '/images/skills/opencv.svg', monogram: 'CV' }],
  [/ollama/i, { iconSrc: '/images/skills/ollama.svg', monogram: 'OL' }],
  [/numpy/i, { iconSrc: '/images/skills/numpy.svg', monogram: 'NP' }],
  [/pandas/i, { iconSrc: '/images/skills/pandas.svg', monogram: 'PD' }],
  [/scikit/i, { iconSrc: '/images/skills/scikitlearn.svg', monogram: 'SK' }],
  [/kotlin/i, { iconSrc: '/images/skills/kotlin.svg', monogram: 'KT' }],
  [/java(?!script)/i, { iconSrc: '/images/skills/java.svg', monogram: 'JV' }],
  [/c#|csharp/i, { iconSrc: '/images/skills/csharp.svg', monogram: 'C#' }],
  [/django/i, { iconSrc: '/images/logos/django.png', monogram: 'DJ' }],
  [/flask/i, { iconSrc: '/images/logos/flask.png', monogram: 'FL' }],
  [/mysql/i, { iconSrc: '/images/logos/mysql.png', monogram: 'MY' }],
  [/git/i, { iconSrc: '/images/skills/git.svg', monogram: 'GT' }],
  [/sqlalchemy/i, { iconSrc: '/images/skills/sql.svg', monogram: 'SA' }],
  [/\bsql\b/i, { iconSrc: '/images/skills/sql.svg', monogram: 'SQ' }],
  [/typescript/i, { monogram: 'TS' }],
  [/next\.?js/i, { monogram: 'NX' }],
  [/nuxt/i, { monogram: 'NU' }],
  [/\bvue\b/i, { monogram: 'VU' }],
  [/vite/i, { monogram: 'VT' }],
  [/webpack/i, { monogram: 'WP' }],
  [/turbopack/i, { monogram: 'TB' }],
  [/rust|pyo3/i, { monogram: 'RS' }],
  [/redis/i, { monogram: 'RD' }],
  [/qdrant/i, { monogram: 'QD' }],
  [/celery/i, { monogram: 'CL' }],
  [/gemini/i, { monogram: 'GM' }],
  [/groq|llama/i, { monogram: 'GQ' }],
  [/huggingface|bge/i, { monogram: 'HF' }],
  [/langfuse/i, { monogram: 'LF' }],
  [/pymupdf/i, { monogram: 'PF' }],
  [/firebase/i, { monogram: 'FB' }],
  [/node\.?js/i, { monogram: 'NJ' }],
  [/express/i, { monogram: 'EX' }],
  [/expo/i, { monogram: 'XP' }],
  [/tailwind/i, { monogram: 'TW' }],
  [/alembic/i, { monogram: 'AL' }],
  [/argon2/i, { monogram: 'AG' }],
  [/resend/i, { monogram: 'RS' }],
  [/nginx/i, { monogram: 'NG' }],
  [/zustand|tanstack/i, { monogram: 'ST' }],
  [/apscheduler/i, { monogram: 'AP' }],
  [/slowapi/i, { monogram: 'RL' }],
  [/browser/i, { monogram: 'DM' }],
];

/**
 * Resolves a project tag string into a matching `#skills` asset icon or
 * architectural two-letter monogram for modular dossier badges.
 */
export function resolveTechBadge(tag: string): TechBadgeMeta {
  for (const [pattern, meta] of EXACT_ICON_RULES) {
    if (pattern.test(tag)) {
      return meta;
    }
  }

  const normalized = tag.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return {
    monogram: normalized.slice(0, 2) || '•',
  };
}
