// Variável global para guardar o valor final
let valorFinal = 0;

function calcularOrcamento() {
    // 1. Pega os elementos (não apenas os valores)
    const servicoEl = document.getElementById("servico");
    const areaEl = document.getElementById("area");
    const acabamentoEl = document.getElementById("acabamento");
    const cidadeEl = document.getElementById("cidade");

    // 2. Pega os valores digitados
    const servico = servicoEl.value;
    const area = parseFloat(areaEl.value);
    const acabamento = acabamentoEl.value;
    const cidade = cidadeEl.value;

    // 3. Remove a borda vermelha caso o cliente esteja tentando de novo
    servicoEl.classList.remove("erro-campo");
    areaEl.classList.remove("erro-campo");
    acabamentoEl.classList.remove("erro-campo");
    cidadeEl.classList.remove("erro-campo");

    // 4. Verifica campo por campo e adiciona a borda vermelha onde estiver vazio
    let temErro = false;

    if (servico === "") {
        servicoEl.classList.add("erro-campo");
        temErro = true;
    }
    if (isNaN(area) || area <= 0) {
        areaEl.classList.add("erro-campo");
        temErro = true;
    }
    if (acabamento === "") {
        acabamentoEl.classList.add("erro-campo");
        temErro = true;
    }
    if (cidade === "") {
        cidadeEl.classList.add("erro-campo");
        temErro = true;
    }

    // 5. Se algum campo estiver vazio, barra a execução
    if (temErro) {
        alert("Por favor, preencha todos os campos destacados em vermelho para calcular o orçamento.");
        return;
    }

    const botao = document.querySelector("form .actions input[type='submit']") || 
                  document.querySelector("form .actions input[type='button']") ||
                  document.querySelector("form .actions button");

    if (botao) {
        if (botao.tagName === "INPUT") {
            botao.value = "Calculando...";
        } else {
            botao.innerText = "Calculando...";
        }
        botao.disabled = true;
        
    }
    const resultadoBox = document.getElementById("resultado-box");
    const btnWhatsapp = document.getElementById("li-whatsapp");
    
    // Reseta tudo e some com os elementos antes de rodar a nova animação
    resultadoBox.classList.remove("mostrar");
    btnWhatsapp.classList.remove("mostrar");
    resultadoBox.style.display = "none";
    btnWhatsapp.style.display = "none";

    // Faz o cálculo
    valorFinal = (parseFloat(servico) * parseFloat(area)) * parseFloat(acabamento);
    document.getElementById("valor-total").innerText = valorFinal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    
    // Delay do cálculo
    setTimeout(function() {
        
        // Torna os elementos visíveis no fluxo do HTML
        resultadoBox.style.display = "block";
        btnWhatsapp.style.display = "block";
        
        // Micro-delay para o CSS engajar a animação de descida e esticamento
        setTimeout(() => {
            resultadoBox.classList.add("mostrar");
            btnWhatsapp.classList.add("mostrar");
        }, 20);

        // Devolve o botão ao normal atualizado para "Calcular"
        if (botao) {
            if (botao.tagName === "INPUT") {
                botao.value = "Simular Orçamento";
            } else {
                botao.innerText = "Simular Orçamento";
            }
            botao.disabled = false;
        }

    }, 1000); 
}

function enviarWhatsApp() {
    // 1. Pega os nomes dos campos escolhidos
    const servicoSelect = document.getElementById("servico");
    const nomeServico = servicoSelect.options[servicoSelect.selectedIndex].text;
    const area = document.getElementById("area").value;
    const acabamentoSelect = document.getElementById("acabamento");
    const nomeAcabamento = acabamentoSelect.options[acabamentoSelect.selectedIndex].text;
    const cidadeSelect = document.getElementById("cidade");
    const nomeCidade = cidadeSelect.options[cidadeSelect.selectedIndex].text; // Pega o nome da cidade
    
    // Pega o que foi digitado na descrição
    const descricao = document.getElementById("descricao").value.trim();

    // 2. Monta o texto base da mensagem
    let textoMensagem = `Olá, L2S Engenharia! Usei o simulador do site.\n\n`;
    textoMensagem += `*Serviço:* ${nomeServico}\n`;
    textoMensagem += `*Área:* ${area}m²\n`;
    textoMensagem += `*Acabamento:* ${nomeAcabamento}\n`;
    textoMensagem += `*Local da Obra:* ${nomeCidade}\n\n`; // Adiciona a cidade na mensagem
    
    // Se o cliente escreveu algo na descrição, adiciona na mensagem do WhatsApp
    if (descricao !== "") {
        textoMensagem += `*Detalhes do Pedido:* ${descricao}\n\n`;
    }
    
    textoMensagem += `*Estimativa:* R$ ${valorFinal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n\nGostaria de agendar uma visita técnica!`;

    // 3. Cria o link com o número do Luciano
    const numeroTelefone = "5511944663638"; 

    const linkWhatsApp = `https://api.whatsapp.com/send?phone=${numeroTelefone}&text=${encodeURIComponent(textoMensagem)}`;

    // 4. Abre o WhatsApp em uma nova aba
    window.open(linkWhatsApp, '_blank');
}

document.querySelectorAll("#simulador input, #simulador select, #simulador textarea")
.forEach(campo => {

    campo.addEventListener("change", () => {

        document.getElementById("resultado-box").style.display = "none";
        document.getElementById("li-whatsapp").style.display = "none";

    });

});