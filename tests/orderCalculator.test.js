const { validateOrder, calcLineAmount, applyDiscount, calcTotal } = require('../src/orderCalculator');

// 只先寫幾個測試，Demo 2 會請 Copilot 補齊其餘測試案例

describe('validateOrder', () => {
  const item = { material: 'RC0402', quantity: 100, unitPrice: 2 };

  test('有效訂單包含一筆或多筆品項', () => {
    expect(validateOrder({ customerId: '0000100234', items: [item] })).toBe(true);
    expect(validateOrder({ customerId: '0000000000', items: [item, { material: 'A' }] })).toBe(true);
  });

  test.each([
    undefined, null, {}, { customerId: 100234 }, { customerId: '000010023' },
    { customerId: '00001002345' }, { customerId: '000010023a' },
    { customerId: '0000100234\n' }, { customerId: '１２３４５６７８９０' },
  ])('客戶編號無效時拋出錯誤：%p', (order) => {
    expect(() => validateOrder(order)).toThrow('Invalid customer id');
  });

  test.each([
    [{ customerId: '000010023a' }, "Invalid customer id: '000010023a'"],
    [{ customerId: '' }, "Invalid customer id: ''"],
    [{ customerId: 100234 }, 'Invalid customer id: 100234'],
    [{ customerId: null }, 'Invalid customer id: null'],
    [undefined, 'Invalid customer id: undefined'],
    [{ customerId: Symbol('id') }, 'Invalid customer id: Symbol(id)'],
    [{ customerId: Object.create(null) }, 'Invalid customer id: [Object: null prototype] {}'],
    [{ customerId: '123\n456' }, "Invalid customer id: '123\\n456'"],
  ])('錯誤訊息顯示收到的客戶編號：%p', (order, message) => {
    expect(() => validateOrder(order)).toThrow(new Error(message));
  });

  test.each([undefined, null, [], {}, 'item'])('品項不是非空陣列時拋出錯誤：%p', (items) => {
    expect(() => validateOrder({ customerId: '0000100234', items }))
      .toThrow('Order must have at least one item');
  });

  test.each([null, {}, { material: '' }, { material: 123 }])('物料無效時拋出錯誤：%p', (invalidItem) => {
    expect(() => validateOrder({ customerId: '0000100234', items: [item, invalidItem] }))
      .toThrow('Invalid material');
  });
});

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
