const client = {
    supplier: "Empresa BWD",
    city: "Coromandel",
    active: true,
    amount: 8000,
};

console.log(client)
console.log(client.supplier)
console.log(client.city)
console.log(client.active)
console.log(client.amount)


const clients = [
    { client: "Empresa GBN", amount: 6500},
    { client: "Empresa SLJ", amount: 15000},
    { client: "Empresa AWN", amount: 25000},
]

console.log(clients[1].amount)

const batch = {
    client: "Empresa GBN",
    payments: [
        { supplier: "Fornecedor A", amount: 6500 },
        { supplier: "Fornecedor B", amount: 15000 },
        { supplier: "Fornecedor C", amount: 25000 }
    ]
};

console.log(batch.payments[2].supplier)

batch.payments[1].amount = 18000

console.log(batch.payments[1])

batch.payments.forEach((payment) => {
    console.log(`Fornecedor: ${payment.supplier} Valor: R$ ${payment.amount}`)
})

const payments = [
    { supplier: "Fornecedor A", amount: 6500 },
    { supplier: "Fornecedor B", amount: 18000 },
    { supplier: "Fornecedor C", amount: 25000 }
];

const suppliers = payments.map((payment) => {
    return payment.supplier
})
console.log(suppliers)


const highValuePayments = payments.filter((value) => value.amount > 20000)
console.log(highValuePayments)


const result = payments.filter((payment) => payment.amount > 10000).map((payment) => payment.supplier);
console.log(result)

const receivedPayments = [
    { fornecedor: "Empresa A", valor: "6500.00" },
    { fornecedor: "Empresa B", valor: "18000.00" },
    { fornecedor: "Empresa C", valor: "25000.00" }
];

const standardizedPayments = receivedPayments.map((payment) => {
    return { 
        supplier: payment.fornecedor, 
        amount: Number(payment.valor)
    };
})

console.log(standardizedPayments)

/*
const receivedPayment = {
    fornecedor: "Empresa A",
    valor: "6500.00",
    situacao: "pendente"
};
console.log(typeof receivedPayment)*


console.log(receivedPayment)


const standardizedPayment = {
    supplier: receivedPayment.fornecedor,
    amount: Number(receivedPayment.valor),
    status: "pending"
}
console.log(standardizedPayment)*/