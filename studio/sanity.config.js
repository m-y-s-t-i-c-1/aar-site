import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './schemaTypes';

// projectId = prefixul din API-ul folosit de site (src/data.js: zozapanu.apicdn.sanity.io)
export default defineConfig({
  name: 'default',
  title: 'Ali Rizvi — Site',
  projectId: 'zozapanu',
  dataset: 'production',
  plugins: [structureTool({
    structure: S => S.list().title('Content').items([
      S.listItem().title('Site settings').child(S.document().schemaType('siteSettings').documentId('siteSettings')),
      S.divider(),
      ...S.documentTypeListItems().filter(i => i.getId() !== 'siteSettings'),
    ]),
  }), visionTool()],
  schema: { types: schemaTypes },
});
