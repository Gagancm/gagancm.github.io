import { category } from './category'
import { project } from './project'
import { siteSettings } from './siteSettings'
import {
  moduleImage,
  moduleImageFull,
  moduleImageRow,
  moduleText,
  moduleStatement,
  moduleInfoGrid,
  moduleSplit,
  moduleVideo,
  moduleEmbed,
} from './modules'

export const schemaTypes = [
  // Documents
  category,
  project,
  siteSettings,

  // Module block types (used inside project.modules array)
  moduleImage,
  moduleImageFull,
  moduleImageRow,
  moduleText,
  moduleStatement,
  moduleInfoGrid,
  moduleSplit,
  moduleVideo,
  moduleEmbed,
]
