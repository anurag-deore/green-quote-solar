import jsPDF from 'jspdf'
import type { Quote } from '@/lib/types'
import { Offer } from '@/lib/services/pricing'

export class PDFGenerator {
  private doc: jsPDF
  private pageWidth: number
  private pageHeight: number
  private margin: number
  private yPosition: number
  private labelX: number
  private valueX: number
  private lineHeight: number
  private bottomMargin: number

  constructor() {
    this.doc = new jsPDF()
    this.pageWidth = this.doc.internal.pageSize.getWidth()
    this.pageHeight = this.doc.internal.pageSize.getHeight()
    this.margin = 20
    this.yPosition = 20
    this.labelX = this.margin
    this.valueX = this.pageWidth / 2 // start values from mid-page
    this.lineHeight = 8
    this.bottomMargin = 20
  }

  private addRow(
    label: string,
    value: string | number,
    fontSize: number = 12
  ): void {
    this.checkPageBreak(15)

    this.doc.setFontSize(fontSize)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text(label, this.labelX, this.yPosition)
    this.doc.setFont('helvetica', 'normal')
    const lines = this.doc.splitTextToSize(
      String(value),
      this.pageWidth - this.valueX - this.margin
    )
    this.doc.text(lines, this.valueX, this.yPosition)
    this.yPosition += lines.length * this.lineHeight
  }

  private addSectionHeader(title: string): void {
    this.checkPageBreak(20)

    this.doc.setFontSize(16)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text(title, this.labelX, this.yPosition)
    this.yPosition += this.lineHeight + 2
  }

  private addSpacing(space: number = 10): void {
    this.yPosition += space
  }

  private checkPageBreak(requiredSpace: number = 20): void {
    if (this.yPosition + requiredSpace > this.pageHeight - this.bottomMargin) {
      this.doc.addPage()
      this.yPosition = this.margin
    }
  }

  private addPageBreak(): void {
    this.doc.addPage()
    this.yPosition = this.margin
  }

  private formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  private formatPercentage(rate: number): string {
    return `${rate.toFixed(2)}%`
  }

  private addHeader(): void {
    this.doc.setFontSize(20)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('Solar Quote Details', this.pageWidth / 2, 15, {
      align: 'center',
    })

    this.doc.setFontSize(10)
    this.doc.setFont('helvetica', 'normal')
    this.doc.text(
      `Generated on ${new Date().toLocaleDateString()}`,
      this.pageWidth / 2,
      22,
      {
        align: 'center',
      }
    )

    this.yPosition = 30
    this.addSpacing()
  }

  private addQuoteSummary(quote: Quote): void {
    this.addSectionHeader('Quote Summary')
    this.addRow('Address', quote.address)
    this.addRow('System Size', `${quote.systemSizeKw} kW`)
    this.addRow('System Price', this.formatCurrency(quote.systemPrice))
    this.addRow('Down Payment', this.formatCurrency(quote.downPayment))
    this.addRow('Risk Band', quote.riskBand)
    this.addSpacing()
  }

  private addCustomerInformation(quote: Quote): void {
    this.addSectionHeader('Customer Information')
    this.addRow('Full Name', quote.fullName)
    this.addRow('Email', quote.email)
    this.addRow('Monthly Energy Usage', `${quote.monthlyConsumptionKwh} kWh`)
    this.addRow('Amount Financed', this.formatCurrency(quote.principalUsed))
    this.addSpacing()
  }

  private addFinancingOptions(parsedOffers: Record<string, Offer>): void {
    this.addSectionHeader('Financing Options')
    Object.values(parsedOffers).forEach((offer, index) => {
      // Check if we need a new page for each financing option
      this.checkPageBreak(40)

      this.doc.setFontSize(14)
      this.doc.setFont('helvetica', 'bold')
      this.doc.text(`${offer.termYears}-Year Plan`, this.labelX, this.yPosition)
      this.yPosition += this.lineHeight

      this.addRow('Monthly Payment', this.formatCurrency(offer.monthlyPayment))
      this.addRow('APR', this.formatPercentage(offer.apr))
      this.addRow('Principal', this.formatCurrency(offer.principalUsed))
      this.addRow(
        'Total Cost',
        this.formatCurrency(offer.monthlyPayment * offer.termYears * 12)
      )
      this.addRow(
        'Total Interest',
        this.formatCurrency(
          offer.monthlyPayment * offer.termYears * 12 - offer.principalUsed
        )
      )

      // Add spacing between offers, but not after the last one
      if (index < Object.values(parsedOffers).length - 1) {
        this.addSpacing(5)
      }
    })
    this.addSpacing()
  }

  private addSavingsProjection(quote: Quote): void {
    this.addSectionHeader('Estimated Savings')
    this.addRow(
      'Monthly Electric Bill Savings',
      `$${Math.round(quote.monthlyConsumptionKwh * 0.12).toLocaleString()}`
    )
    this.addRow(
      'Annual Savings',
      `$${Math.round(quote.monthlyConsumptionKwh * 0.12 * 12).toLocaleString()}`
    )
    this.addRow(
      '25-Year Savings',
      `$${Math.round(quote.monthlyConsumptionKwh * 0.12 * 12 * 25).toLocaleString()}`
    )
  }

  public generateQuotePDF(quote: Quote): void {
    const parsedOffers: Record<string, Offer> =
      typeof quote.offers === 'string' ? JSON.parse(quote.offers) : quote.offers

    this.addHeader()
    this.addQuoteSummary(quote)
    this.addCustomerInformation(quote)
    this.addFinancingOptions(parsedOffers)
    this.addSavingsProjection(quote)

    this.doc.save(`solar-quote-${quote.id}.pdf`)
  }

  public generateQuotePDFBlob(quote: Quote): Blob {
    const parsedOffers: Record<string, Offer> =
      typeof quote.offers === 'string' ? JSON.parse(quote.offers) : quote.offers

    this.addHeader()
    this.addQuoteSummary(quote)
    this.addCustomerInformation(quote)
    this.addFinancingOptions(parsedOffers)
    this.addSavingsProjection(quote)

    return this.doc.output('blob')
  }
}

// Convenience function for easy usage
export const generateQuotePDF = (quote: Quote): void => {
  const generator = new PDFGenerator()
  generator.generateQuotePDF(quote)
}

export const generateQuotePDFBlob = (quote: Quote): Blob => {
  const generator = new PDFGenerator()
  return generator.generateQuotePDFBlob(quote)
}
