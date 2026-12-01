var test = require('node:test');
var assert = require('node:assert');

var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function item(id, sku, name, price, qty, hsn) {
  return {
    id: id,
    sku: sku,
    name: name,
    hsn: hsn,
    price: price,
    qty: qty
  };
}

test('CURRENT BEHAVIOUR: #1001 invoice uses per-line HSN GST slabs', function () {
  var items = [
    item(8, 'BEV-001', 'Assam CTC Masala Chai 250g', 140, 2, '0902'),
    item(2, 'GRN-002', 'Unpolished Toor Dal 1kg', 165, 2, '0713')
  ];
  var figures = invoice.computeInvoiceFigures({ id: 1001, items: items });
  var billed = pricing.computeTotals(items);

  assert.deepStrictEqual(figures, {
    subtotal: 610,
    discount: 0,
    tax: 66.9,
    cgst: 33.45,
    sgst: 33.45,
    total: 676.9,
    rows: [
      { name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', qty: 2, price: 140, gstPercent: 18, line: 280, lineDiscount: 0, lineTaxable: 280, lineTax: 50.4 },
      { name: 'Unpolished Toor Dal 1kg', sku: 'GRN-002', hsn: '0713', qty: 2, price: 165, gstPercent: 5, line: 330, lineDiscount: 0, lineTaxable: 330, lineTax: 16.5 }
    ]
  });
  assert.deepStrictEqual(
    { tax: billed.tax, cgst: billed.cgst, sgst: billed.sgst, total: billed.total },
    { tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9 }
  );
  assert.strictEqual(figures.tax, billed.tax);
  assert.strictEqual(figures.total, billed.total);
});

test('CURRENT BEHAVIOUR: #1002 SAVE10 invoice discounts before per-line HSN GST', function () {
  var items = [
    item(1, 'GRN-001', 'Indrayani Basmati Rice 5kg', 640, 1, '1006'),
    item(4, 'OIL-001', 'Cold-Pressed Sunflower Oil 1L', 190, 2, '1512')
  ];
  var figures = invoice.computeInvoiceFigures({ id: 1002, items: items, coupon: 'SAVE10' });
  var billed = pricing.computeTotals(items, 'SAVE10');

  assert.deepStrictEqual(figures, {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9,
    rows: [
      { name: 'Indrayani Basmati Rice 5kg', sku: 'GRN-001', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineDiscount: 64, lineTaxable: 576, lineTax: 28.8 },
      { name: 'Cold-Pressed Sunflower Oil 1L', sku: 'OIL-001', hsn: '1512', qty: 2, price: 190, gstPercent: 5, line: 380, lineDiscount: 38, lineTaxable: 342, lineTax: 17.1 }
    ]
  });
  assert.deepStrictEqual(
    { discount: billed.discount, tax: billed.tax, cgst: billed.cgst, sgst: billed.sgst, total: billed.total },
    { discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9 }
  );
  assert.strictEqual(figures.total, billed.total);
  assert.strictEqual(figures.tax, billed.tax);
});

test('CURRENT BEHAVIOUR: #1004 SAVE10 invoice applies the ₹150 cap before HSN GST', function () {
  var items = [
    item(5, 'OIL-002', 'Cold-Pressed Groundnut Oil 5L', 1120, 2, '1508')
  ];
  var figures = invoice.computeInvoiceFigures({ id: 1004, items: items, coupon: 'SAVE10' });
  var billed = pricing.computeTotals(items, 'SAVE10');

  assert.deepStrictEqual(figures, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [
      { name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineDiscount: 150, lineTaxable: 2090, lineTax: 104.5 }
    ]
  });
  assert.deepStrictEqual(
    { discount: billed.discount, tax: billed.tax, cgst: billed.cgst, sgst: billed.sgst, total: billed.total },
    { discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  );
  assert.strictEqual(figures.total, billed.total);
  assert.strictEqual(figures.tax, billed.tax);
});

test('CURRENT BEHAVIOUR: #1008 invoice matches billing for HSN-only 18% items without a coupon', function () {
  var items = [
    item(8, 'BEV-001', 'Assam CTC Masala Chai 250g', 140, 1, '0902'),
    item(12, 'BEV-003', 'Kokum Sherbet Concentrate 750ml', 180, 2, '2106')
  ];
  var figures = invoice.computeInvoiceFigures({ id: 1008, items: items });
  var billed = pricing.computeTotals(items);

  assert.deepStrictEqual(figures, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    rows: [
      { name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineDiscount: 0, lineTaxable: 140, lineTax: 25.2 },
      { name: 'Kokum Sherbet Concentrate 750ml', sku: 'BEV-003', hsn: '2106', qty: 2, price: 180, gstPercent: 18, line: 360, lineDiscount: 0, lineTaxable: 360, lineTax: 64.8 }
    ]
  });
  assert.strictEqual(figures.tax, billed.tax);
  assert.strictEqual(figures.total, billed.total);
});

test('invoice matches checkout pricing across representative orders', function () {
  var orders = [
    {
      id: 1001,
      items: [
        item(8, 'BEV-001', 'Assam CTC Masala Chai 250g', 140, 2, '0902'),
        item(2, 'GRN-002', 'Unpolished Toor Dal 1kg', 165, 2, '0713')
      ]
    },
    {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        item(1, 'GRN-001', 'Indrayani Basmati Rice 5kg', 640, 1, '1006'),
        item(4, 'OIL-001', 'Cold-Pressed Sunflower Oil 1L', 190, 2, '1512')
      ]
    },
    {
      id: 1004,
      coupon: 'SAVE10',
      items: [
        item(5, 'OIL-002', 'Cold-Pressed Groundnut Oil 5L', 1120, 2, '1508')
      ]
    },
    {
      id: 1008,
      items: [
        item(8, 'BEV-001', 'Assam CTC Masala Chai 250g', 140, 1, '0902'),
        item(12, 'BEV-003', 'Kokum Sherbet Concentrate 750ml', 180, 2, '2106')
      ]
    }
  ];

  orders.forEach(function (order) {
    var figures = invoice.computeInvoiceFigures(order);
    var billed = pricing.computeTotals(order.items, order.coupon);

    assert.deepStrictEqual(
      {
        subtotal: figures.subtotal,
        discount: figures.discount,
        cgst: figures.cgst,
        sgst: figures.sgst,
        tax: figures.tax,
        total: figures.total,
        rows: figures.rows.map(function (row) {
          return {
            hsn: row.hsn,
            gstPercent: row.gstPercent,
            line: row.line,
            lineDiscount: row.lineDiscount,
            lineTaxable: row.lineTaxable,
            lineTax: row.lineTax
          };
        })
      },
      {
        subtotal: billed.subtotal,
        discount: billed.discount,
        cgst: billed.cgst,
        sgst: billed.sgst,
        tax: billed.tax,
        total: billed.total,
        rows: billed.lines.map(function (line) {
          return {
            hsn: line.hsn || '-',
            gstPercent: line.gstPercent,
            line: line.gross,
            lineDiscount: line.discount,
            lineTaxable: line.taxable,
            lineTax: line.tax
          };
        })
      },
      'order #' + order.id
    );
  });
});
