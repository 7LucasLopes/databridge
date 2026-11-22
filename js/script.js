"use strict";
const form = document.getElementById("payment-form")
const client = document.getElementById("client")
const json = document.getElementById("json-input")
const summary = document.getElementById("summary")
const approvedResults = document.getElementById("approved-results")
const rejectedResults = document.getElementById("rejected-results")

form.addEventListener('submit', (event) => {
    event.preventDefault();

    const company = client.value
    const value = json.value

    try {
        const validStructure = []
        const invalidStructure = []
        let result = []

        const data = JSON.parse(value)

        const payments = Array.isArray(data) ? data : [data]


        for (let i = 0; i < payments.length; i++) {
            if (typeof payments[i] === "object" && payments[i] !== null && !Array.isArray(payments[i])) {
                validStructure.push(payments[i])
            }
            else {
                invalidStructure.push({
                    payment: payments[i],
                    errors: [messages.invalidObject],
                    stage: "structural"
                })

            }
        }

        const normalize = normalizers[company]

        if (typeof normalize !== "function") {
            console.log(messages.unknownClient)
        }
        else {
            result = validStructure.map(payment => normalize(payment))
            const processedPayments = processPayments(result);

            const allRejectedPayments = [...invalidStructure, ...processedPayments.rejectedPayments]

            const finalResult = {
                approved: processedPayments.approvedPayments,
                rejected: allRejectedPayments,
            }
            const approvedHTML = finalResult.approved.map(payment => {
                return `
                    <tr>
                        <td>${payment.supplier}</td>
                        <td>${payment.amount}</td>
                        <td>${translateStatus(payment.status)}</td>
                    </tr>
                `
            }).join("")

            const rejectedHTML = finalResult.rejected.map(rejected => {
                if (rejected.stage === "structural") {
                    return `
                    <tr>
                        <td>Não informado</td>
                        <td>Não informado</td>
                        <td>Não informado</td>
                        <td>Objeto inválido: estrutura do registro inválida</td>                        
                    </tr>
                `
                }
                else {
                    return `
                    <tr>
                    
                        <td>Fornecedor: ${rejected.payment.supplier || "Não informado"}</td>
                        <td>Valor: ${rejected.payment.amount}</td>
                        <td>Situação: ${translateStatus(rejected.payment.status)}</td>
                        <td>Erros: ${rejected.errors.join(", ")}</td>
                    </tr>
                    `
                }
            }).join("")

            summary.innerHTML = `<h3>Processamento concluído</h3>
            <span>Total de pagamentos encaminhados pela empresa "${company}": <strong>${payments.length}</strong></span> `;
            approvedResults.innerHTML = `
                <span>Quantidade de pagamentos aprovados: <strong>${finalResult.approved.length}</strong></span>
                  <table>
                        <thead>
                            <tr>
                                <th>Fornecedor</th>
                                <th>Valor</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${approvedHTML}
                        </tbody>
                    </table>

            `
            rejectedResults.innerHTML = `
                <span>Quantidade de pagamentos rejeitados: <strong>${allRejectedPayments.length}</strong></span>
                    <table>    
                        <thead>
                            <tr>
                                <th>Fornecedor</th>
                                <th>Valor</th>
                                <th>Status</th>
                                <th>Motivo da rejeição</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rejectedHTML}
                        </tbody>
                    </table>`

        }


    } catch (error) {
        console.error(error)
    }
});

function normalizeCompanyBWD(payment) {
    return {
        supplier: payment.fornecedor,
        amount: Number(payment.valor),
        status: payment.situacao === "pendente" ? "pending" : payment.situacao === "pago" ? "paid" : "unknown",
        source: "cliente-bwd",
    };
}

function normalizeCompanyGBN(payment) {

    const status = payment.payment_status.toLowerCase()

    return {
        supplier: payment.company_name,
        amount: Number(payment.payment_value),
        status: status === "pending" ? "pending" : status === "paid" ? "paid" : "unknown",
        source: "cliente-gbn",
    };
}

function normalizeCompanySLJ(payment) {
    return {
        supplier: payment.vendor,
        amount: Number(payment.amount_paid),
        status: payment.status_code === 1 ? "pending" : payment.status_code === 2 ? "paid" : "unknown",
        source: "cliente-slj",
    };
}

function normalizeCompanyAWN(payment) {

    const status = payment.transaction.state.toLowerCase()

    return {
        supplier: payment.vendor_name,
        amount: Number(payment.transaction.total),
        status: status === "open" ? "pending" : status === "settled" ? "paid" : "unknown",
        source: "cliente-awn",
    }
}

const normalizers = {
    "client-bwd": normalizeCompanyBWD,
    "client-gbn": normalizeCompanyGBN,
    "client-slj": normalizeCompanySLJ,
    "client-awn": normalizeCompanyAWN,
}

function validatePayment(payment) {
    const errors = [];

    if (typeof payment.supplier !== "string" || payment.supplier.trim() === "") {
        errors.push(messages.missingSupplier)
    }
    if (!Number.isFinite(payment.amount)) {
        errors.push(messages.invalidAmount)
    } else if (payment.amount <= 0) {
        errors.push(messages.negativeAmount)
    }

    if (payment.status !== "pending" && payment.status !== "paid") {
        errors.push(messages.invalidStatus)
    }

    return errors;
}

function processPayments(payments) {
    const approvedPayments = []
    const rejectedPayments = []

    for (let i = 0; i < payments.length; i++) {

        const errors = validatePayment(payments[i])

        if (errors.length > 0) {
            rejectedPayments.push({
                payment: payments[i],
                errors: errors,
                stage: "business"
            })
        }
        else {
            approvedPayments.push(payments[i])
        }
    }
    return { approvedPayments, rejectedPayments }
}

function translateStatus(status) {
    const translations = {
        pending: "Pendente",
        paid: "Pago",
        unknown: "Desconhecido"
    }

    return translations[status] || "Desconhecido"
}

const messages = {
    invalidObject: "Objeto inválido",
    missingSupplier: "Fornecedor não informado",
    invalidAmount: "O valor não é numérico",
    negativeAmount: "O valor deve ser maior que zero",
    invalidStatus: "Status de pagamento inválido",
    unknownClient: "Cliente não localizado no sistema."
}



/*
[
  {
    "company_name": "Empresa GBN A",
    "payment_value": 6500,
    "payment_status": "pending"
  },
  42,
  {
    "company_name": "",
    "payment_value": 8500,
    "payment_status": "paid"
  },
  {
    "company_name": "Empresa GBN C",
    "payment_value": -1200,
    "payment_status": "cancelled"
  },
  {
    "company_name": "Empresa GBN D",
    "payment_value": 3200.5,
    "payment_status": "paid"
  }
]


*/

