import { defineType, defineField } from 'sanity';
// Interogat in src/content.js: loadProjects(). Campurile lipsa se completeaza din fallback-ul din cod.
export default defineType({
  name: 'project', title: 'Project', type: 'document',
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  fields: [
    defineField({ name: 'title', type: 'string', validation: R => R.required() }),
    defineField({ name: 'slug', type: 'slug', options: { source: 'title' } }),
    defineField({ name: 'order', type: 'number' }),
    defineField({ name: 'cat', title: 'Category', type: 'string', options: { list: [{ title: 'Growth', value: 'growth' }, { title: 'Product', value: 'product' }, { title: 'Data', value: 'data' }] } }),
    defineField({ name: 'role', type: 'string' }),
    defineField({ name: 'result', type: 'string' }),
    defineField({ name: 'summary', type: 'text', rows: 3 }),
    defineField({ name: 'tools', type: 'array', of: [{ type: 'string' }] }),
    defineField({ name: 'color1', type: 'string', description: 'Hex, ex. #7a1220' }),
    defineField({ name: 'color2', type: 'string' }),
    defineField({ name: 'image', title: 'Cover image', type: 'image', options: { hotspot: true }, fields: [defineField({ name: 'alt', type: 'string' })] }),
    defineField({ name: 'brief', type: 'text', rows: 2 }),
    defineField({ name: 'approach', type: 'array', of: [{ type: 'string' }] }),
    defineField({ name: 'outcome', type: 'text', rows: 2 }),
    defineField({ name: 'metrics', type: 'array', of: [{ type: 'object', fields: [defineField({ name: 'value', type: 'string' }), defineField({ name: 'label', type: 'string' })] }] }),
  ],
  preview: { select: { title: 'title', subtitle: 'role', media: 'image' } },
});
