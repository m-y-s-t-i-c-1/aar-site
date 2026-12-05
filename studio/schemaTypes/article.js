import { defineType, defineField } from 'sanity';
// Interogat in src/insights.js si src/insight.js
// {title, slug.current, publishedAt, excerpt, category, cover.asset->url, cover.alt, body[] (blocks + image cu alt)}
export default defineType({
  name: 'article', title: 'Article', type: 'document',
  orderings: [{ title: 'Newest first', name: 'dateDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  fields: [
    defineField({ name: 'title', type: 'string', validation: R => R.required() }),
    defineField({ name: 'slug', type: 'slug', options: { source: 'title' }, validation: R => R.required() }),
    defineField({ name: 'publishedAt', type: 'datetime', validation: R => R.required() }),
    defineField({ name: 'category', type: 'string' }),
    defineField({ name: 'excerpt', type: 'text', rows: 3, validation: R => R.max(200) }),
    defineField({ name: 'cover', type: 'image', options: { hotspot: true }, fields: [defineField({ name: 'alt', type: 'string' })] }),
    defineField({ name: 'body', type: 'array', of: [
      { type: 'block' },
      { type: 'image', fields: [defineField({ name: 'alt', type: 'string' })] },
    ] }),
  ],
  preview: { select: { title: 'title', subtitle: 'category', media: 'cover' } },
});
