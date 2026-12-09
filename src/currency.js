//Demo Inline 程式碼補全

// 將金額格式化為新台幣顯示字串，例如 12345 -> "NT$12,345"，負數顯示為 "-NT$12,345"
export function formatCurrency(amount) {
  const isNegative = amount < 0;
  const absoluteAmount = Math.abs(amount);
  const formattedAmount = absoluteAmount.toLocaleString('zh-TW', {
    style: 'currency',
    currency: 'TWD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return isNegative ? `-${formattedAmount}` : formattedAmount;
}

// 依匯率將外幣換算為新台幣，四捨五入到整數
export function convertToTWD(amount, exchangeRate) {
  return Math.round(amount * exchangeRate);
}

module.exports = {
  formatCurrency,
  convertToTWD,
};