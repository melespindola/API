//Sistema A 
async function buscarEDisparar(){
    const inputOriginal = document.getElementById('cepInput').value;
    const status = document.getElementById('statusSistemaA');

    //Limpando o input do CEP
    const cep = inputOriginal.replace(/\D/g, '');

    //Validação do CEP
    if(cep.length !== 8){
        status.innerText = "Erro: o CEP deve ter exatamente 8 números.";
        return;
    }

    status.innerText = "Consultando ViaCEP...";

    try{
        //Link do ViaCep
        const url= `https://viacep.com.br/ws/${cep}/json/`;
        const response = await fetch(url);
        const dadosCep = await response.json();

        //Validação de dados
        if (dadosCep.erro === "true" || dadosCep.erro === true){
            status.innerText = "Erro: Este CEP não existe na base.";
            return;
        }

        status.innerText = "Endereço encontrado! Disparando Webhook...";

        //Payload: o que será enviado ao sistema B
        const PayloadWebhook = {
            evento: "Cliente.enderco.atualizado",
            timestamp: new Date().toISOString(),
            dados: {
                logradouro: dadosCep.logradouro || "Não informado",
                bairro: dadosCep.bairro|| "Não informado",
                cidade: dadosCep.localidade,
                uf: dadosCep.uf
            }
        };

        //Evento que conecta os dois sistemas
        const eventoWebhook = new CustomEvent('webhook_endpoint', {
            detail: PayloadWebhook
        });

        //Timeout aplicado
        setTimeout(()=> {
            window.dispatchEvent(eventoWebhook);
            status.innerText = "Sucesso! Webhook enviado para o Sistema B.";
        }, 1000);

    } catch (error){
        //Trata falhas e erros
        status.innerText = "Erro crítico de rede ou API fora do ar.";
        console.error(error);
    }
}

//Sistema B 
window.addEventListener('webhook_endpoint', function(requisicao){
    const detalhesCep = requisicao.detail;
    const logElemento = document.getElementById('logWebhok');
    console.log(detalhesCep);
    logElemento.innerText = JSON.stringify(detalhesCep, null, 2);

});

//Janela window - adicionar um evento que 'escuta' a webhoook_endpoint
//Dentro do evento uma função / 'requisição'
//constante para guardar os detalhes do cep recebido
//constante para puxar o id da tag pre do html
//mostrar resultado no console
//inserir innertext na constante anterior  = JSON.stringify(Constante detalhes cep, null, 2)