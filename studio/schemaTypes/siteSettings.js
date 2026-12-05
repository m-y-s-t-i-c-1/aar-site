import { defineType, defineField } from 'sanity';
// Interogat in src/content.js: loadSettings()  ->  {name, statement, email, linkedin, instagram, github, x}
export default defineType({
  name: 'siteSettings', title: 'Site settings', type: 'document',
  fields: [
    defineField({ name: 'name', type: 'string' }),
    defineField({ name: 'statement', type: 'text', rows: 3 }),
    defineField({ name: 'email', type: 'string', description: 'Apare pe pagina Contact doar daca e completat.', validation: R => R.email() }),
    ...['linkedin', 'instagram', 'github', 'x'].map(n => defineField({ name: n, type: 'url', validation: R => R.uri({ scheme: ['http', 'https'] }) })),
  ],
});
