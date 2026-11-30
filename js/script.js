"use strict";
const form = document.getElementById("payment-form")
const client = document.getElementById("client")
const json = document.getElementById("json-input")
const summary = document.getElementById("summary")
const approvedResults = document.getElementById("approved-results")
const rejectedResults = document.getElementById("rejected-results")
const exportButton = document.getElementById("export-button");
const mainContainer = document.getElementById("main-container");
const resultsPanel = document.getElementById("results-panel");



form.addEventListener('submit', (event) => {
    event.preventDefault();

    mainContainer.classList.add("has-results");
    resultsPanel.hidden = false;

    approvedPayments = [];
    exportButton.disabled = true;

    approvedResults.innerHTML = "";
    rejectedResults.innerHTML = "";

    const company = client.value
    const value = json.value

    try {
        const validStructure = []
        const invalidStructure = []
        let result = []

        if (value.trim() === "") {
            summary.textContent = "Insira os dados JSON para continuar.";
            approvedResults.innerHTML = "";
            rejectedResults.innerHTML = "";
            return;
        }

        const data = JSON.parse(value)

        if (typeof data === "object" && data !== null && !Array.isArray(data) && Object.keys(data).length === 0) {
            summary.textContent = "Objeto vazio. Preencha o JSON corretamente."
            approvedResults.innerHTML = "";
            rejectedResults.innerHTML = "";
            return;
        }

        const payments = Array.isArray(data) ? data : [data]

        if (payments.length === 0) {
            summary.textContent = "Lista vazia. Preencha o JSON corretamente."
            approvedResults.innerHTML = "";
            rejectedResults.innerHTML = "";
            return;
        }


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
            summary.textContent = messages.unknownClient
            approvedResults.innerHTML = ""
            rejectedResults.innerHTML = ""
            return;

        }
        else {
            result = validStructure.map(payment => normalize(payment))
            const processedPayments = processPayments(result);

            const allRejectedPayments = [...invalidStructure, ...processedPayments.rejectedPayments]

            const finalResult = {
                approved: processedPayments.approvedPayments,
                rejected: allRejectedPayments,

            }
            approvedPayments = finalResult.approved;

            exportButton.disabled = approvedPayments.length === 0

            summary.textContent = `Processamento concluído. Total de pagamentos recebidos da empresa ${company}: ${payments.length}.`

            approvedResults.innerHTML = `
                <h3>Pagamentos aprovados: ${finalResult.approved.length}</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Fornecedor</th>
                            <th>Valor</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody id="approved-table-body"></tbody>
                </table>
            `;

            const approvedTableBody = document.getElementById("approved-table-body");

            finalResult.approved.forEach(payment => {
                const row = document.createElement("tr");

                const supplierCell = document.createElement("td");
                supplierCell.textContent = payment.supplier;

                const amountCell = document.createElement("td");
                amountCell.textContent = payment.amount;

                const statusCell = document.createElement("td");
                statusCell.textContent = translateStatus(payment.status);

                row.append(supplierCell, amountCell, statusCell);
                approvedTableBody.appendChild(row);
            });

            rejectedResults.innerHTML = `
                <h3>Pagamentos rejeitados: ${allRejectedPayments.length}</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Fornecedor</th>
                            <th>Valor</th>
                            <th>Status</th>
                            <th>Motivo da rejeição</th>
                        </tr>
                    </thead>
                    <tbody id="rejected-table-body"></tbody>
                </table>
            `;

            const rejectedTableBody = document.getElementById("rejected-table-body");

            allRejectedPayments.forEach(rejected => {
                const row = document.createElement("tr");

                let supplier;
                let amount;
                let status;
                let errors;

                if (rejected.stage === "structural") {
                    supplier = "Não informado";
                    amount = "Não informado";
                    status = "Não informado";
                    errors = rejected.errors.join(", ");
                } else {
                    supplier = rejected.payment.supplier || "Não informado";
                    amount = rejected.payment.amount ?? "Não informado";
                    status = translateStatus(rejected.payment.status);
                    errors = rejected.errors.join(", ");
                }

                const values = [
                    supplier,
                    amount,
                    status,
                    errors
                ];

                values.forEach(value => {
                    const cell = document.createElement("td");
                    cell.textContent = value;
                    row.appendChild(cell);
                });

                rejectedTableBody.appendChild(row);
            });
        }


    } catch (error) {
        console.error("Erro ao processar JSON:", error);

        summary.textContent = "Não foi possível processar os dados. Verifique se o JSON enviado está no formato correto.";

        approvedResults.innerHTML = "";
        rejectedResults.innerHTML = "";
    }
});
let approvedPayments = []

exportButton.addEventListener("click", () => {
    const jsonContent = JSON.stringify(approvedPayments, null, 2);

    const file = new Blob([jsonContent], {
        type: "application/json"
    });

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");
    link.href = url;
    link.download = "databridge-approved-payments.json";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
});

function normalizeCompanyBWD(payment) {
    return {
        supplier: payment.fornecedor,
        amount: Number(payment.valor),
        status: payment.situacao === "pendente" ? "pending" : payment.situacao === "pago" ? "paid" : "unknown",
        source: "client-bwd",
    };
}

function normalizeCompanyGBN(payment) {
    let status = payment.payment_status

    if (typeof status === "string") {
        status = status.toLowerCase()
    }
    else {
        status = "unknown"
    }

    return {
        supplier: payment.company_name,
        amount: Number(payment.payment_value),
        status: status === "pending" ? "pending" : status === "paid" ? "paid" : "unknown",
        source: "client-gbn",
    };
}

function normalizeCompanySLJ(payment) {
    return {
        supplier: payment.vendor,
        amount: Number(payment.amount_paid),
        status: payment.status_code === 1 ? "pending" : payment.status_code === 2 ? "paid" : "unknown",
        source: "client-slj",
    };
}

function normalizeCompanyAWN(payment) {

    let transaction = payment.transaction
    let status = ""
    let amount = NaN

    if (typeof transaction === "object" && transaction !== null) {

        const number = (Number(transaction.total))

        if (Number.isFinite(number)) {
            amount = number
        }

        if (typeof transaction.state === "string") {
            status = transaction.state.toLowerCase()
        }
        else {
            status = "unknown"
        }
    }
    else {
        status = "unknown"
    }


    return {
        supplier: payment.vendor_name,
        amount: amount,
        status: status === "open" ? "pending" : status === "settled" ? "paid" : "unknown",
        source: "client-awn",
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
Teste empresa GBN
[
  {
    "company_name": "Agropecuária Horizonte",
    "payment_value": 588.17,
    "payment_status": "paid"
  },
  {
    "company_name": "Transportes Minas",
    "payment_value": 725.59,
    "payment_status": "pending"
  },
  {
    "company_name": "Comercial São Lucas",
    "payment_value": 863.01,
    "payment_status": "paid"
  },
  {
    "company_name": "Fazenda Boa Vista",
    "payment_value": 1000.43,
    "payment_status": "pending"
  },
  {
    "company_name": "Distribuidora Central",
    "payment_value": 1137.85,
    "payment_status": "paid"
  },
  {
    "company_name": "Oficina Brasil",
    "payment_value": 1275.27,
    "payment_status": "pending"
  },
  {
    "company_name": "Cooperativa Vale Verde",
    "payment_value": 1412.69,
    "payment_status": "paid"
  },
  {
    "company_name": "Logística Triângulo",
    "payment_value": 1550.11,
    "payment_status": "pending"
  },
  {
    "company_name": "Mercado Imperial",
    "payment_value": 1687.53,
    "payment_status": "paid"
  },
  {
    "company_name": "Fertilizantes União",
    "payment_value": 1824.95,
    "payment_status": "pending"
  },
  {
    "company_name": "Máquinas do Cerrado",
    "payment_value": 1962.37,
    "payment_status": "paid"
  },
  {
    "company_name": "Armazém Nacional",
    "payment_value": 2099.79,
    "payment_status": "pending"
  },
  {
    "company_name": "Construtora Planalto",
    "payment_value": 2237.21,
    "payment_status": "paid"
  },
  {
    "company_name": "Agroindustrial Santa Fé",
    "payment_value": 2374.63,
    "payment_status": "pending"
  },
  {
    "company_name": "Autopeças Ribeiro",
    "payment_value": 2512.05,
    "payment_status": "paid"
  },
  {
    "company_name": "Serviços Gerais Alfa",
    "payment_value": 2649.47,
    "payment_status": "pending"
  },
  {
    "company_name": "Comercial Primavera",
    "payment_value": 2786.89,
    "payment_status": "paid"
  },
  {
    "company_name": "Transportadora Rota Sul",
    "payment_value": 2924.31,
    "payment_status": "pending"
  },
  {
    "company_name": "Fazenda Santa Maria",
    "payment_value": 3061.73,
    "payment_status": "paid"
  },
  {
    "company_name": "Distribuidora do Campo",
    "payment_value": 3199.15,
    "payment_status": "pending"
  },
  {
    "company_name": "Metalúrgica Andrade",
    "payment_value": 3336.57,
    "payment_status": "paid"
  },
  {
    "company_name": "Cooperativa Esperança",
    "payment_value": 3473.99,
    "payment_status": "pending"
  },
  {
    "company_name": "Atacado Minas Gerais",
    "payment_value": 3611.41,
    "payment_status": "paid"
  },
  {
    "company_name": "Tecnologia Rural",
    "payment_value": 3748.83,
    "payment_status": "pending"
  },
  {
    "company_name": "Cerealista Boa Safra",
    "payment_value": 3886.25,
    "payment_status": "paid"
  },
  {
    "company_name": "Madeireira Central",
    "payment_value": 4023.67,
    "payment_status": "pending"
  },
  {
    "company_name": "Oficina do Produtor",
    "payment_value": 4161.09,
    "payment_status": "paid"
  },
  {
    "company_name": "Comercial Três Irmãos",
    "payment_value": 4298.51,
    "payment_status": "pending"
  },
  {
    "company_name": "Logística Horizonte",
    "payment_value": 4435.93,
    "payment_status": "paid"
  },
  {
    "company_name": "Agropecuária Nacional",
    "payment_value": 4573.35,
    "payment_status": "pending"
  },
  {
    "company_name": "Fornecedor com valor inválido",
    "payment_value": "valor desconhecido",
    "payment_status": "paid"
  },
  {
    "company_name": "Fornecedor com status inválido",
    "payment_value": 1250.0,
    "payment_status": "cancelled"
  },
  {
    "company_name": "",
    "payment_value": 980.5,
    "payment_status": "pending"
  },
  {
    "company_name": "Fornecedor com valor zero",
    "payment_value": 0,
    "payment_status": "paid"
  },
  {
    "company_name": "Fornecedor com valor negativo",
    "payment_value": -75.0,
    "payment_status": "pending"
  },
  {
    "company_name": "Fornecedor com status ausente",
    "payment_value": 610.0
  }
]
*/