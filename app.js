// Estado Global
let cadastros = [];
let isDataLoaded = false;

// Configuração do Banco de Dados Sem Limite (IndexedDB)
localforage.config({
    name: 'RosaReviverDB',
    storeName: 'cadastros',
    description: 'Banco de dados offline para Cadastros (Armazena muitos Gigas sem travar)'
});

// Ao inicializar a aplicação, carrega do IndexedDB e faz a migração do localStorage antigo para não perder nada
async function bootBanco() {
    try {
        let rs = await localforage.getItem('rosaReviver_cadastros');
        if (!rs) {
            // Migração
            let oldData = localStorage.getItem('rosaReviver_cadastros');
            if (oldData) {
                rs = JSON.parse(oldData);
                await localforage.setItem('rosaReviver_cadastros', rs);
                console.log("Migração concluída do localStorage com sucesso");
            }
        }
        if (rs) cadastros = rs;
        isDataLoaded = true;
    } catch (e) {
        console.error("Erro no IndexedDB", e);
        alert("Falha grave ao conectar ao banco de dados do seu navegador. Seus cadastros podem não ser salvos.");
    }
}
bootBanco();

// Elementos DOM - Login
const loginOverlay = document.getElementById('loginOverlay');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');

// Elementos DOM - Nav
const btnNovoCadastro = document.getElementById('btnNovoCadastro');
const btnListaCadastros = document.getElementById('btnListaCadastros');
const btnDashboardNav = document.getElementById('btnDashboardNav');
const btnLogout = document.getElementById('btnLogout');
const sectionCadastro = document.getElementById('sectionCadastro');
const sectionLista = document.getElementById('sectionLista');
const sectionDashboard = document.getElementById('sectionDashboard');
const sectionImprimir = document.getElementById('sectionImprimir');
const btnImprimirNav = document.getElementById('btnImprimirNav');

// Elementos DOM - Imprimir Termo
const buscaImprimirId = document.getElementById('buscaImprimirId');
const btnBuscarImprimir = document.getElementById('btnBuscarImprimir');
const resultadoBuscaImprimir = document.getElementById('resultadoBuscaImprimir');
const formEditPrint = document.getElementById('formEditPrint');
const btnConfirmarImpressao = document.getElementById('btnConfirmarImpressao');
let cadAtualImpressao = null; // Armazena cadastro atual para buscar imagens

// Elementos DOM - Form
const registrationForm = document.getElementById('registrationForm');
const dataNascimento = document.getElementById('dataNascimento');
const blocoResponsavel = document.getElementById('blocoResponsavel');
const fotoPerfilInput = document.getElementById('fotoPerfil');
const documentosInput = document.getElementById('documentos');
const radiosTipo = document.querySelectorAll('input[name="tipoCadastro"]');
const blocoColaborador = document.getElementById('blocoColaborador');
const respBlocoColaborador = document.getElementById('respBlocoColaborador');
const blocoAluno = document.getElementById('blocoAluno');
const cursoAluno = document.getElementById('cursoAluno');
const blocoCursoOutro = document.getElementById('blocoCursoOutro');
const cursoOutro = document.getElementById('cursoOutro');

// Elementos DOM - Tabela
const usersTableBody = document.getElementById('usersTableBody');
const emptyState = document.getElementById('emptyState');
const btnExportExcel = document.getElementById('btnExportExcel');

// Elementos DOM - Aniversariantes
const modalAniversariantes = document.getElementById('modalAniversariantes');
const btnFecharModalAniver = document.getElementById('btnFecharModalAniver');
const modalMesAtualNome = document.getElementById('mesAtualNome');
const modalNenhumAniver = document.getElementById('modalNenhumAniver');
const modalSectionAlunos = document.getElementById('modalSectionAlunos');
const modalSectionColab = document.getElementById('modalSectionColab');
const modalListaAlunos = document.getElementById('modalListaAlunos');
const modalListaColab = document.getElementById('modalListaColab');

const dashMesAtualNome = document.getElementById('dashMesAtualNome');
const dashNenhumAluno = document.getElementById('dashNenhumAluno');
const dashNenhumColab = document.getElementById('dashNenhumColab');
const dashListaAlunos = document.getElementById('dashListaAlunos');
const dashListaColab = document.getElementById('dashListaColab');

if (btnFecharModalAniver) {
    btnFecharModalAniver.addEventListener('click', () => {
        modalAniversariantes.style.display = 'none';
    });
}

/* --- LÓGICA DE LOGIN --- */
let currentUserRole = '';

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    if (user === 'ADM' && pass === 'RosaReviver') {
        currentUserRole = 'ADM';
        entrarNoSistema();
    } else if (user === 'INSTITUTO' && pass === 'RosaInst') {
        currentUserRole = 'INSTITUTO';
        entrarNoSistema();
    } else {
        loginError.style.display = 'block';
    }
});

async function entrarNoSistema() {
    loginOverlay.style.display = 'none';
    
    // Mostra tela de carregando breve
    const divLoading = document.createElement('div');
    divLoading.style = "position: fixed; inset: 0; background: rgba(255,255,255,0.9); z-index: 99999; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; color: #db2777; font-weight: bold;";
    divLoading.innerText = "⏳ Conectando Módulo de Armazenamento...";
    document.body.appendChild(divLoading);

    // Esperar o localforage carregar se o usuario logar rápido demais
    while(!isDataLoaded) { await new Promise(r => setTimeout(r, 100)); }
    
    document.body.removeChild(divLoading);

    dashboard.style.display = 'block';
    loginError.style.display = 'none';
    
    if (currentUserRole === 'INSTITUTO') {
        btnDashboardNav.style.display = 'inline-block';
    } else {
        btnDashboardNav.style.display = 'none';
    }
    
    sectionCadastro.style.display = 'block';
    sectionLista.style.display = 'none';
    sectionDashboard.style.display = 'none';
    sectionImprimir.style.display = 'none';
    btnNovoCadastro.classList.add('active');
    btnListaCadastros.classList.remove('active');
    btnDashboardNav.classList.remove('active');
    btnImprimirNav.classList.remove('active');
    
    atualizarTabela(); // Carrega os dados na inicialização
    
    // Configurar saudação baseada na hora
    const hora = new Date().getHours();
    let saudacao = "Boa noite!";
    if (hora >= 5 && hora < 12) saudacao = "Bom dia!";
    else if (hora >= 12 && hora < 18) saudacao = "Boa tarde!";
    
    const labelGreeting = document.getElementById('modalGreeting');
    if (labelGreeting) labelGreeting.innerText = saudacao;

    // Verifica aniversariantes e sempre exibe o modal de boas-vindas ao logar
    verificarAniversariantesDoMes();
    verificarAlertasSessao();
    verificarAniversariosEmpresa();
    modalAniversariantes.style.display = 'flex';
}

function verificarAniversariantesDoMes() {
    const hoje = new Date();
    const mesAtual = hoje.getMonth() + 1; // 1 a 12
    const mesesNomes = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const nomeMes = mesesNomes[hoje.getMonth()];

    if(modalMesAtualNome) modalMesAtualNome.innerText = nomeMes;
    if(dashMesAtualNome) dashMesAtualNome.innerText = nomeMes;

    const aniversariantesAlunos = [];
    const aniversariantesColab = [];

    cadastros.forEach(cad => {
        if (!cad.dataNascimento) return;
        // dataNascimento está no formato YYYY-MM-DD
        const partes = cad.dataNascimento.split('-');
        if (partes.length === 3) {
            const ano = partes[0];
            const mes = parseInt(partes[1], 10);
            const dia = parseInt(partes[2], 10);

            if (mes === mesAtual) {
                if (cad.tipo === 'Aluno') {
                    aniversariantesAlunos.push({ nome: cad.nome, dia: dia });
                } else {
                    aniversariantesColab.push({ nome: cad.nome, dia: dia });
                }
            }
        }
    });

    // Ordenar por dia
    aniversariantesAlunos.sort((a,b) => a.dia - b.dia);
    aniversariantesColab.sort((a,b) => a.dia - b.dia);

    const renderList = (lista, ulElementModal, ulElementDash, emptyDash, sectionModal) => {
        if(ulElementModal) ulElementModal.innerHTML = '';
        if(ulElementDash) ulElementDash.innerHTML = '';
        
        if (lista.length === 0) {
            if (sectionModal) sectionModal.style.display = 'none';
            if (emptyDash) emptyDash.style.display = 'block';
        } else {
            if (sectionModal) sectionModal.style.display = 'block';
            if (emptyDash) emptyDash.style.display = 'none';
            
            lista.forEach(item => {
                if(ulElementModal) {
                    const liModal = document.createElement('li');
                    liModal.innerHTML = `<span>${item.nome}</span> <strong>Dia ${item.dia}</strong>`;
                    ulElementModal.appendChild(liModal);
                }
                
                if(ulElementDash) {
                    const liDash = document.createElement('li');
                    liDash.innerHTML = `<span>${item.nome}</span> <strong>Dia ${item.dia}</strong>`;
                    ulElementDash.appendChild(liDash);
                }
            });
        }
    };

    // Alunos
    renderList(aniversariantesAlunos, modalListaAlunos, dashListaAlunos, dashNenhumAluno, modalSectionAlunos);
    
    // Colaboradores
    renderList(aniversariantesColab, modalListaColab, dashListaColab, dashNenhumColab, modalSectionColab);

    // Lógica do Modal Vazio
    if (aniversariantesAlunos.length === 0 && aniversariantesColab.length === 0) {
        if(modalNenhumAniver) modalNenhumAniver.style.display = 'block';
    } else {
        if(modalNenhumAniver) modalNenhumAniver.style.display = 'none';
    }
    
    return (aniversariantesAlunos.length > 0 || aniversariantesColab.length > 0);
}

/* --- FUNÇÃO AUXILIAR DE DATA --- */
function calcularTempoMeses(dataRegistro) {
    if (!dataRegistro) return 0;
    let dataCadastro;
    const partes = dataRegistro.split('/'); // DD/MM/YYYY
    if (partes.length === 3) {
        dataCadastro = new Date(partes[2], parseInt(partes[1], 10) - 1, parseInt(partes[0], 10));
    } else if (dataRegistro.indexOf('-') > -1) {
        dataCadastro = new Date(dataRegistro + "T00:00:00");
    } else {
        return 0;
    }
    const hoje = new Date();
    let diffMeses = (hoje.getFullYear() - dataCadastro.getFullYear()) * 12 + (hoje.getMonth() - dataCadastro.getMonth());
    if (hoje.getDate() < dataCadastro.getDate()) {
        diffMeses--;
    }
    return Math.max(0, diffMeses);
}

function verificarAlertasSessao() {
    const areaAlerta = document.getElementById('modalAlertasSessaoArea');
    const listaAlerta = document.getElementById('modalListaAlertasSessao');
    if(!areaAlerta || !listaAlerta) return;

    listaAlerta.innerHTML = '';
    let qtd = 0;

    cadastros.forEach(cad => {
        if (cad.status !== 'Inativo' && cad.fase === 'Em sessão' && cad.curso === 'Avaliação psicológica') {
            const meses = calcularTempoMeses(cad.dataRegistro);
            if (meses >= 5) {
                qtd++;
                const li = document.createElement('li');
                li.innerHTML = `<span><strong>${cad.numeroInscricao || '-'}</strong> - ${cad.nome}</span> <strong style="color: #991b1b;">${meses} meses</strong>`;
                listaAlerta.appendChild(li);
            }
        }
    });

    if (qtd > 0) {
        areaAlerta.style.display = 'block';
    } else {
        areaAlerta.style.display = 'none';
    }
}

function verificarAniversariosEmpresa() {
    const areaAlertaModal = document.getElementById('modalAlertaAniversarioEmpresa');
    const listaAlertaModal = document.getElementById('modalListaAniversarioEmpresa');
    const dashNenhum = document.getElementById('dashNenhumAniverEmpresa');
    const dashLista = document.getElementById('dashListaAniversarioEmpresa');
    
    if(!areaAlertaModal || !listaAlertaModal || !dashLista) return;

    listaAlertaModal.innerHTML = '';
    dashLista.innerHTML = '';
    let qtd = 0;

    cadastros.forEach(cad => {
        if (cad.status !== 'Inativo' && cad.tipo === 'Colaborador') {
            const meses = calcularTempoMeses(cad.dataRegistro);
            // Avisar se faltar 1 mes para o ano (11, 23, 35...) ou completando ano (12, 24, 36...)
            if (meses > 0 && (meses % 12 === 11 || meses % 12 === 0)) {
                qtd++;
                const anos = Math.ceil(meses / 12);
                let msg = meses % 12 === 11 ? `Falta 1 mês para ${anos} ano(s)!` : `Completando ${anos} ano(s) este mês!`;
                
                const liModal = document.createElement('li');
                liModal.innerHTML = `<span><strong>${cad.nome}</strong></span> <strong style="color: #1d4ed8;">${msg} (${meses} meses)</strong>`;
                listaAlertaModal.appendChild(liModal);
                
                const liDash = document.createElement('li');
                liDash.style = 'padding: 0.8rem; border: 1px solid #bfdbfe; border-radius: 6px; background: rgba(219, 234, 254, 0.3); display: flex; flex-direction: column; gap: 0.3rem;';
                liDash.innerHTML = `<span style="font-weight: 600; color: #1e3a8a;">${cad.nome}</span>
                                    <span style="font-size:0.85rem; color: #1d4ed8; font-weight: bold;">${msg}</span>
                                    <span style="font-size:0.8rem; color: #64748b;">Na instituição há ${meses} meses</span>`;
                dashLista.appendChild(liDash);
            }
        }
    });

    if (qtd > 0) {
        areaAlertaModal.style.display = 'block';
        if(dashNenhum) dashNenhum.style.display = 'none';
    } else {
        areaAlertaModal.style.display = 'none';
        if(dashNenhum) dashNenhum.style.display = 'block';
    }
}

/* --- LÓGICA DE NAVEGAÇÃO --- */
btnNovoCadastro.addEventListener('click', () => {
    sectionCadastro.style.display = 'block';
    sectionLista.style.display = 'none';
    sectionDashboard.style.display = 'none';
    sectionImprimir.style.display = 'none';
    btnNovoCadastro.classList.add('active');
    btnListaCadastros.classList.remove('active');
    btnDashboardNav.classList.remove('active');
    btnImprimirNav.classList.remove('active');
});

btnListaCadastros.addEventListener('click', () => {
    sectionCadastro.style.display = 'none';
    sectionLista.style.display = 'block';
    sectionDashboard.style.display = 'none';
    sectionImprimir.style.display = 'none';
    btnNovoCadastro.classList.remove('active');
    btnListaCadastros.classList.add('active');
    btnDashboardNav.classList.remove('active');
    btnImprimirNav.classList.remove('active');
    atualizarTabela();
});

btnDashboardNav.addEventListener('click', () => {
    sectionCadastro.style.display = 'none';
    sectionLista.style.display = 'none';
    sectionDashboard.style.display = 'block';
    sectionImprimir.style.display = 'none';
    btnNovoCadastro.classList.remove('active');
    btnListaCadastros.classList.remove('active');
    btnDashboardNav.classList.add('active');
    btnImprimirNav.classList.remove('active');
    renderizarGraficos();
});

btnImprimirNav.addEventListener('click', () => {
    sectionCadastro.style.display = 'none';
    sectionLista.style.display = 'none';
    sectionDashboard.style.display = 'none';
    sectionImprimir.style.display = 'block';
    btnNovoCadastro.classList.remove('active');
    btnListaCadastros.classList.remove('active');
    btnDashboardNav.classList.remove('active');
    btnImprimirNav.classList.add('active');
});

btnLogout.addEventListener('click', () => {
    loginOverlay.style.display = 'flex';
    dashboard.style.display = 'none';
    loginForm.reset();
    currentUserRole = '';
});

/* --- LÓGICA DE TIPO DE CADASTRO --- */
radiosTipo.forEach(radio => {
    radio.addEventListener('change', (e) => {
        if (e.target.value === 'Colaborador') {
            blocoColaborador.style.display = 'grid';
            respBlocoColaborador.style.display = 'grid';
            blocoAluno.style.display = 'none';
            document.getElementById('profissao').required = true;
            document.getElementById('funcaoInstituto').required = true;
            cursoAluno.required = false;
            cursoOutro.required = false;
        } else {
            blocoColaborador.style.display = 'none';
            respBlocoColaborador.style.display = 'none';
            blocoAluno.style.display = 'grid';
            document.getElementById('profissao').required = false;
            document.getElementById('funcaoInstituto').required = false;
            cursoAluno.required = true;
            if (cursoAluno.value === 'Outra') {
                cursoOutro.required = true;
            }
            // Limpa os campos se mudou para aluno
            document.getElementById('profissao').value = '';
            document.getElementById('funcaoInstituto').value = '';
            document.getElementById('respProfissao').value = '';
            document.getElementById('respFuncaoInstituto').value = '';
        }
    });
});

cursoAluno.addEventListener('change', (e) => {
    if (e.target.value === 'Outra') {
        blocoCursoOutro.style.display = 'block';
        cursoOutro.required = true;
    } else {
        blocoCursoOutro.style.display = 'none';
        cursoOutro.required = false;
        cursoOutro.value = '';
    }
});

/* --- LÓGICA DE IDADE / MENOR DE 18 ANOS --- */
function calcularIdade(dataNasc) {
    const hoje = new Date();
    const nascimento = new Date(dataNasc);
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const m = hoje.getMonth() - nascimento.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < nascimento.getDate())) {
        idade--;
    }
    return idade;
}

dataNascimento.addEventListener('change', (e) => {
    if (!e.target.value) {
        blocoResponsavel.style.display = 'none';
        removerObrigatoriedadeResponsavel();
        return;
    }
    
    const idade = calcularIdade(e.target.value);
    if (idade < 18) {
        blocoResponsavel.style.display = 'block';
        adicionarObrigatoriedadeResponsavel();
    } else {
        blocoResponsavel.style.display = 'none';
        removerObrigatoriedadeResponsavel();
    }
});

function adicionarObrigatoriedadeResponsavel() {
    document.getElementById('respNome').required = true;
    document.getElementById('respCpf').required = true;
    document.getElementById('respRg').required = true;
}

function removerObrigatoriedadeResponsavel() {
    document.getElementById('respNome').required = false;
    document.getElementById('respCpf').required = false;
    document.getElementById('respRg').required = false;
}

/* --- LÓGICA DE BUSCA POR ID PARA AUTOCOMPLETAR --- */
const btnBuscarId = document.getElementById('btnBuscarId');
const buscaIdInput = document.getElementById('buscaId');
const resultadoBusca = document.getElementById('resultadoBusca');

if(btnBuscarId) {
    btnBuscarId.addEventListener('click', () => {
        const query = buscaIdInput.value.trim().toUpperCase();
        if(!query) return;

        const cadEncontrado = cadastros.find(c => c.numeroInscricao === query);

        if(cadEncontrado) {
            // Auto Preencher os Dados Pessoais
            document.getElementById('nome').value = cadEncontrado.nome;
            document.getElementById('cpf').value = cadEncontrado.cpf;
            document.getElementById('rg').value = cadEncontrado.rg;
            document.getElementById('sexo').value = cadEncontrado.sexo;
            document.getElementById('estadoCivil').value = cadEncontrado.estadoCivil;
            document.getElementById('cep').value = cadEncontrado.cep;
            document.getElementById('endereco').value = cadEncontrado.endereco;
            document.getElementById('pontoReferencia').value = cadEncontrado.pontoReferencia || '';
            document.getElementById('bairro').value = cadEncontrado.bairro;
            document.getElementById('municipio').value = cadEncontrado.municipio;
            document.getElementById('contato').value = cadEncontrado.contato || '';
            document.getElementById('tipoSanguineo').value = cadEncontrado.tipoSanguineo || '';
            document.getElementById('cartaoVacina').value = cadEncontrado.cartaoVacina || '';
            document.getElementById('alergia').value = cadEncontrado.alergia || '';
            document.getElementById('declaracaoEscolar').value = cadEncontrado.declaracaoEscolar || '';
            document.getElementById('exameFisico').value = cadEncontrado.exameFisico || '';
            
            // Setar a data e forçar o trigger para mostrar bloco do responsável se precisar
            const dataNascimentoInput = document.getElementById('dataNascimento');
            dataNascimentoInput.value = cadEncontrado.dataNascimento;
            dataNascimentoInput.dispatchEvent(new Event('change'));

            // Preencher blocos específicos baseados no tipo
            if(cadEncontrado.tipo === 'Colaborador') {
                document.querySelector('input[name="tipoCadastro"][value="Colaborador"]').checked = true;
                // Disparar o change no radio pra trocar os blocos visíveis
                radiosTipo.forEach(r => { if(r.value === 'Colaborador') r.dispatchEvent(new Event('change')) });
                
                document.getElementById('profissao').value = cadEncontrado.profissao !== '-' ? cadEncontrado.profissao : '';
                document.getElementById('funcaoInstituto').value = cadEncontrado.funcaoInstituto !== '-' ? cadEncontrado.funcaoInstituto : '';
            } else {
                document.querySelector('input[name="tipoCadastro"][value="Aluno"]').checked = true;
                radiosTipo.forEach(r => { if(r.value === 'Aluno') r.dispatchEvent(new Event('change')) });
                
                // Tratar o select de curso
                const options = Array.from(cursoAluno.options).map(o => o.value);
                if(options.includes(cadEncontrado.curso)) {
                    cursoAluno.value = cadEncontrado.curso;
                    cursoAluno.dispatchEvent(new Event('change'));
                } else if (cadEncontrado.curso && cadEncontrado.curso !== '-') {
                    cursoAluno.value = 'Outra';
                    cursoAluno.dispatchEvent(new Event('change'));
                    cursoOutro.value = cadEncontrado.curso;
                }
            }

            // Preencher Responsável se existir
            if(cadEncontrado.responsavel && blocoResponsavel.style.display === 'block') {
                document.getElementById('respNome').value = cadEncontrado.responsavel.nome;
                document.getElementById('respCpf').value = cadEncontrado.responsavel.cpf;
                document.getElementById('respRg').value = cadEncontrado.responsavel.rg;
                document.getElementById('respDataNasc').value = cadEncontrado.responsavel.dataNascimento;
                document.getElementById('respSexo').value = cadEncontrado.responsavel.sexo;
                document.getElementById('respEstadoCivil').value = cadEncontrado.responsavel.estadoCivil;
                document.getElementById('respProfissao').value = cadEncontrado.responsavel.profissao !== '-' ? cadEncontrado.responsavel.profissao : '';
                document.getElementById('respFuncaoInstituto').value = cadEncontrado.responsavel.funcaoInstituto !== '-' ? cadEncontrado.responsavel.funcaoInstituto : '';
            }

            resultadoBusca.style.display = 'block';
            resultadoBusca.style.color = 'var(--color-success)';
            resultadoBusca.innerText = `✅ Sucesso! Dados do(a) ${cadEncontrado.nome} (ID: ${cadEncontrado.numeroInscricao}) foram carregados.`;
            
            setTimeout(() => { resultadoBusca.style.display = 'none'; }, 4000);
        } else {
            resultadoBusca.style.display = 'block';
            resultadoBusca.style.color = 'var(--color-danger)';
            resultadoBusca.innerText = `❌ Nenhum cadastro encontrado com o código "${query}". Ele pode estar digitado errado.`;
        }
    });
}

/* --- LÓGICA DE CONVERSÃO DE ARQUIVO PARA BASE64 --- */
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve({ name: file.name, data: reader.result });
        reader.onerror = error => reject(error);
    });
}

/* --- LÓGICA DE CADASTRO --- */
registrationForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Mostrar loading ou desabilitar botão (opcional, pois base64 pode demorar)
    const btnSubmit = document.querySelector('#registrationForm button[type="submit"]');
    const textoOriginalBtn = btnSubmit.innerText;
    btnSubmit.innerText = "⏳ Salvando dados...";
        try {
        // Pausa mínima para permitir que o navegador renderize o status "Salvando..." antes de travar
        await new Promise(resolve => setTimeout(resolve, 50));

        let documentosSalvos = [];
        let nomesDocumentos = [];

        try {
            // Tratar documentos anexados salvando em Base64
            if (documentosInput.files && documentosInput.files.length > 0) {
                let totalSize = 0;
                for (let i = 0; i < documentosInput.files.length; i++) {
                    totalSize += documentosInput.files[i].size;
                }
                // Limite coletivo de 3MB para documentos para não estourar o limite de 5MB do LocalStorage
                if (totalSize > 3 * 1024 * 1024) {
                    alert("Os documentos somados excedem 3MB. Por favor, comprima os PDFs ou envie menos arquivos para evitar travamentos no seu navegador.");
                    btnSubmit.innerText = textoOriginalBtn;
                    btnSubmit.disabled = false;
                    return;
                }

                // Converter arquivos em paralelo para ser muito mais rápido
                let docPromises = [];
                for (let i = 0; i < documentosInput.files.length; i++) {
                    docPromises.push(fileToBase64(documentosInput.files[i]));
                }
                const docsBase64 = await Promise.all(docPromises);
                
                docsBase64.forEach(docBase64 => {
                    documentosSalvos.push(docBase64);
                    nomesDocumentos.push(docBase64.name);
                });
            }
        } catch (error) {
            alert("Erro ao processar as imagens ou documentos.");
            btnSubmit.innerText = textoOriginalBtn;
            btnSubmit.disabled = false;
            return;
        }

        const tipoCadastro = document.querySelector('input[name="tipoCadastro"]:checked').value;
        let cursoFinal = '-';
        if (tipoCadastro === 'Aluno') {
            cursoFinal = cursoAluno.value === 'Outra' ? cursoOutro.value : cursoAluno.value;
        }

        // Gerar ID sequencial (R001, R002...)
        const getTotalCadastros = () => cadastros.length + 1;
        const sequencialID = 'R' + String(getTotalCadastros()).padStart(3, '0');

        // Obter data de inscrição selecionada no formulário
        const rawDataInscricao = document.getElementById('dataInscricao').value; // Formato YYYY-MM-DD
        let dataAtual = rawDataInscricao;
        
        // Se quiser formatar para DD/MM/AAAA no sistema/planilha
        if(rawDataInscricao) {
            const partes = rawDataInscricao.split('-');
            if(partes.length === 3) {
                dataAtual = `${partes[2]}/${partes[1]}/${partes[0]}`;
            }
        }

        const novoCadastro = {
            id: Date.now(),
            numeroInscricao: sequencialID,
            dataRegistro: dataAtual,
            tipo: tipoCadastro,
            nome: document.getElementById('nome').value,
            cpf: document.getElementById('cpf').value,
            rg: document.getElementById('rg').value,
            dataNascimento: document.getElementById('dataNascimento').value,
            sexo: document.getElementById('sexo').value,
            estadoCivil: document.getElementById('estadoCivil').value,
            cep: document.getElementById('cep').value,
            endereco: document.getElementById('endereco').value,
            pontoReferencia: document.getElementById('pontoReferencia').value,
            bairro: document.getElementById('bairro').value,
            municipio: document.getElementById('municipio').value,
            contato: document.getElementById('contato').value,
            tipoSanguineo: document.getElementById('tipoSanguineo').value,
            cartaoVacina: document.getElementById('cartaoVacina').value,
            alergia: document.getElementById('alergia').value,
            declaracaoEscolar: document.getElementById('declaracaoEscolar').value,
            exameFisico: document.getElementById('exameFisico').value,
            curso: cursoFinal,
            profissao: document.getElementById('profissao').value || '-',
            funcaoInstituto: document.getElementById('funcaoInstituto').value || '-',
            documentosAnexados: nomesDocumentos.join(', '),
            arquivosDocumentos: documentosSalvos, // Salva os base64 na memória local
            status: 'Ativo', // Status padrão para novos cadastros
            fase: tipoCadastro === 'Aluno' ? 'Aguardando avaliação' : '-',
            presenca: 'Pendente',
            responsavel: null
        };

        // Checa se bloco responsavel está ativo
        if (blocoResponsavel.style.display === 'block') {
            novoCadastro.responsavel = {
                nome: document.getElementById('respNome').value,
                cpf: document.getElementById('respCpf').value,
                rg: document.getElementById('respRg').value,
                dataNascimento: document.getElementById('respDataNasc').value,
                sexo: document.getElementById('respSexo').value,
                estadoCivil: document.getElementById('respEstadoCivil').value,
                profissao: document.getElementById('respProfissao').value || '-',
                funcaoInstituto: document.getElementById('respFuncaoInstituto').value || '-',
            };
        }

        try {
            cadastros.push(novoCadastro);
            // Salva na Memória IndexedDB (permite mais de 50MB) 
            await localforage.setItem('rosaReviver_cadastros', cadastros);
        } catch (err) {
            alert("Erro fatal ao salvar banco de dados do navegador! Certifique-se de que seu HD possui espaço livre.");
            btnSubmit.innerText = textoOriginalBtn;
            btnSubmit.disabled = false;
            return; // Aborta
        }
        
        // Cadastro salvo localmente
        // Substituindo o alert() bloqueante por uma mensagem visual dinâmica e fluída nas ações do formulário
        let successBox = document.getElementById('feedbackSaveMsg');
        if (!successBox) {
            successBox = document.createElement('div');
            successBox.id = 'feedbackSaveMsg';
            successBox.style.padding = '1rem';
            successBox.style.marginTop = '1rem';
            successBox.style.borderRadius = '8px';
            successBox.style.backgroundColor = 'var(--color-success)';
            successBox.style.color = '#fff';
            successBox.style.fontWeight = '600';
            successBox.style.textAlign = 'center';
            registrationForm.appendChild(successBox);
        }
        successBox.innerText = '✅ Cadastro salvo com sucesso!';
        successBox.style.display = 'block';

        setTimeout(() => {
            successBox.style.display = 'none';
        }, 4000);

        registrationForm.reset();
        blocoResponsavel.style.display = 'none';
        btnSubmit.innerText = textoOriginalBtn;
        btnSubmit.disabled = false;
    } catch (globalErr) {
        console.error("Erro inesperado ao salvar:", globalErr);
        alert("Ocorreu um erro inesperado ao salvar o cadastro. Por favor, tente novamente.");
        btnSubmit.innerText = textoOriginalBtn;
        btnSubmit.disabled = false;
    }
});

/* --- LÓGICA DA TABELA --- */
function atualizarTabela() {
    usersTableBody.innerHTML = '';
    
    if (cadastros.length === 0) {
        document.getElementById('usersTable').style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    document.getElementById('usersTable').style.display = 'table';
    emptyState.style.display = 'none';

    const fragment = document.createDocumentFragment();

    cadastros.forEach(cad => {
        const tr = document.createElement('tr');
        
        // Badge
        const badgeClass = cad.tipo === 'Aluno' ? 'badge-aluno' : 'badge-colaborador';
        const idade = cad.dataNascimento ? calcularIdade(cad.dataNascimento) : '-';
        
        // Calcular tempo de inscrição em meses
        let tempoMeses = calcularTempoMeses(cad.dataRegistro);
        
        let respTexto = '-';
        if (cad.responsavel) {
            respTexto = `👤 ${cad.responsavel.nome}`;
        }
        
        // Botões de download
        let btnDownloadFicha = `<button class="btn btn-secondary btn-download" onclick="baixarFicha(${cad.id})" title="Baixar Ficha de Inscrição" style="padding: 0.3rem 0.6rem; font-size: 0.8rem; margin-right: 0.3rem;">📄</button>`;
        let btnDownloadDocs = '';
        if (cad.arquivosDocumentos && cad.arquivosDocumentos.length > 0) {
            btnDownloadDocs = `<button class="btn btn-outline btn-download" onclick="baixarDocumentosZip(${cad.id})" title="Baixar ${cad.arquivosDocumentos.length} Documento(s)" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;">📎 (${cad.arquivosDocumentos.length})</button>`;
        }

        let alertaIcon = '';
        if (cad.fase === 'Em sessão' && tempoMeses >= 5 && cad.status !== 'Inativo' && cad.curso === 'Avaliação psicológica') {
            alertaIcon = `<span title="Atenção: Renovação em alerta (${tempoMeses} meses)" style="color: #dc2626; margin-left: 0.3rem;">⚠️</span>`;
        }

        tr.innerHTML = `
            <td><strong>${cad.numeroInscricao || '-'}</strong></td>
            <td>${cad.dataRegistro || '-'}</td>
            <td><span class="badge ${badgeClass}">${cad.tipo}</span></td>
            <td style="white-space: nowrap; min-width: 250px;"><strong>${cad.nome}</strong>${alertaIcon}</td>
            <td>${cad.cpf}</td>
            <td>${idade} anos</td>
            <td>${tempoMeses} mese(s)</td>
            <td><small>${respTexto}</small></td>
            <td>
                <select class="status-select ${cad.status && cad.status === 'Inativo' ? 'inativo' : 'ativo'}" data-id="${cad.id}" style="margin-bottom: 0.3rem; width: 100%;">
                    <option value="Ativo" ${!cad.status || cad.status === 'Ativo' ? 'selected' : ''}>Ativo</option>
                    <option value="Inativo" ${cad.status === 'Inativo' ? 'selected' : ''}>Inativo</option>
                </select>
            </td>
            <td>
                <select class="fase-select" data-id="${cad.id}" style="padding: 0.3rem; font-size: 0.8rem; border-radius: 4px; border: 1px solid var(--color-border); width: 100%;">
                    <option value="-" ${!cad.fase || cad.fase === '-' ? 'selected' : ''}>-</option>
                    <option value="Aguardando avaliação" ${cad.fase === 'Aguardando avaliação' ? 'selected' : ''}>Aguardando avaliação</option>
                    <option value="Aguardando agendamento" ${cad.fase === 'Aguardando agendamento' ? 'selected' : ''}>Aguardando agendamento</option>
                    <option value="Em sessão" ${cad.fase === 'Em sessão' ? 'selected' : ''}>Em sessão</option>
                    <option value="Encaminhado para externo" ${cad.fase === 'Encaminhado para externo' ? 'selected' : ''}>Encaminhado para externo</option>
                </select>
            </td>
            <td>
                ${btnDownloadFicha}
                ${btnDownloadDocs}
                ${(!cad.arquivosDocumentos || cad.arquivosDocumentos.length === 0) ? '<small class="text-muted">-</small>' : ''}
            </td>
            <td>
                <button class="btn btn-outline" onclick="abrirAbaImpressao('${cad.numeroInscricao}')" title="Consultar/Imprimir" style="padding: 0.3rem 0.6rem; font-size: 0.8rem; border-color: #ec4899; color: #ec4899; margin-right: 0.3rem;">🖨️</button>
                <button class="btn btn-danger" onclick="deletarCadastro(${cad.id})" title="Excluir Cadastro" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;">🗑️</button>
            </td>
        `;
        fragment.appendChild(tr);
    });
    
    usersTableBody.appendChild(fragment);

    // Adiciona listener para todos os selects criados
    const selectsStatus = document.querySelectorAll('.status-select');
    selectsStatus.forEach(select => {
        select.addEventListener('change', (e) => {
            const id = e.target.getAttribute('data-id');
            const novoStatus = e.target.value;
            
            // Atualiza classe de cor
            if (novoStatus === 'Inativo') {
                e.target.classList.remove('ativo');
                e.target.classList.add('inativo');
            } else {
                e.target.classList.remove('inativo');
                e.target.classList.add('ativo');
            }

            // Atualiza no array e no Indexed DB
            const index = cadastros.findIndex(c => c.id.toString() === id.toString());
            if (index !== -1) {
                cadastros[index].status = novoStatus;
                localforage.setItem('rosaReviver_cadastros', cadastros);
            }
        });
    });

    // Listener para o select de Fase/Atendimento
    const selectsFase = document.querySelectorAll('.fase-select');
    selectsFase.forEach(select => {
        select.addEventListener('change', (e) => {
            const id = e.target.getAttribute('data-id');
            const novaFase = e.target.value;
            
            const index = cadastros.findIndex(c => c.id.toString() === id.toString());
            if (index !== -1) {
                cadastros[index].fase = novaFase;
                localforage.setItem('rosaReviver_cadastros', cadastros);
            }
        });
    });

    // Listener para o select de Presença
    const selectsPresenca = document.querySelectorAll('.presenca-select');
    selectsPresenca.forEach(select => {
        select.addEventListener('change', (e) => {
            const id = e.target.getAttribute('data-id');
            const novaPresenca = e.target.value;
            
            // Mudar a cor de fundo dinamicamente
            e.target.style.background = novaPresenca === 'Confirmada' ? '#dcfce7' : novaPresenca === 'Faltou/Cancelou' ? '#fee2e2' : '#fef3c7';
            
            const index = cadastros.findIndex(c => c.id.toString() === id.toString());
            if (index !== -1) {
                cadastros[index].presenca = novaPresenca;
                localforage.setItem('rosaReviver_cadastros', cadastros);
            }
        });
    });
}

/* --- LÓGICA DE IMPRESSÃO DA FICHA E EDIÇÃO --- */

// Converte YYYY-MM-DD para DD/MM/YYYY
const formataData = (dataStr) => {
    if (!dataStr) return '';
    if (dataStr.includes('/')) return dataStr;
    const partes = dataStr.split('-');
    if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
    return dataStr;
};

function carregarDadosImpressaoEditaveis(cad) {
    cadAtualImpressao = cad;

    // Adiciona classe ao body se for Colaborador para alternar layout de impressão
    document.body.classList.toggle('is-colaborador', cad.tipo === 'Colaborador');

    document.getElementById('editPrintDataReg').value = cad.dataRegistro || formataData(cad.dataNascimento) || '';
    document.getElementById('editPrintNome').value = cad.nome || '';
    document.getElementById('editPrintEndereco').value = cad.endereco || '';
    document.getElementById('editPrintPontoReferencia').value = cad.pontoReferencia || '';
    document.getElementById('editPrintCep').value = cad.cep || '';
    document.getElementById('editPrintMunicipio').value = cad.municipio || '';
    document.getElementById('editPrintBairro').value = cad.bairro || '';
    document.getElementById('editPrintDataNasc').value = formataData(cad.dataNascimento) || '';
    document.getElementById('editPrintTipoSanguineo').value = cad.tipoSanguineo || '';
    document.getElementById('editPrintCpf').value = cad.cpf || '';
    document.getElementById('editPrintRg').value = cad.rg || '';
    document.getElementById('editPrintContato').value = cad.contato || '';
    document.getElementById('editPrintSexo').value = cad.sexo || '';
    document.getElementById('editPrintEstadoCivil').value = cad.estadoCivil || '';
    document.getElementById('editPrintCurso').value = cad.curso || (cad.tipo === 'Colaborador' ? cad.funcaoInstituto : '');
    document.getElementById('editPrintCartaoVacina').value = cad.cartaoVacina || '';
    document.getElementById('editPrintAlergia').value = cad.alergia || '';
    document.getElementById('editPrintDeclaracaoEscolar').value = cad.declaracaoEscolar || '';
    document.getElementById('editPrintExameFisico').value = cad.exameFisico || '';

    // Responsavel
    if (cad.responsavel) {
        document.getElementById('editPrintRespNome').value = cad.responsavel.nome || '';
        document.getElementById('editPrintRespDataNasc').value = formataData(cad.responsavel.dataNascimento) || '';
        document.getElementById('editPrintRespCpf').value = cad.responsavel.cpf || '';
        document.getElementById('editPrintRespRg').value = cad.responsavel.rg || '';
        document.getElementById('editPrintRespSexo').value = cad.responsavel.sexo || '';
        document.getElementById('editPrintRespEstadoCivil').value = cad.responsavel.estadoCivil || '';
    } else {
        document.getElementById('editPrintRespNome').value = '';
        document.getElementById('editPrintRespDataNasc').value = '';
        document.getElementById('editPrintRespCpf').value = '';
        document.getElementById('editPrintRespRg').value = '';
        document.getElementById('editPrintRespSexo').value = '';
        document.getElementById('editPrintRespEstadoCivil').value = '';
    }

    formEditPrint.style.display = 'block';
}

function transferirParaImpressao() {
    // Passa dados do form editável para o form invisível de impressão final
    document.getElementById('printDataInscricao').innerText = document.getElementById('editPrintDataReg').value;
    document.getElementById('printNome').innerText = document.getElementById('editPrintNome').value;
    document.getElementById('printEndereco').innerText = document.getElementById('editPrintEndereco').value;
    document.getElementById('printPontoReferencia').innerText = document.getElementById('editPrintPontoReferencia').value;
    document.getElementById('printCep').innerText = document.getElementById('editPrintCep').value;
    document.getElementById('printMunicipio').innerText = document.getElementById('editPrintMunicipio').value;
    document.getElementById('printBairro').innerText = document.getElementById('editPrintBairro').value;
    document.getElementById('printDataNasc').innerText = document.getElementById('editPrintDataNasc').value;
    document.getElementById('printTipoSanguineo').innerText = document.getElementById('editPrintTipoSanguineo').value;
    document.getElementById('printCpf').innerText = document.getElementById('editPrintCpf').value;
    document.getElementById('printRg').innerText = document.getElementById('editPrintRg').value;
    document.getElementById('printContato').innerText = document.getElementById('editPrintContato').value;
    document.getElementById('printSexo').innerText = document.getElementById('editPrintSexo').value;
    document.getElementById('printEstadoCivil').innerText = document.getElementById('editPrintEstadoCivil').value;
    document.getElementById('printCurso').innerText = document.getElementById('editPrintCurso').value;
    document.getElementById('printCartaoVacina').innerText = document.getElementById('editPrintCartaoVacina').value;
    document.getElementById('printAlergia').innerText = document.getElementById('editPrintAlergia').value;
    document.getElementById('printDeclaracaoEscolar').innerText = document.getElementById('editPrintDeclaracaoEscolar').value;
    document.getElementById('printExameFisico').innerText = document.getElementById('editPrintExameFisico').value;

    document.getElementById('printRespNome').innerText = document.getElementById('editPrintRespNome').value;
    document.getElementById('printRespDataNasc').innerText = document.getElementById('editPrintRespDataNasc').value;
    document.getElementById('printRespCpf').innerText = document.getElementById('editPrintRespCpf').value;
    document.getElementById('printRespRg').innerText = document.getElementById('editPrintRespRg').value;
    document.getElementById('printRespSexo').innerText = document.getElementById('editPrintRespSexo').value;
    document.getElementById('printRespEstadoCivil').innerText = document.getElementById('editPrintRespEstadoCivil').value;

    const mesesNomesFull = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    const diasSemana = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
    const hoje = new Date();
    document.getElementById('printDateCurrent').innerText = `Duque de Caxias, ${diasSemana[hoje.getDay()]}, ${hoje.getDate()} de ${mesesNomesFull[hoje.getMonth()]} de ${hoje.getFullYear()}`;

    // Popula template de Colaborador
    if (cadAtualImpressao && cadAtualImpressao.tipo === 'Colaborador') {
        document.getElementById('printColabNome').innerText = document.getElementById('editPrintNome').value;
        document.getElementById('printColabContato').innerText = document.getElementById('editPrintContato').value;
        document.getElementById('printColabEstadoCivil').innerText = document.getElementById('editPrintEstadoCivil').value;
        document.getElementById('printColabProfissao').innerText = cadAtualImpressao.profissao || '';
        document.getElementById('printColabRg').innerText = document.getElementById('editPrintRg').value;
        document.getElementById('printColabCpf').innerText = document.getElementById('editPrintCpf').value;
        
        document.getElementById('printColabEndereco').innerText = document.getElementById('editPrintEndereco').value;
        document.getElementById('printColabBairro').innerText = document.getElementById('editPrintBairro').value;
        document.getElementById('printColabCep').innerText = document.getElementById('editPrintCep').value;
        document.getElementById('printColabMunicipio').innerText = document.getElementById('editPrintMunicipio').value;
        
        document.getElementById('printColabFuncao').innerText = document.getElementById('editPrintCurso').value;
    }

    // Append Images if any from cadAtualImpressao
    const attachmentsContainer = document.getElementById('printAttachments');
    const colabAttachmentsContainer = document.getElementById('printColabAttachments');
    attachmentsContainer.innerHTML = '';
    attachmentsContainer.style.display = 'none';
    if(colabAttachmentsContainer) {
        colabAttachmentsContainer.innerHTML = '';
        colabAttachmentsContainer.style.display = 'none';
    }

    let hasImages = false;

    if (cadAtualImpressao && cadAtualImpressao.fotoPerfil) {
        hasImages = true;
        const img = document.createElement('img');
        img.src = cadAtualImpressao.fotoPerfil.data;
        img.className = 'print-attachment-img';
        
        const wrap = document.createElement('div');
        wrap.className = 'print-attachment-page';
        wrap.innerHTML = '<h3>Foto de Perfil</h3>';
        wrap.appendChild(img);
        
        attachmentsContainer.appendChild(wrap.cloneNode(true));
        if(colabAttachmentsContainer) colabAttachmentsContainer.appendChild(wrap.cloneNode(true));
    }

    if (cadAtualImpressao && cadAtualImpressao.arquivosDocumentos && cadAtualImpressao.arquivosDocumentos.length > 0) {
        cadAtualImpressao.arquivosDocumentos.forEach(doc => {
            if (doc.type && doc.type.startsWith('image/') || doc.data.includes('image/')) {
                hasImages = true;
                const img = document.createElement('img');
                img.src = doc.data;
                img.className = 'print-attachment-img';

                const wrap = document.createElement('div');
                wrap.className = 'print-attachment-page';
                wrap.innerHTML = `<h3>Documento Anexo: ${doc.name}</h3>`;
                wrap.appendChild(img);
                
                attachmentsContainer.appendChild(wrap.cloneNode(true));
                if(colabAttachmentsContainer) colabAttachmentsContainer.appendChild(wrap.cloneNode(true));
            }
        });
    }

    if (hasImages) {
        attachmentsContainer.style.display = 'block';
        if(colabAttachmentsContainer) colabAttachmentsContainer.style.display = 'block';
    }
}

if (btnBuscarImprimir) {
    btnBuscarImprimir.addEventListener('click', () => {
        const queryId = buscaImprimirId.value.trim().toUpperCase();
        if(!queryId) {
            alert('Digite um ID de cadastro (Ex: R001) para carregar os dados.');
            return;
        }

        const cadEncontrado = cadastros.find(c => c.numeroInscricao === queryId);
        if(cadEncontrado) {
            carregarDadosImpressaoEditaveis(cadEncontrado);
            resultadoBuscaImprimir.style.display = 'block';
            resultadoBuscaImprimir.style.color = 'var(--color-success)';
            resultadoBuscaImprimir.innerText = `✅ Dados de ${cadEncontrado.nome} carregados para edição e impressão.`;
            setTimeout(() => { resultadoBuscaImprimir.style.display = 'none'; }, 4000);
        } else {
            resultadoBuscaImprimir.style.display = 'block';
            resultadoBuscaImprimir.style.color = 'var(--color-danger)';
            resultadoBuscaImprimir.innerText = `❌ Nenhum cadastro encontrado com a inscrição "${queryId}".`;
            formEditPrint.style.display = 'none';
        }
    });
}

if (btnConfirmarImpressao) {
    btnConfirmarImpressao.addEventListener('click', () => {
        transferirParaImpressao();
        setTimeout(() => {
            window.print();
        }, 300);
    });
}

window.abrirAbaImpressao = function(numeroInscricao) {
    btnImprimirNav.click(); // Muda pra aba de impressao
    buscaImprimirId.value = numeroInscricao;
    btnBuscarImprimir.click(); // Gatilha a busca e preenchimento
};

/* --- FUNÇÕES AUXILIARES DE DOWNLOAD --- */
window.baixarFicha = function(cadId) {
    const cad = cadastros.find(c => c.id.toString() === cadId.toString());
    if (!cad) return;

    let fichaText = `Ficha de Inscrição - ${cad.numeroInscricao || '-'}\r\n`;
    fichaText += `=========================================\r\n`;
    fichaText += `Tipo: ${cad.tipo}\r\n`;
    fichaText += `Data de Registro: ${cad.dataRegistro || '-'}\r\n`;
    fichaText += `Nome: ${cad.nome}\r\n`;
    fichaText += `CPF: ${cad.cpf}\r\n`;
    fichaText += `RG: ${cad.rg}\r\n`;
    fichaText += `Data Nasc: ${cad.dataNascimento}\r\n`;
    fichaText += `Tipo Sanguíneo: ${cad.tipoSanguineo || '-'}\r\n`;
    fichaText += `Sexo: ${cad.sexo}\r\n`;
    fichaText += `Estado Civil: ${cad.estadoCivil}\r\n`;
    fichaText += `Telefone de Contato: ${cad.contato || '-'}\r\n`;
    fichaText += `CEP: ${cad.cep || '-'}\r\n`;
    fichaText += `Endereço: ${cad.endereco || '-'}\r\n`;
    fichaText += `Ponto de Referência: ${cad.pontoReferencia || '-'}\r\n`;
    fichaText += `Bairro: ${cad.bairro || '-'}\r\n`;
    fichaText += `Município: ${cad.municipio || '-'}\r\n`;
    fichaText += `Curso/Atendimento: ${cad.curso || '-'}\r\n`;
    fichaText += `Profissão: ${cad.profissao || '-'}\r\n`;
    fichaText += `Função no Instituto: ${cad.funcaoInstituto || '-'}\r\n`;
    fichaText += `Cartão de Vacina: ${cad.cartaoVacina || '-'}\r\n`;
    fichaText += `Alergia: ${cad.alergia || '-'}\r\n`;
    fichaText += `Declaração Escolar: ${cad.declaracaoEscolar || '-'}\r\n`;
    fichaText += `Exame Físico: ${cad.exameFisico || '-'}\r\n`;
    fichaText += `Status de Presença Atual: ${cad.presenca || 'Pendente'}\r\n\r\n`;
    
    if (cad.responsavel) {
        fichaText += `-----------------------------------------\r\n`;
        fichaText += `Responsável:\r\n`;
        fichaText += `Nome: ${cad.responsavel.nome}\r\n`;
        fichaText += `CPF: ${cad.responsavel.cpf}\r\n`;
        fichaText += `RG: ${cad.responsavel.rg}\r\n`;
    }

    const blob = new Blob([fichaText], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Ficha_${cad.nome.replace(/\s+/g, '_')}.txt`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
};

window.baixarBase64 = function(base64Data, filename) {
    const a = document.createElement('a');
    a.href = base64Data;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
};

window.baixarDocumentosZip = function(cadId) {
    const cadEncontrado = cadastros.find(c => c.id.toString() === cadId.toString());
    if (!cadEncontrado || !cadEncontrado.arquivosDocumentos || cadEncontrado.arquivosDocumentos.length === 0) return;

    const zip = new JSZip();
    const safeName = cadEncontrado.nome.trim().replace(/[^a-zA-Z0-9 ]/g, "_");
    const folder = zip.folder(safeName + "_Documentos");

    // Converte base64 de volta pra blob e adiciona no zip
    cadEncontrado.arquivosDocumentos.forEach(doc => {
        // Separa o metadata "data:application/pdf;base64," do conteúdo real
        const base64Content = doc.data.split(',')[1];
        folder.file(doc.name, base64Content, {base64: true});
    });

    zip.generateAsync({type:"blob"}).then(function(content) {
        const url = URL.createObjectURL(content);
        const a = document.createElement("a");
        a.style.display = 'none';
        a.href = url;
        a.download = safeName + "_Documentos.zip";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });
};

/* --- LÓGICA DE EXCEL (IMPORTAÇÃO E EXPORTAÇÃO) --- */
const btnImportExcel = document.getElementById('btnImportExcel');
if (btnImportExcel) {
    btnImportExcel.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const data = new Uint8Array(event.target.result);
                const workbook = XLSX.read(data, {type: 'array'});
                const firstSheet = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheet];
                const importedData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

                if (importedData.length === 0) {
                    alert('Nenhum dado encontrado na planilha.');
                    e.target.value = '';
                    return;
                }

                // Mostrar loading ou usar block UI seria ideal, mas cursor resolve inicialmente
                document.body.style.cursor = 'wait';

                importedData.forEach(row => {
                    const numInscricao = row['Nº Inscrição'];
                    if (!numInscricao || numInscricao === '-') return;

                    let existingIndex = cadastros.findIndex(c => c.numeroInscricao === numInscricao);
                    
                    let cad = existingIndex !== -1 ? cadastros[existingIndex] : {
                        id: Date.now() + Math.random(), // Unique ID
                        arquivosDocumentos: [],
                        fotoPerfil: null
                    };

                    cad.numeroInscricao = numInscricao;
                    cad.status = row['Status'] || 'Ativo';
                    cad.fase = row['Fase/Atendimento'] || '-';
                    cad.presenca = row['Presença'] || 'Pendente';
                    cad.dataRegistro = row['Data Registro'] || '';
                    cad.tipo = row['Tipo'] || 'Aluno';
                    cad.nome = row['Nome'] || '';
                    cad.cpf = row['CPF'] || '';
                    cad.rg = row['RG'] || '';
                    cad.dataNascimento = row['Data Nascimento'] || '';
                    cad.tipoSanguineo = row['Tipo Sanguíneo'] || '';
                    cad.contato = row['Telefone Contato'] || '';
                    cad.sexo = row['Sexo'] || '';
                    cad.estadoCivil = row['Estado Civil'] || '';
                    cad.cep = row['CEP'] || '';
                    cad.endereco = row['Endereço'] || '';
                    cad.pontoReferencia = row['Ponto de Referência'] || '';
                    cad.bairro = row['Bairro'] || '';
                    cad.municipio = row['Município'] || '';
                    cad.cartaoVacina = row['Cartão Vacina'] || '';
                    cad.alergia = row['Tem Alergia'] || '';
                    cad.declaracaoEscolar = row['Declaração Escolar'] || '';
                    cad.exameFisico = row['Exame Físico'] || '';
                    cad.curso = row['Curso/Atendimento'] || '';
                    cad.profissao = row['Profissão'] || '';
                    cad.funcaoInstituto = row['Função Instituto'] || '';

                    if (row['Resp - Nome']) {
                        cad.responsavel = {
                            nome: row['Resp - Nome'],
                            cpf: row['Resp - CPF'] || '',
                            rg: row['Resp - RG'] || '',
                            dataNascimento: row['Resp - Nasc'] || '',
                            sexo: row['Resp - Sexo'] || '',
                            estadoCivil: row['Resp - EstCivil'] || '',
                            profissao: row['Resp - Profissao'] || '',
                            funcaoInstituto: row['Resp - Função'] || ''
                        };
                    } else if (existingIndex === -1 || (!row['Resp - Nome'] && !cad.responsavel)) {
                        cad.responsavel = null;
                    }

                    if (existingIndex === -1) {
                        cadastros.push(cad);
                    } else {
                        cadastros[existingIndex] = cad;
                    }
                });

                // Ordenar por número de inscrição crescente (removendo 'R' e convertendo pra int)
                cadastros.sort((a, b) => {
                    const numA = parseInt((a.numeroInscricao || '0').replace(/\\D/g, ''), 10) || 0;
                    const numB = parseInt((b.numeroInscricao || '0').replace(/\\D/g, ''), 10) || 0;
                    return numA - numB;
                });

                await localforage.setItem('rosaReviver_cadastros', cadastros);
                atualizarTabela();
                
                // Atualizar dashboard se estiver vizível
                const sectionDashboard = document.getElementById('sectionDashboard');
                if (sectionDashboard && sectionDashboard.style.display === 'block' && typeof renderizarGraficos === 'function') {
                    renderizarGraficos();
                }

                alert('Base importada e unificada com sucesso! Os cadastros foram ordenados.');
                document.body.style.cursor = 'default';
                e.target.value = ''; // Reset file input
            } catch (err) {
                console.error(err);
                alert('Erro ao importar planilha. Verifique se o formato é exatamente o exportado pelo sistema (Excel .xlsx).');
                document.body.style.cursor = 'default';
                e.target.value = '';
            }
        };
        reader.readAsArrayBuffer(file);
    });
}

btnExportExcel.addEventListener('click', () => {
    if (cadastros.length === 0) {
        alert('Não há dados para exportar.');
        return;
    }

    // Achatando o objeto para o Excel
    const dadosExcel = cadastros.map(cad => {
        // Calcular tempo de inscrição em meses para Excel
        let tempoMeses = calcularTempoMeses(cad.dataRegistro);

            const linha = {
            'Nº Inscrição': cad.numeroInscricao || '-',
            'Status': cad.status || 'Ativo',
            'Fase/Atendimento': cad.fase || '-',
            'Presença': cad.presenca || 'Pendente',
            'Data Registro': cad.dataRegistro,
            'Tempo Inscrição (Meses)': tempoMeses,
            'Tipo': cad.tipo,
            'Nome': cad.nome,
            'CPF': cad.cpf,
            'RG': cad.rg,
            'Data Nascimento': cad.dataNascimento,
            'Tipo Sanguíneo': cad.tipoSanguineo || '-',
            'Telefone Contato': cad.contato || '-',
            'Sexo': cad.sexo,
            'Estado Civil': cad.estadoCivil,
            'CEP': cad.cep || '-',
            'Endereço': cad.endereco || '-',
            'Ponto de Referência': cad.pontoReferencia || '-',
            'Bairro': cad.bairro || '-',
            'Município': cad.municipio || '-',
            'Cartão Vacina': cad.cartaoVacina || '-',
            'Tem Alergia': cad.alergia || '-',
            'Declaração Escolar': cad.declaracaoEscolar || '-',
            'Exame Físico': cad.exameFisico || '-',
            'Curso/Atendimento': cad.curso || '-',
            'Profissão': cad.profissao,
            'Função Instituto': cad.funcaoInstituto,
            'Documentos Anexados': cad.arquivosDocumentos && cad.arquivosDocumentos.length > 0 ? cad.arquivosDocumentos.length + ' doc(s)' : '-',
        };

        if (cad.responsavel) {
            linha['Resp - Nome'] = cad.responsavel.nome;
            linha['Resp - CPF'] = cad.responsavel.cpf;
            linha['Resp - RG'] = cad.responsavel.rg;
            linha['Resp - Nasc'] = cad.responsavel.dataNascimento;
            linha['Resp - Sexo'] = cad.responsavel.sexo;
            linha['Resp - EstCivil'] = cad.responsavel.estadoCivil;
            linha['Resp - Profissao'] = cad.responsavel.profissao;
            linha['Resp - Função'] = cad.responsavel.funcaoInstituto;
        } else {
            linha['Resp - Nome'] = '';
            linha['Resp - CPF'] = '';
            linha['Resp - RG'] = '';
            linha['Resp - Nasc'] = '';
            linha['Resp - Sexo'] = '';
            linha['Resp - EstCivil'] = '';
            linha['Resp - Profissao'] = '';
            linha['Resp - Função'] = '';
        }

        return linha;
    });

    const worksheet = XLSX.utils.json_to_sheet(dadosExcel);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Cadastros");
    
    // Download
    XLSX.writeFile(workbook, "Relatorio_Instituto_Rosa_Reviver.xlsx");
});

/* --- LÓGICA DE DASHBOARD (GRÁFICOS) --- */
let charts = {}; // Armazena instâncias do Chart.js para evitar sobreposição

function renderizarGraficos() {
    // Destruir gráficos anteriores
    Object.keys(charts).forEach(key => {
        if (charts[key]) charts[key].destroy();
    });

    if (cadastros.length === 0) return;

    // Tempo de Casa dos Colaboradores
    const colaboradoresCasa = cadastros.filter(c => c.tipo === 'Colaborador' && c.status !== 'Inativo');
    if (colaboradoresCasa.length > 0) {
        // Ordenar por tempo
        colaboradoresCasa.sort((a,b) => calcularTempoMeses(b.dataRegistro) - calcularTempoMeses(a.dataRegistro));
        const nomesCasa = colaboradoresCasa.map(c => {
            const partes = c.nome.split(' ');
            return partes.length > 1 ? `${partes[0]} ${partes[partes.length-1]}` : c.nome;
        });
        const mesesCasa = colaboradoresCasa.map(c => calcularTempoMeses(c.dataRegistro));

        let elChartTempoCasa = document.getElementById('chartTempoCasa');
        if (elChartTempoCasa) {
            charts.tempoCasa = new Chart(elChartTempoCasa, {
                type: 'bar',
                data: {
                    labels: nomesCasa,
                    datasets: [{ 
                        label: 'Tempo de Serviço (Meses)', 
                        data: mesesCasa, 
                        backgroundColor: '#3b82f6',
                        borderRadius: 4
                    }]
                },
                options: {
                    indexAxis: 'x', 
                    scales: { y: { beginAtZero: true } },
                    plugins: {
                        legend: { display: false }
                    }
                }
            });
        }
    }

    // 0. Status de Cadastro (Ativos / Inativos)
    const ativos = cadastros.filter(c => !c.status || c.status === 'Ativo').length;
    const inativos = cadastros.filter(c => c.status === 'Inativo').length;
    charts.status = new Chart(document.getElementById('chartStatus'), {
        type: 'pie',
        data: {
            labels: ['Ativos', 'Inativos'],
            datasets: [{ data: [ativos, inativos], backgroundColor: ['#10B981', '#EF4444'] }]
        }
    });

    // 1. Tipo de Cadastro (Colaborador x Aluno)
    const countAlunos = cadastros.filter(c => c.tipo === 'Aluno').length;
    const countColaboradores = cadastros.filter(c => c.tipo === 'Colaborador').length;
    charts.tipo = new Chart(document.getElementById('chartTipo'), {
        type: 'pie',
        data: {
            labels: ['Alunos', 'Colaboradores'],
            datasets: [{ data: [countAlunos, countColaboradores], backgroundColor: ['#FF1493', '#FF69B4'] }]
        }
    });

    // 1.5 Fase de Atendimento
    const fases = cadastros.reduce((acc, c) => {
        const fase = c.fase && c.fase !== '-' ? c.fase : 'Não classificado';
        acc[fase] = (acc[fase] || 0) + 1;
        return acc;
    }, {});
    
    // Sort logic to make "Não classificado" last if possible, or just standard sort
    const fasesLabels = Object.keys(fases);
    const fasesData = Object.values(fases);
    
    charts.fase = new Chart(document.getElementById('chartFase'), {
        type: 'doughnut',
        data: {
            labels: fasesLabels,
            datasets: [{ data: fasesData, backgroundColor: ['#3B82F6', '#F59E0B', '#10B981', '#6366F1', '#9CA3AF'] }]
        }
    });

    // 2. Distribuição por Sexo
    const sexos = cadastros.reduce((acc, c) => { acc[c.sexo] = (acc[c.sexo] || 0) + 1; return acc; }, {});
    charts.sexo = new Chart(document.getElementById('chartSexo'), {
        type: 'doughnut',
        data: {
            labels: Object.keys(sexos).filter(k=>k),
            datasets: [{ data: Object.values(sexos), backgroundColor: ['#FFC0CB', '#DB7093', '#C71585'] }]
        }
    });

    // 3. Faixa Etária
    let faixas = { 'Crianças (0-12)': 0, 'Adolescentes (13-17)': 0, 'Adultos (18-59)': 0, 'Idosos (60+)': 0 };
    cadastros.forEach(c => {
        if (!c.dataNascimento) return;
        const idade = calcularIdade(c.dataNascimento);
        if (idade <= 12) faixas['Crianças (0-12)']++;
        else if (idade <= 17) faixas['Adolescentes (13-17)']++;
        else if (idade <= 59) faixas['Adultos (18-59)']++;
        else faixas['Idosos (60+)']++;
    });
    charts.idade = new Chart(document.getElementById('chartIdade'), {
        type: 'bar',
        data: {
            labels: Object.keys(faixas),
            datasets: [{ label: 'Quantidade', data: Object.values(faixas), backgroundColor: '#FF1493' }]
        }
    });

    // 4. Cursos (apenas Alunos)
    const cursos = cadastros.filter(c => c.tipo === 'Aluno' && c.curso && c.curso !== '-').reduce((acc, c) => {
        acc[c.curso] = (acc[c.curso] || 0) + 1; return acc;
    }, {});
    charts.curso = new Chart(document.getElementById('chartCurso'), {
        type: 'bar',
        data: {
            labels: Object.keys(cursos),
            datasets: [{ label: 'Alunos Inscritos', data: Object.values(cursos), backgroundColor: '#FF69B4' }]
        }
    });

    // 5. Estado Civil
    const civis = cadastros.reduce((acc, c) => { acc[c.estadoCivil] = (acc[c.estadoCivil] || 0) + 1; return acc; }, {});
    charts.civil = new Chart(document.getElementById('chartEstadoCivil'), {
        type: 'pie',
        data: {
            labels: Object.keys(civis).filter(k=>k),
            datasets: [{ data: Object.values(civis), backgroundColor: ['#FFB6C1', '#FF69B4', '#FF1493', '#C71585', '#db7093'] }]
        }
    });

    // 6. Evolução por Data
    const datas = cadastros.reduce((acc, c) => {
        acc[c.dataRegistro] = (acc[c.dataRegistro] || 0) + 1; return acc;
    }, {});
    
    // Ordenar datas corretamente para exibir (formato pt-BR)
    const sortedDatas = Object.keys(datas).sort((a,b) => {
        const [diaA, mesA, anoA] = a.split('/');
        const [diaB, mesB, anoB] = b.split('/');
        return new Date(anoA, mesA-1, diaA) - new Date(anoB, mesB-1, diaB);
    });
    
    const valuesSorted = sortedDatas.map(data => datas[data]);
    
    charts.evolucao = new Chart(document.getElementById('chartEvolucao'), {
        type: 'line',
        data: {
            labels: sortedDatas,
            datasets: [{ label: 'Qtd. de Cadastros por Dia', data: valuesSorted, borderColor: '#FF1493', fill: false }]
        }
    });
}

window.deletarCadastro = async function(cadId) {
    if (confirm("Tem certeza que deseja excluir permanentemente este cadastro? Esta ação não pode ser desfeita.")) {
        const index = cadastros.findIndex(c => c.id.toString() === cadId.toString());
        if (index !== -1) {
            cadastros.splice(index, 1);
            await localforage.setItem('rosaReviver_cadastros', cadastros);
            atualizarTabela();
            // Atualizar gráficos se o dashboard estiver ativo
            const sectionDashboard = document.getElementById('sectionDashboard');
            if (sectionDashboard && sectionDashboard.style.display === 'block' && typeof renderizarGraficos === 'function') {
                renderizarGraficos();
            }
        }
    }
};
