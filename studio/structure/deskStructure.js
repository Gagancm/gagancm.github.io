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
            .schemaType('project')
            .filter('_type == "project" && (category->id == "design" || count(categories[_ref in *[_type == "category" && id == "design"]._id]) > 0)')
            .defaultOrdering([{ field: 'order', direction: 'asc' }])
        ),

      // ─── Development Projects ─────────────────────────────
      S.listItem()
        .title('Development Projects')
        .icon(() => '💻')
        .child(
          S.documentList()
            .title('Development Projects')
            .schemaType('project')
            .filter('_type == "project" && (category->id == "development" || count(categories[_ref in *[_type == "category" && id == "development"]._id]) > 0)')
            .defaultOrdering([{ field: 'order', direction: 'asc' }])
        ),

      // ─── Other (Gallery) ─────────────────────────────────
      S.listItem()
        .title('Other (Gallery)')
        .icon(() => '📷')
        .child(
          S.documentList()
            .title('Other Projects')
            .schemaType('project')
            .filter('_type == "project" && (category->id == "other" || count(categories[_ref in *[_type == "category" && id == "other"]._id]) > 0)')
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
