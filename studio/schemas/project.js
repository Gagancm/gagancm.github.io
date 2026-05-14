import { defineType, defineField } from 'sanity'

export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  icon: () => '🎨',
  groups: [
    { name: 'info', title: 'Info', default: true },
    { name: 'links', title: 'Links' },
    { name: 'content', title: 'Content' },
    { name: 'gallery', title: 'Gallery' },
  ],
  fields: [
    // ─── Info Group ─────────────────────────────────────────
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'info',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'info',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
      description: 'URL-safe identifier (auto-generated from title)',
    }),
    defineField({
      name: 'num',
      title: 'Display Number',
      type: 'string',
      group: 'info',
      description: 'e.g. 01, 02, 03',
    }),
    defineField({
      name: 'category',
      title: 'Category (Legacy)',
      type: 'reference',
      to: [{ type: 'category' }],
      group: 'info',
      hidden: true,
    }),
    defineField({
      name: 'categories',
      title: 'Categories',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'category' }] }],
      group: 'info',
      validation: (rule) => rule.required().min(1),
      description: 'Assign to one or more categories (Design, Development, Other)',
    }),
    defineField({
      name: 'subcategory',
      title: 'Subcategory',
      type: 'array',
      of: [{ type: 'string' }],
      group: 'info',
      description: 'Add one or more values — each must match a category filter (e.g. "Full-Stack", "Front-End")',
    }),
    defineField({
      name: 'projectType',
      title: 'Project Type',
      type: 'string',
      group: 'info',
      options: {
        list: [
          { title: 'Design (Behance modules)', value: 'design' },
          { title: 'Development (GitHub link)', value: 'development' },
          { title: 'Gallery (Photos/Art)', value: 'gallery' },
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
      description: 'Determines how this project is displayed',
    }),
    defineField({
      name: 'order',
      title: 'Sort Order',
      type: 'number',
      group: 'info',
      description: 'Lower number = appears first in category',
    }),
    defineField({
      name: 'cover',
      title: 'Cover Image',
      type: 'image',
      group: 'info',
      options: { hotspot: true },
      description: 'Card thumbnail + OG image. Recommended: 1600x1200 or wider.',
    }),
    defineField({
      name: 'year',
      title: 'Year',
      type: 'string',
      group: 'info',
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{ type: 'string' }],
      group: 'info',
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'desc',
      title: 'Short Description',
      type: 'text',
      rows: 3,
      group: 'info',
      description: 'Used on grid card + meta description',
    }),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      group: 'info',
    }),
    defineField({
      name: 'duration',
      title: 'Duration',
      type: 'string',
      group: 'info',
    }),
    defineField({
      name: 'client',
      title: 'Client',
      type: 'string',
      group: 'info',
    }),

    // ─── Links Group ────────────────────────────────────────
    defineField({
      name: 'behance',
      title: 'Behance URL',
      type: 'url',
      group: 'links',
    }),
    defineField({
      name: 'github',
      title: 'GitHub URL',
      type: 'url',
      group: 'links',
    }),
    defineField({
      name: 'live',
      title: 'Live Site URL',
      type: 'url',
      group: 'links',
    }),

    // ─── Content Group (Design projects — Behance modules) ──
    defineField({
      name: 'modules',
      title: 'Content Modules',
      type: 'array',
      group: 'content',
      of: [
        { type: 'moduleImage' },
        { type: 'moduleImageFull' },
        { type: 'moduleImageRow' },
        { type: 'moduleText' },
        { type: 'moduleStatement' },
        { type: 'moduleInfoGrid' },
        { type: 'moduleSplit' },
        { type: 'moduleVideo' },
        { type: 'moduleEmbed' },
      ],
      hidden: ({ parent }) => parent?.projectType !== 'design',
      description: 'Drag & drop to build your project page — just like Behance',
    }),

    // ─── Gallery Group (Other — photos/art) ─────────────────
    defineField({
      name: 'gallery',
      title: 'Gallery Images',
      type: 'array',
      group: 'gallery',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
            }),
            defineField({
              name: 'sizeHint',
              title: 'Size Hint',
              type: 'string',
              options: {
                list: [
                  { title: 'Auto (use image aspect ratio)', value: 'auto' },
                  { title: 'Tall (spans 2 rows)', value: 'tall' },
                  { title: 'Wide (spans 2 columns)', value: 'wide' },
                  { title: 'Square (1x1)', value: 'square' },
                ],
              },
              initialValue: 'auto',
            }),
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'string',
            }),
          ],
        },
      ],
      hidden: ({ parent }) => parent?.projectType !== 'gallery',
      description: 'Upload images for bento/masonry gallery. Drag to reorder.',
    }),
  ],

  preview: {
    select: {
      title: 'title',
      subtitle: 'subcategory',
      media: 'cover',
      type: 'projectType',
      num: 'num',
    },
    prepare({ title, subtitle, media, type, num }) {
      const typeLabel = { design: '🎨', development: '💻', gallery: '📷' }
      return {
        title: `${num || ''} ${title}`,
        subtitle: `${typeLabel[type] || ''} ${subtitle || type || ''}`,
        media,
      }
    },
  },

  orderings: [
    {
      title: 'Order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
    {
      title: 'Title',
      name: 'titleAsc',
      by: [{ field: 'title', direction: 'asc' }],
    },
  ],
})
