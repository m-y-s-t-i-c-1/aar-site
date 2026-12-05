import { defineType, defineField } from 'sanity';
// Interogat in src/content.js: loadJobs()  ->  {role, company, location, start, end, bullets}
export default defineType({
  name: 'experience', title: 'Experience', type: 'document',
  orderings: [{ title: 'Newest first', name: 'startDesc', by: [{ field: 'start', direction: 'desc' }] }],
  fields: [
    defineField({ name: 'role', type: 'string', validation: R => R.required() }),
    defineField({ name: 'company', type: 'string', validation: R => R.required() }),
    defineField({ name: 'location', type: 'string' }),
    defineField({ name: 'start', type: 'date', validation: R => R.required() }),
    defineField({ name: 'end', type: 'date', description: 'Lasa gol pentru "Present".' }),
    defineField({ name: 'bullets', type: 'array', of: [{ type: 'string' }] }),
  ],
  preview: { select: { title: 'company', subtitle: 'role' } },
});
