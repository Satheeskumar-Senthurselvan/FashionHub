/**
 * Format price in Sri Lankan Rupees (LKR)
 * @param amount - The price amount
 * @param showSymbol - Whether to show currency symbol (default: true)
 * @returns Formatted price string (e.g., "Rs. 1,500.00" or "1,500.00")
 */
export const formatCurrency = (amount: number | string, showSymbol: boolean = true): string => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount
  
  if (isNaN(numAmount)) {
    return showSymbol ? 'Rs. 0.00' : '0.00'
  }
  
  // Format with commas for thousands
  const formatted = numAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  
  return showSymbol ? `Rs. ${formatted}` : formatted
}

/**
 * Get currency symbol
 */
export const getCurrencySymbol = (): string => {
  return 'Rs.'
}

/**
 * Get currency code
 */
export const getCurrencyCode = (): string => {
  return 'LKR'
}

/**
 * Parse currency string to number
 * @param currencyString - Currency string (e.g., "Rs. 1,500.00")
 * @returns Number value
 */
export const parseCurrency = (currencyString: string): number => {
  // Remove currency symbol and commas
  const cleaned = currencyString.replace(/Rs\.\s?/gi, '').replace(/,/g, '')
  return parseFloat(cleaned) || 0
}

