import { defineType, defineField } from 'sanity'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  icon: () => '⚙',
  groups: [
    { name: 'general', title: 'General', default: true },
    { name: 'social', title: 'Social Links' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    // ─── General ────────────────────────────────────────────
    defineField({
      name: 'name',
      title: 'Full Name',
      type: 'string',
      group: 'general',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Job Title',
      type: 'string',
      group: 'general',
      description: 'e.g. "Creative Developer & Designer"',
    }),
    defineField({
      name: 'bio',
      title: 'Bio',
      type: 'text',
      rows: 4,
      group: 'general',
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      group: 'general',
    }),
    defineField({
      name: 'resume',
      title: 'Resume PDF',
      type: 'file',
      group: 'general',
      description: 'Upload your resume — downloadable from portfolio',
    }),

    // ─── Social Links ───────────────────────────────────────
    defineField({
      name: 'behance',
      title: 'Behance',
      type: 'url',
      group: 'social',
    }),
    defineField({
      name: 'github',
      title: 'GitHub',
      type: 'url',
      group: 'social',
    }),
    defineField({
      name: 'linkedin',
      title: 'LinkedIn',
      type: 'url',
      group: 'social',
    }),
    defineField({
      name: 'dribbble',
      title: 'Dribbble',
      type: 'url',
      group: 'social',
    }),
    defineField({
      name: 'instagram',
      title: 'Instagram',
      type: 'url',
      group: 'social',
    }),

    // ─── SEO ────────────────────────────────────────────────
    defineField({
      name: 'siteUrl',
      title: 'Site URL',
      type: 'url',
      group: 'seo',
      description: 'e.g. https://gagancm.me',
    }),
    defineField({
      name: 'ogImage',
      title: 'Default OG Image',
      type: 'image',
      group: 'seo',
      description: '1200x630 — shown when site is shared on social media',
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta Description',
      type: 'text',
      rows: 3,
      group: 'seo',
      description: 'Default SEO description for the site',
    }),
  ],

  preview: {
    prepare() {
      return { title: 'Site Settings' }
    },
  },
})
