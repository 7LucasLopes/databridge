/*const validPayments = payments.filter((payment) => payment.supplier != "").filter((payment) => payment.amount > 0);
console.log(validPayments)

const invalidPayments = payments.filter((payment) =>{
    return payment.supplier === "" || payment.amount <= 0;
});
console.log(invalidPayments)

const payment = {
  supplier: "",
  amount: -500
};

function validatePayment(payment) {
    const errors = []

    if (payment.supplier === "")
        errors.push("Fornecedor não informado")

    if (payment.amount <= 0)
        errors.push("O valor deve ser maior que zero")

    return errors
}

console.log(validatePayment(payment))
*/
const payments = [
  { supplier: "Empresa A", amount: 6500 },
  { supplier: "Empresa B", amount: 0 },
  { supplier: "Empresa C", amount: 25000 },
  { supplier: "", amount: 1800 },
  { supplier: "Empresa D", amount: -500 }
];

function validatePayment(payments) {
    const valid = []
    const invalid = []

    for (let i = 0; i < payments.length; i++) {

        if (payments[i].supplier === "")
            invalid.push(`Fornecedor não informado na posição ${i} do array de pagamentos.`)
        else if (payments[i].amount <= 0)
            invalid.push(`O valor de pagamento do fornecedor deve ser maior que zero. Erro na posição ${i} do array de pagamentos.`)

        else {
            valid.push(payments[i])
        }
    }

    return { invalid, valid}
}

//console.log(validatePayment(payments))


function validatePayment(payment) {
    const errors = [];

    if (payment.supplier === "") {
        errors.push("Fornecedor não informado");
    }

    if (!Number.isFinite(payment.amount)) {
        errors.push("O valor informado não é numérico")
    }else if (payment.amount <= 0) {
        errors.push("O valor deve ser maior que zero");
    }

    return errors;
}

/*console.log(validatePayment({ supplier: "", amount: -500 }));*/

function validatePayments(payments) {
    const valid = []
    const invalid = []
    let total = 0
    let totalValid = 0
    let totalInvalid = 0

    for (let i = 0; i < payments.length; i++) {

        const erros = validatePayment(payments[i])

        if (erros.length === 0) {
            valid.push(payments[i])
        }
        else {
            invalid.push({
                payment: payments[i], 
                errors: erros
            })
        }        
    }

    return { 
        total: payments.length, 
        totalValid: valid.length, 
        totalInvalid: invalid.length, 
        valid, 
        invalid }
}
console.log(validatePayments(payments))

/*
const receivedPayments = [
    { fornecedor: "Empresa A", valor: "6500.00", situacao: "pendente" },
    { fornecedor: "Empresa B", valor: "18000.00", situacao: "pendente" },
    { fornecedor: "Empresa C", valor: "25000.00", situacao: "pago" }    
];

const standardizedPayments = receivedPayments.map((payment) => {

    let situacao = payment.situacao === "pendente" ? "pending" : payment.situacao === "pago" ? "paid" : "unknown"

    return { 
        supplier: payment.fornecedor, amount: Number(payment.valor), status:  situacao
    }
    
})

console.log(standardizedPayments)

const payment = { fornecedor: "Empresa BNM", valor: "40000", situacao: "pendente"}

function normalizePayment(payment) {

    const situacao = payment.situacao === "pendente" ? "pending" : payment.situacao === "pago" ? "paid" : "unknown"

    return {
        supplier: payment.fornecedor, 
        amount: Number(payment.valor),
        status: situacao
    }

}
console.log(normalizePayment(payment))

const standardizedPayments = receivedPayments.map((payment) => normalizePayment(payment))

console.log(standardizedPayments)*/