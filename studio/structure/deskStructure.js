export const deskStructure = (S) =>
  S.list()
    .title('Portfolio Admin')
    .items([
      // ─── Site Settings (singleton) ────────────────────────
      S.listItem()
        .title('Site Settings')
        .icon(() => '⚙')
        .child(
          S.document()
            .schemaType('siteSettings')
            .documentId('siteSettings')
            .title('Site Settings')
        ),

      S.divider(),

      // ─── Design Projects ──────────────────────────────────
      S.listItem()
        .title('Design Projects')
        .icon(() => '🎨')
        .child(
          S.documentList()
            .title('Design Projects')
            .filter('_type == "project" && category->id == "design"')
            .defaultOrdering([{ field: 'order', direction: 'asc' }])
        ),

      // ─── Development Projects ─────────────────────────────
      S.listItem()
        .title('Development Projects')
        .icon(() => '💻')
        .child(
          S.documentList()
            .title('Development Projects')
            .filter('_type == "project" && category->id == "development"')
            .defaultOrdering([{ field: 'order', direction: 'asc' }])
        ),

      // ─── Other (Gallery) ─────────────────────────────────
      S.listItem()
        .title('Other (Gallery)')
        .icon(() => '📷')
        .child(
          S.documentList()
            .title('Other Projects')
            .filter('_type == "project" && category->id == "other"')
            .defaultOrdering([{ field: 'order', direction: 'asc' }])
        ),

      S.divider(),

      // ─── Category Management ──────────────────────────────
      S.listItem()
        .title('Categories')
        .icon(() => '📁')
        .child(S.documentTypeList('category').title('Categories')),

      // ─── All Projects (unfiltered) ────────────────────────
      S.listItem()
        .title('All Projects')
        .icon(() => '📋')
        .child(
          S.documentTypeList('project')
            .title('All Projects')
            .defaultOrdering([{ field: 'title', direction: 'asc' }])
        ),
    ])
