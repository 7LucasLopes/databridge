const json = '{"supplier": "Empresa A", "amount": 6500}';

console.log(typeof json)

const payment = JSON.parse(json)
console.log(typeof payment)

const payments = [
  { supplier: "Empresa A", amount: 6500 },
  { supplier: "Empresa B", amount: 0 },
  { supplier: "Empresa C", amount: 25000 },
  { supplier: "", amount: 1800 },
  { supplier: "Empresa D", amount: -500 }
];

const jsontest = JSON.stringify(payments)
console.log(typeof jsontest)