const { calcLineAmount, applyDiscount, calcTotal } = require('../src/orderCalculator');

// 只先寫幾個測試，Demo 2 會請 Copilot 補齊其餘測試案例

describe('calcLineAmount', () => {
  test('數量 x 單價', () => {
    expect(calcLineAmount({ material: 'RC0402', quantity: 100, unitPrice: 2 })).toBe(200);
  });

  test('數量為 0 應拋出錯誤', () => {
    expect(() => calcLineAmount({ material: 'RC0402', quantity: 0, unitPrice: 2 })).toThrow();
  });
});

describe('applyDiscount', () => {
  test('未滿 10,000 不打折', () => {
    expect(applyDiscount(9999)).toBe(9999);
  });

  test('滿 10,000 打 95 折', () => {
    expect(applyDiscount(10000)).toBe(9500);
  });

  test('滿 50,000 打 9 折（邊界值）', () => {
    expect(applyDiscount(50000)).toBe(45000);
  });
});

describe('calcTotal', () => {
  test('計算未達折扣門檻的訂單總額', () => {
    expect(calcTotal([{ material: 'RC0402', quantity: 100, unitPrice: 2 }])).toEqual({
      subtotal: 200,
      discounted: 200,
      tax: 10,
      total: 210,
    });
  });

  test('小計剛好滿 10,000 時套用 95 折', () => {
    expect(calcTotal([{ material: 'RC0402', quantity: 100, unitPrice: 100 }])).toEqual({
      subtotal: 10000,
      discounted: 9500,
      tax: 475,
      total: 9975,
    });
  });

  test('小計剛好滿 50,000 時套用 9 折', () => {
    expect(calcTotal([{ material: 'RC0402', quantity: 500, unitPrice: 100 }])).toEqual({
      subtotal: 50000,
      discounted: 45000,
      tax: 2250,
      total: 47250,
    });
  });

  test('品項數量為 0 時拋出錯誤', () => {
    expect(() => calcTotal([{ material: 'RC0402', quantity: 0, unitPrice: 100 }]))
      .toThrow('Invalid order item');
  });
});
