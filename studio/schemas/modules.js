import { defineType, defineField } from 'sanity'

// ─── Single Image ───────────────────────────────────────────
export const moduleImage = defineType({
  name: 'moduleImage',
  title: 'Image',
  type: 'object',
  icon: () => '🖼',
  fields: [
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'alt',
      title: 'Alt Text',
      type: 'string',
      description: 'Describe the image for accessibility',
    }),
  ],
  preview: {
    select: { media: 'image', title: 'alt' },
    prepare({ media, title }) {
      return { title: title || 'Image', media }
    },
  },
})

// ─── Full-Width Image ───────────────────────────────────────
export const moduleImageFull = defineType({
  name: 'moduleImageFull',
  title: 'Full-Width Image',
  type: 'object',
  icon: () => '🌅',
  fields: [
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'alt',
      title: 'Alt Text',
      type: 'string',
    }),
  ],
  preview: {
    select: { media: 'image', title: 'alt' },
    prepare({ media, title }) {
      return { title: title || 'Full-Width Image', subtitle: 'Full bleed', media }
    },
  },
})

// ─── Image Row (2-4 side by side) ───────────────────────────
export const moduleImageRow = defineType({
  name: 'moduleImageRow',
  title: 'Image Row',
  type: 'object',
  icon: () => '🔲',
  fields: [
    defineField({
      name: 'images',
      title: 'Images',
      type: 'array',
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
          ],
        },
      ],
      validation: (rule) => rule.min(2).max(4),
      description: '2-4 images displayed side by side',
    }),
  ],
  preview: {
    select: { images: 'images' },
    prepare({ images }) {
      return {
        title: `Image Row (${images?.length || 0} images)`,
        media: images?.[0],
      }
    },
  },
})

// ─── Text Block ─────────────────────────────────────────────
export const moduleText = defineType({
  name: 'moduleText',
  title: 'Text Block',
  type: 'object',
  icon: () => '📝',
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Optional heading above the text',
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'text',
      rows: 6,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: 'heading', subtitle: 'body' },
    prepare({ title, subtitle }) {
      return {
        title: title || 'Text Block',
        subtitle: subtitle?.slice(0, 80) + '...',
      }
    },
  },
})

// ─── Statement (big red block) ──────────────────────────────
export const moduleStatement = defineType({
  name: 'moduleStatement',
  title: 'Statement',
  type: 'object',
  icon: () => '💬',
  fields: [
    defineField({
      name: 'text',
      title: 'Statement Text',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required(),
      description: 'Big red statement block — keep it punchy',
    }),
  ],
  preview: {
    select: { title: 'text' },
    prepare({ title }) {
      return {
        title: title?.slice(0, 60) + '...',
        subtitle: 'Statement',
      }
    },
  },
})

// ─── Info Grid (metadata cells) ─────────────────────────────
export const moduleInfoGrid = defineType({
  name: 'moduleInfoGrid',
  title: 'Info Grid',
  type: 'object',
  icon: () => '📊',
  fields: [
    defineField({
      name: 'items',
      title: 'Items',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'label', title: 'Label', type: 'string' }),
            defineField({ name: 'value', title: 'Value', type: 'string' }),
          ],
          preview: {
            select: { title: 'label', subtitle: 'value' },
          },
        },
      ],
      description: '2-4 metadata items (Role, Duration, Client, Year)',
    }),
  ],
  preview: {
    select: { items: 'items' },
    prepare({ items }) {
      return {
        title: `Info Grid (${items?.length || 0} items)`,
        subtitle: items?.map((i) => i.label).join(', '),
      }
    },
  },
})

// ─── Embed (raw iframe / embed code) ────────────────────────
export const moduleEmbed = defineType({
  name: 'moduleEmbed',
  title: 'Embed',
  type: 'object',
  icon: () => '🔗',
  fields: [
    defineField({
      name: 'code',
      title: 'Embed Code',
      type: 'text',
      rows: 5,
      validation: (rule) => rule.required(),
      description: 'Paste embed code from Vimeo, YouTube, Adobe XD, GIPHY, SoundCloud, Spotify, CodePen, etc.',
    }),
    defineField({
      name: 'alt',
      title: 'Description',
      type: 'string',
      description: 'Brief description of the embedded content',
    }),
    defineField({
      name: 'fullWidth',
      title: 'Full Width',
      type: 'boolean',
      initialValue: false,
      description: 'Edge-to-edge like full-bleed image',
    }),
    defineField({
      name: 'aspectRatio',
      title: 'Aspect Ratio',
      type: 'string',
      options: {
        list: [
          { title: '16:9 (video)', value: '56.25' },
          { title: '4:3', value: '75' },
          { title: '1:1 (square)', value: '100' },
          { title: '9:16 (vertical)', value: '177.78' },
          { title: 'Auto (use embed size)', value: 'auto' },
        ],
      },
      initialValue: '56.25',
    }),
  ],
  preview: {
    select: { alt: 'alt', code: 'code' },
    prepare({ alt, code }) {
      // Try to detect source from embed code
      const src = code?.match(/src=["']([^"']+)/)?.[1] || ''
      let label = 'Embed'
      if (src.includes('vimeo')) label = 'Vimeo'
      else if (src.includes('youtube')) label = 'YouTube'
      else if (src.includes('soundcloud')) label = 'SoundCloud'
      else if (src.includes('spotify')) label = 'Spotify'
      else if (src.includes('codepen')) label = 'CodePen'
      else if (src.includes('giphy')) label = 'GIPHY'
      else if (src.includes('adobe') || src.includes('xd.adobe')) label = 'Adobe XD'
      return {
        title: alt || label,
        subtitle: `🔗 ${label}`,
      }
    },
  },
})

// ─── Video ──────────────────────────────────────────────────
export const moduleVideo = defineType({
  name: 'moduleVideo',
  title: 'Video',
  type: 'object',
  icon: () => '🎬',
  fields: [
    defineField({
      name: 'source',
      title: 'Video Source',
      type: 'string',
      options: {
        list: [
          { title: 'Upload (MP4/WebM)', value: 'upload' },
          { title: 'YouTube', value: 'youtube' },
          { title: 'Vimeo', value: 'vimeo' },
        ],
        layout: 'radio',
      },
      initialValue: 'upload',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'file',
      title: 'Video File',
      type: 'file',
      options: { accept: 'video/mp4,video/webm' },
      hidden: ({ parent }) => parent?.source !== 'upload',
      description: 'Upload MP4 or WebM (max ~100MB on free plan)',
    }),
    defineField({
      name: 'url',
      title: 'Video URL',
      type: 'url',
      hidden: ({ parent }) => parent?.source === 'upload',
      description: 'Full YouTube or Vimeo URL (e.g. https://youtube.com/watch?v=...)',
    }),
    defineField({
      name: 'alt',
      title: 'Description',
      type: 'string',
      description: 'Brief description of the video content',
    }),
    defineField({
      name: 'autoplay',
      title: 'Autoplay (muted)',
      type: 'boolean',
      initialValue: false,
      description: 'Auto-plays muted on scroll (like Behance). Only for uploaded videos.',
    }),
    defineField({
      name: 'loop',
      title: 'Loop',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'fullWidth',
      title: 'Full Width',
      type: 'boolean',
      initialValue: false,
      description: 'Edge-to-edge like full-bleed image',
    }),
  ],
  preview: {
    select: { source: 'source', alt: 'alt', url: 'url' },
    prepare({ source, alt, url }) {
      const label = { upload: '📁 Upload', youtube: '▶ YouTube', vimeo: '▶ Vimeo' }
      return {
        title: alt || 'Video',
        subtitle: label[source] || source,
      }
    },
  },
})

// ─── Split (two-column text) ────────────────────────────────
export const moduleSplit = defineType({
  name: 'moduleSplit',
  title: 'Split (Two Columns)',
  type: 'object',
  icon: () => '↔',
  fields: [
    defineField({
      name: 'leftHeading',
      title: 'Left Heading',
      type: 'string',
      description: 'e.g. "The Challenge"',
    }),
    defineField({
      name: 'leftBody',
      title: 'Left Body',
      type: 'text',
      rows: 5,
    }),
    defineField({
      name: 'rightHeading',
      title: 'Right Heading',
      type: 'string',
      description: 'e.g. "The Solution"',
    }),
    defineField({
      name: 'rightBody',
      title: 'Right Body',
      type: 'text',
      rows: 5,
    }),
  ],
  preview: {
    select: { left: 'leftHeading', right: 'rightHeading' },
    prepare({ left, right }) {
      return {
        title: `${left || 'Left'} / ${right || 'Right'}`,
        subtitle: 'Split layout',
      }
    },
  },
})
