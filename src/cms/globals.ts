import type { GlobalConfig } from 'payload'
import { authenticated } from './access'
import { imageUpload, metaDescriptionField, orderedRelationships, videoUpload } from './fields'

const globalAccess = { read: () => true, update: authenticated, readVersions: authenticated }
const pageVersions = { max: 25 }

export const HomePage: GlobalConfig = {
  slug: 'home-page', label: 'Home page', admin: { group: 'Pages' }, access: globalAccess, versions: pageVersions,
  fields: [
    { name: 'heroEyebrow', type: 'text' },
    { name: 'heroTitle', label: 'Hero title — line 1', type: 'text' },
    { name: 'heroTitleLineTwo', label: 'Hero title — line 2', type: 'text' },
    { name: 'heroTitleLineThree', label: 'Hero title — line 3', type: 'text' },
    { name: 'heroTitleEmphasis', label: 'Hero title — emphasized word', type: 'text' },
    { name: 'heroLead', type: 'textarea' },
    { name: 'heroPrimaryLabel', label: 'Primary button label', type: 'text' },
    { name: 'heroPrimaryURL', label: 'Primary button URL', type: 'text' },
    { name: 'heroSecondaryLabel', label: 'Secondary button label', type: 'text' },
    { name: 'heroSecondaryURL', label: 'Secondary button URL', type: 'text' },
    videoUpload('heroVideoDesktop', 'Hero video — desktop'),
    videoUpload('heroVideoMobile', 'Hero video — mobile'),
    imageUpload('heroPoster', 'Hero poster'),
    orderedRelationships('featuredProjects', 'projects', 'Featured projects'),
    orderedRelationships('services', 'services', 'Services'),
    orderedRelationships('partners', 'partners', 'Partners'), metaDescriptionField,
  ],
}

export const ProjectsPage: GlobalConfig = {
  slug: 'projects-page', label: 'Projects page', admin: { group: 'Pages' }, access: globalAccess, versions: pageVersions,
  fields: [orderedRelationships('categories', 'project-categories', 'Category order'), metaDescriptionField],
}

export const TeamPage: GlobalConfig = {
  slug: 'team-page', label: 'Team page', admin: { group: 'Pages' }, access: globalAccess, versions: pageVersions,
  fields: [
    imageUpload('heroImage', 'Hero image'),
    {
      name: 'groups', type: 'array', admin: { description: 'Drag groups and members to set their exact page order.' },
      fields: [
        { name: 'group', type: 'relationship', relationTo: 'team-groups', required: true },
        orderedRelationships('members', 'team-members', 'Members'),
      ],
    },
    metaDescriptionField,
  ],
}

export const AwardsPage: GlobalConfig = {
  slug: 'awards-page', label: 'Awards page', admin: { group: 'Pages' }, access: globalAccess, versions: pageVersions,
  fields: [imageUpload('heroImage', 'Hero image'), orderedRelationships('awards', 'awards', 'Awards'), metaDescriptionField],
}

export const EventsPressPage: GlobalConfig = {
  slug: 'events-press-page', label: 'Events & Press page', admin: { group: 'Pages' }, access: globalAccess, versions: pageVersions,
  fields: [
    imageUpload('heroImage', 'Hero image'), orderedRelationships('events', 'events', 'Events'),
    orderedRelationships('publications', 'press-publications', 'Press publications'), metaDescriptionField,
  ],
}

export const CareersPage: GlobalConfig = {
  slug: 'careers-page', label: 'Careers page', admin: { group: 'Pages' }, access: globalAccess, versions: pageVersions,
  fields: [
    imageUpload('heroImage', 'Hero image'), orderedRelationships('opportunities', 'careers', 'Opportunities'),
    { name: 'defaultEmail', type: 'email', defaultValue: 'info@mbdesigns.design', required: true }, metaDescriptionField,
  ],
}

export const AboutPage: GlobalConfig = {
  slug: 'about-page', label: 'About page', admin: { group: 'Pages' }, access: globalAccess, versions: pageVersions,
  fields: [
    {
      type: 'tabs', tabs: [
        {
          label: 'Hero', fields: [
            { name: 'heroEyebrow', type: 'text' },
            { name: 'heroTitleLineOne', label: 'Title — line 1', type: 'text' },
            { name: 'heroTitleLineTwo', label: 'Title — line 2', type: 'text' },
            { name: 'heroLead', type: 'textarea' },
            imageUpload('founderImage', 'Founder image — desktop'),
            imageUpload('founderMobileImage', 'Founder image — mobile'),
            { name: 'founderName', type: 'text' },
            { name: 'founderRole', type: 'text' },
          ],
        },
        {
          label: 'Story', fields: [
            { name: 'storyEyebrow', type: 'text' },
            { name: 'storyTitleLineOne', label: 'Title — line 1', type: 'text' },
            { name: 'storyTitleLineTwo', label: 'Title — line 2', type: 'text' },
            { name: 'storyTitleEmphasis', label: 'Title — emphasized line', type: 'text' },
            { name: 'storyDescription', type: 'textarea' },
            imageUpload('storyImage', 'Story image'),
            { name: 'storyParagraphOne', label: 'Paragraph 1', type: 'textarea' },
            { name: 'storyParagraphTwo', label: 'Paragraph 2', type: 'textarea' },
          ],
        },
        {
          label: 'Philosophy', fields: [
            { name: 'philosophyEyebrow', type: 'text' },
            { name: 'philosophyTitle', type: 'text' },
            { name: 'philosophyTitleEmphasis', label: 'Title — emphasized line', type: 'text' },
            { name: 'philosophyDescription', type: 'textarea' },
            imageUpload('philosophyImage', 'Philosophy image'),
            { name: 'principles', type: 'array', admin: { description: 'Drag principles to set their display order.' }, fields: [
              { name: 'number', type: 'text' },
              { name: 'name', type: 'text', required: true },
              { name: 'copy', type: 'textarea', required: true },
            ] },
          ],
        },
        {
          label: 'Purpose & direction', fields: [
            { name: 'directionEyebrow', type: 'text' },
            { name: 'directionTitle', type: 'text' },
            { name: 'directionTitleEmphasis', label: 'Title — emphasized text', type: 'text' },
            { name: 'directionDescription', type: 'textarea' },
            { name: 'missionLabel', type: 'text' },
            { name: 'missionTitle', type: 'text' },
            { name: 'missionCopy', type: 'textarea' },
            { name: 'visionLabel', type: 'text' },
            { name: 'visionTitle', type: 'text' },
            { name: 'visionCopy', type: 'textarea' },
          ],
        },
      ],
    },
    metaDescriptionField,
  ],
}

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings', label: 'Site settings', admin: { group: 'Settings' }, access: globalAccess, versions: pageVersions,
  fields: [
    { name: 'contactEmail', type: 'email', required: true, defaultValue: 'info@mbdesigns.design' },
    { name: 'socialLinks', type: 'array', admin: { description: 'Drag links to set their footer order.' }, fields: [
      { name: 'label', type: 'text', required: true }, { name: 'url', type: 'text', required: true },
    ] },
    { name: 'offices', type: 'array', admin: { description: 'Drag offices to set their footer order.' }, fields: [
      { name: 'name', type: 'text', required: true }, { name: 'address', type: 'textarea', required: true },
      { name: 'mapUrl', type: 'text' },
    ] },
  ],
}
