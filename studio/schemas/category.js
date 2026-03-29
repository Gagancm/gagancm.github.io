import { defineType, defineField } from 'sanity'

export const category = defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  icon: () => '📁',
  fields: [
    defineField({
      name: 'id',
      title: 'ID',
      type: 'string',
      description: 'URL-safe identifier: design, development, other',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'num',
      title: 'Number',
      type: 'string',
      description: 'Display number: 01, 02, 03',
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow Text',
      type: 'string',
      description: 'e.g. "01 — Design Projects"',
    }),
    defineField({
      name: 'subtitle',
      title: 'Subtitle',
      type: 'string',
      description: 'e.g. "UI/UX, Brand Identity, Visual Design & Motion"',
    }),
    defineField({
      name: 'filters',
      title: 'Filter Tags',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Filter buttons shown on category page (e.g. All, Web Design, UI/UX)',
    }),
    defineField({
      name: 'dateRange',
      title: 'Date Range',
      type: 'string',
      description: 'e.g. "2023 — Present"',
    }),
    defineField({
      name: 'order',
      title: 'Sort Order',
      type: 'number',
      description: 'Display order (1, 2, 3)',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'id',
    },
    prepare({ title, subtitle }) {
      return {
        title,
        subtitle: `/${subtitle}`,
      }
    },
  },
})
