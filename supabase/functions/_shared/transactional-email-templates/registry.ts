import { template as orderDocumentsTemplate } from './order-documents.tsx'
import { infoTemplate, ilzeTemplate } from './order-admin.tsx'
import type { ComponentType } from 'npm:react@18.3.1'
import { template as offerRequestTemplate } from './offer-request.tsx'
import { template as shopLogoUploadTemplate } from './shop-logo-upload.tsx'
import { template as htmlMessageTemplate } from './html-message.tsx'
import { template as aiChatNotificationTemplate } from './ai-chat-notification.tsx'
import { template as productVisualizationTemplate } from './product-visualization.tsx'
import { template as productPriceProposalTemplate } from './product-price-proposal.tsx'

export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 *
 * Example:
 *   import { template as welcomeTemplate } from './welcome.tsx'
 *   // then add to TEMPLATES: 'welcome': welcomeTemplate
 */
export const TEMPLATES: Record<string, TemplateEntry> = {
  'order-admin-info': infoTemplate,
  'order-admin-ilze': ilzeTemplate,
  'order-documents': orderDocumentsTemplate,
  'product-price-proposal': productPriceProposalTemplate,
  'product-visualization': productVisualizationTemplate,
  'ai-chat-notification': aiChatNotificationTemplate,
  'offer_request': offerRequestTemplate,
  'shop_logo_upload': shopLogoUploadTemplate,
  'html_message': htmlMessageTemplate,
}
