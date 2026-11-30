import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 A iniciar seed do Memorial Operacional...");

  // Limpar dados existentes (cuidado em produção)
  await prisma.procedureRecord.deleteMany();
  await prisma.inspection.deleteMany();
  await prisma.occurrence.deleteMany();
  await prisma.checklistExecution.deleteMany();
  await prisma.procedure.deleteMany();
  await prisma.area.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.user.deleteMany();

  // === UTILIZADORES INICIAIS ===
  const adminPassword = await bcrypt.hash("Admin@Memorial2026", 12);
  const operatorPassword = await bcrypt.hash("Operador@2026", 12);

  const admin = await prisma.user.create({
    data: {
      name: "Administrador do Sistema",
      username: "admin",
      passwordHash: adminPassword,
      role: Role.ADMIN,
      active: true,
    },
  });

  const operator1 = await prisma.user.create({
    data: {
      name: "Técnico Operacional 1",
      username: "operador1",
      passwordHash: operatorPassword,
      role: Role.OPERATOR,
      active: true,
    },
  });

  console.log("✅ Utilizadores criados (admin / operador1)");

  // === ÁREAS E PROCEDIMENTOS (exactos do PDF) ===

  // 1. ABERTURA DAS TORRES
  const area1 = await prisma.area.create({
    data: {
      code: "1",
      name: "Abertura das Torres",
      location: null,
      order: 1,
      notes: null,
    },
  });

  await prisma.procedure.createMany({
    data: [
      {
        areaId: area1.id,
        section: "1",
        title: null,
        description: "Abrir a Torre A e B",
        order: 1,
        isRequired: true,
      },
    ],
  });

  // 2. SALA ELÉTRICA – TORRE B
  const area2 = await prisma.area.create({
    data: {
      code: "2",
      name: "Sala Elétrica – Torre B",
      location: "2.º Andar",
      order: 2,
      notes:
        "Estes interruptores também são responsáveis pela alimentação das telas da Sala de Exposição 6 – Voo do Futuro.",
    },
  });

  await prisma.procedure.createMany({
    data: [
      {
        areaId: area2.id,
        section: "2.1",
        title: "Preparação dos equipamentos",
        description: "Dirigir-se à sala elétrica da Torre B.",
        order: 1,
      },
      {
        areaId: area2.id,
        section: "2.1",
        title: "Preparação dos equipamentos",
        description: "Fazer a contagem dos prismas (total de 5).",
        order: 2,
      },
      {
        areaId: area2.id,
        section: "2.1",
        title: "Preparação dos equipamentos",
        description: "Abrir o Prisma 4.",
        order: 3,
      },
      {
        areaId: area2.id,
        section: "2.2",
        title: "Ligação dos interruptores",
        description: "Levantar o interruptor 18QF – LCD de 55 polegadas.",
        order: 4,
      },
      {
        areaId: area2.id,
        section: "2.2",
        title: "Ligação dos interruptores",
        description: "Levantar o interruptor 15QF – Display.",
        order: 5,
      },
      {
        areaId: area2.id,
        section: "2.2",
        title: "Ligação dos interruptores",
        description:
          "Levantar os interruptores 12QF e 13QF – Displays de 32 polegadas.",
        order: 6,
      },
    ],
  });

  // 3. SALA DE EXPOSIÇÃO 1 – O NASCIMENTO DE UMA NAÇÃO
  const area3 = await prisma.area.create({
    data: {
      code: "3",
      name: "Sala de Exposição 1 – O Nascimento de uma Nação",
      location: "Torre A – 2.º Andar",
      order: 3,
      notes: "Exposição: O Nascimento de uma Nação – Luto e Dor",
    },
  });

  await prisma.procedure.createMany({
    data: [
      // 3.1 Verificação dos auscultadores
      {
        areaId: area3.id,
        section: "3.1",
        title: "Verificação dos auscultadores",
        description: "Dirigir-se à Sala de Exposição 1.",
        order: 1,
      },
      {
        areaId: area3.id,
        section: "3.1",
        title: "Verificação dos auscultadores",
        description: "Verificar a carga dos auscultadores.",
        order: 2,
      },
      {
        areaId: area3.id,
        section: "3.1",
        title: "Verificação dos auscultadores",
        description: "Colocar a carregar os auscultadores se estiverem sem carga.",
        order: 3,
      },
      {
        areaId: area3.id,
        section: "3.1",
        title: "Verificação dos auscultadores",
        description:
          "Após o carregamento, recolocar os auscultadores nos respetivos lugares.",
        order: 4,
      },
      {
        areaId: area3.id,
        section: "3.1",
        title: "Verificação dos auscultadores",
        description: "Confirmar se o som está a ser reproduzido corretamente.",
        order: 5,
      },
      // 3.2 Ligação dos computadores
      {
        areaId: area3.id,
        section: "3.2",
        title: "Ligação dos computadores",
        description:
          "Ligar os dois computadores através do botão cinzento localizado na parte traseira, junto à parede.",
        order: 6,
      },
      {
        areaId: area3.id,
        section: "3.2",
        title: "Ligação dos computadores",
        description: "Aguardar que os computadores iniciem.",
        order: 7,
      },
      // 3.3 Reprodução dos vídeos
      {
        areaId: area3.id,
        section: "3.3",
        title: "Reprodução dos vídeos",
        description: "Abrir a aplicação Explorer.",
        order: 8,
      },
      {
        areaId: area3.id,
        section: "3.3",
        title: "Reprodução dos vídeos",
        description: "Aceder à categoria Vídeos.",
        order: 9,
      },
      {
        areaId: area3.id,
        section: "3.3",
        title: "Reprodução dos vídeos",
        description: "Na primeira tela, reproduzir o vídeo Independência Discurso.",
        order: 10,
      },
      {
        areaId: area3.id,
        section: "3.3",
        title: "Reprodução dos vídeos",
        description: "Na segunda tela, reproduzir o vídeo PR Neto.",
        order: 11,
      },
      // 3.4 Verificação das colunas
      {
        areaId: area3.id,
        section: "3.4",
        title: "Verificação das colunas – Primeira coluna",
        description:
          "Localizar a primeira coluna por cima da mesa de costura, próxima da segunda tela.",
        order: 12,
      },
      {
        areaId: area3.id,
        section: "3.4",
        title: "Verificação das colunas – Primeira coluna",
        description: "Confirmar que se encontra a carregar.",
        order: 13,
      },
      {
        areaId: area3.id,
        section: "3.4",
        title: "Verificação das colunas – Segunda coluna",
        description: "Dirigir-se ao beco da Sala da Jamba.",
        order: 14,
      },
      {
        areaId: area3.id,
        section: "3.4",
        title: "Verificação das colunas – Segunda coluna",
        description: "Localizar os dois sacos de cimento empilhados.",
        order: 15,
      },
      {
        areaId: area3.id,
        section: "3.4",
        title: "Verificação das colunas – Segunda coluna",
        description: "Retirar o saco de cimento que está por cima.",
        order: 16,
      },
      {
        areaId: area3.id,
        section: "3.4",
        title: "Verificação das colunas – Segunda coluna",
        description:
          "Localizar e retirar a segunda coluna que se encontra atrás dos sacos.",
        order: 17,
      },
      // 3.5 Troca dos cartões de memória
      {
        areaId: area3.id,
        section: "3.5",
        title: "Troca dos cartões de memória",
        description: "Verificar o funcionamento das duas colunas.",
        order: 18,
      },
      {
        areaId: area3.id,
        section: "3.5",
        title: "Troca dos cartões de memória",
        description:
          "Retirar o cartão de memória da coluna localizada atrás dos sacos.",
        order: 19,
      },
      {
        areaId: area3.id,
        section: "3.5",
        title: "Troca dos cartões de memória",
        description: "Colocar esse cartão na coluna que estava a carregar.",
        order: 20,
      },
      {
        areaId: area3.id,
        section: "3.5",
        title: "Troca dos cartões de memória",
        description:
          "Retirar o cartão de memória da coluna que estava a carregar.",
        order: 21,
      },
      {
        areaId: area3.id,
        section: "3.5",
        title: "Troca dos cartões de memória",
        description: "Colocá-lo na coluna localizada atrás dos sacos.",
        order: 22,
      },
      {
        areaId: area3.id,
        section: "3.5",
        title: "Troca dos cartões de memória",
        description: "Confirmar que as duas colunas reproduzem som certos.",
        order: 23,
      },
      {
        areaId: area3.id,
        section: "3.5",
        title: "Troca dos cartões de memória",
        description:
          "Deixar uma coluna em funcionamento enquanto a outra permanece a carregar.",
        order: 24,
      },
    ],
  });

  // 4. SALA DA JAMBA – TABLETS E COMPUTADOR
  const area4 = await prisma.area.create({
    data: {
      code: "4",
      name: "Sala da Jamba – Tablets e Computador",
      location: null,
      order: 4,
    },
  });

  await prisma.procedure.createMany({
    data: [
      // 4.1 Ligação dos seis tablets
      {
        areaId: area4.id,
        section: "4.1",
        title: "Ligação dos seis tablets",
        description: "Dirigir-se à Sala da Jamba.",
        order: 1,
      },
      {
        areaId: area4.id,
        section: "4.1",
        title: "Ligação dos seis tablets",
        description: "Confirmar a existência dos seis tablets.",
        order: 2,
      },
      {
        areaId: area4.id,
        section: "4.1",
        title: "Ligação dos seis tablets",
        description: "Localizar a caixa de madeira no canto direito da sala.",
        order: 3,
      },
      {
        areaId: area4.id,
        section: "4.1",
        title: "Ligação dos seis tablets",
        description:
          "Abrir a lateral direita da caixa, puxando a abertura para a frente.",
        order: 4,
      },
      {
        areaId: area4.id,
        section: "4.1",
        title: "Ligação dos seis tablets",
        description: "Aceder à parte traseira dos tablets.",
        order: 5,
      },
      {
        areaId: area4.id,
        section: "4.1",
        title: "Ligação dos seis tablets",
        description: "Localizar o botão cinzento na parte superior.",
        order: 6,
      },
      {
        areaId: area4.id,
        section: "4.1",
        title: "Ligação dos seis tablets",
        description:
          "Pressionar o botão de ligação e confirmar que o indicador acende a azul.",
        order: 7,
      },
      {
        areaId: area4.id,
        section: "4.1",
        title: "Ligação dos seis tablets",
        description: "Repetir o procedimento nos seis tablets.",
        order: 8,
      },
      // 4.2 Reprodução dos vídeos nos tablets
      {
        areaId: area4.id,
        section: "4.2",
        title: "Reprodução dos vídeos nos tablets",
        description: "Abrir a aplicação Explorer em cada tablet.",
        order: 9,
      },
      {
        areaId: area4.id,
        section: "4.2",
        title: "Reprodução dos vídeos nos tablets",
        description: "Aceder à categoria Vídeos.",
        order: 10,
      },
      {
        areaId: area4.id,
        section: "4.2",
        title: "Reprodução dos vídeos nos tablets",
        description: "Selecionar o primeiro vídeo disponível.",
        order: 11,
      },
      {
        areaId: area4.id,
        section: "4.2",
        title: "Reprodução dos vídeos nos tablets",
        description: "Ativar a reprodução contínua (repetição).",
        order: 12,
      },
      {
        areaId: area4.id,
        section: "4.2",
        title: "Reprodução dos vídeos nos tablets",
        description: "Colocar o vídeo em ecrã inteiro.",
        order: 13,
      },
      {
        areaId: area4.id,
        section: "4.2",
        title: "Reprodução dos vídeos nos tablets",
        description: "Repetir o procedimento nos seis tablets.",
        order: 14,
      },
      {
        areaId: area4.id,
        section: "4.2",
        title: "Reprodução dos vídeos nos tablets",
        description:
          "Confirmar que todos os tablets estão a reproduzir os vídeos corretamente.",
        order: 15,
      },
      // 4.3 Ligação do computador
      {
        areaId: area4.id,
        section: "4.3",
        title: "Ligação do computador",
        description: "Localizar o computador na parte traseira da Sala da Jamba.",
        order: 16,
      },
      {
        areaId: area4.id,
        section: "4.3",
        title: "Ligação do computador",
        description: "Identificar o botão cinzento fixado atrás da parede.",
        order: 17,
      },
      {
        areaId: area4.id,
        section: "4.3",
        title: "Ligação do computador",
        description: "Pressionar o botão para ligar o computador.",
        order: 18,
      },
      {
        areaId: area4.id,
        section: "4.3",
        title: "Ligação do computador",
        description: "Aguardar até aparecer o menu inicial.",
        order: 19,
      },
      // 4.4 Reprodução do vídeo
      {
        areaId: area4.id,
        section: "4.4",
        title: "Reprodução do vídeo",
        description: "Abrir a aplicação Explorer.",
        order: 20,
      },
      {
        areaId: area4.id,
        section: "4.4",
        title: "Reprodução do vídeo",
        description: "Aceder à categoria Vídeos.",
        order: 21,
      },
      {
        areaId: area4.id,
        section: "4.4",
        title: "Reprodução do vídeo",
        description: "Selecionar e reproduzir o primeiro vídeo disponível.",
        order: 22,
      },
      {
        areaId: area4.id,
        section: "4.4",
        title: "Reprodução do vídeo",
        description: "Confirmar o funcionamento correto.",
        order: 23,
      },
    ],
  });

  // 5. SALA DE EXPOSIÇÃO 2 – A MARCHA INTERROMPIDA
  const area5 = await prisma.area.create({
    data: {
      code: "5",
      name: "Sala de Exposição 2 – A Marcha Interrompida",
      location: "Torre A – 3.º Andar",
      order: 5,
      notes: "Os ecrãs gigantes da sala possuem reprodução automática dos vídeos.",
    },
  });

  await prisma.procedure.createMany({
    data: [
      {
        areaId: area5.id,
        section: "5.1",
        title: "Ligação do projetor",
        description: "Dirigir-se à Sala de Exposição 2.",
        order: 1,
      },
      {
        areaId: area5.id,
        section: "5.1",
        title: "Ligação do projetor",
        description: "Localizar o projetor situado por baixo do computador.",
        order: 2,
      },
      {
        areaId: area5.id,
        section: "5.1",
        title: "Ligação do projetor",
        description: "Ligar o projetor.",
        order: 3,
      },
      {
        areaId: area5.id,
        section: "5.1",
        title: "Ligação do projetor",
        description: "Reproduzir o único vídeo disponível para a exposição.",
        order: 4,
      },
      {
        areaId: area5.id,
        section: "5.1",
        title: "Ligação do projetor",
        description: "Confirmar a projeção correta do vídeo.",
        order: 5,
      },
      {
        areaId: area5.id,
        section: "5.2",
        title: "Ligação do computador",
        description: "Localizar o botão de ligação na parte inferior do computador.",
        order: 6,
      },
      {
        areaId: area5.id,
        section: "5.2",
        title: "Ligação do computador",
        description: "Pressionar o botão preto de grandes dimensões.",
        order: 7,
      },
      {
        areaId: area5.id,
        section: "5.2",
        title: "Ligação do computador",
        description: "Aguardar até o computador iniciar.",
        order: 8,
      },
      {
        areaId: area5.id,
        section: "5.3",
        title: "Reprodução do vídeo",
        description: "Abrir a aplicação Explorer.",
        order: 9,
      },
      {
        areaId: area5.id,
        section: "5.3",
        title: "Reprodução do vídeo",
        description: "Aceder à categoria Vídeos.",
        order: 10,
      },
      {
        areaId: area5.id,
        section: "5.3",
        title: "Reprodução do vídeo",
        description: "Selecionar o primeiro vídeo disponível.",
        order: 11,
      },
      {
        areaId: area5.id,
        section: "5.3",
        title: "Reprodução do vídeo",
        description: "Ativar a reprodução contínua (repetição).",
        order: 12,
      },
      {
        areaId: area5.id,
        section: "5.3",
        title: "Reprodução do vídeo",
        description: "Confirmar se o vídeo está a funcionar corretamente.",
        order: 13,
      },
    ],
  });

  // 6. LIGAÇÃO DOS TELEVISORES – QUARTO ANDAR
  const area6 = await prisma.area.create({
    data: {
      code: "6",
      name: "Ligação dos Televisores – Quarto Andar",
      location: "4.º Andar",
      order: 6,
      notes: "Os três televisores possuem sistema de reprodução automática de vídeos.",
    },
  });

  await prisma.procedure.createMany({
    data: [
      {
        areaId: area6.id,
        section: "6.1",
        title: "Ligação dos três Plasmas",
        description: "Subir ao quarto andar.",
        order: 1,
      },
      {
        areaId: area6.id,
        section: "6.1",
        title: "Ligação dos três Plasmas",
        description: "Localizar os três televisores (Plasmas).",
        order: 2,
      },
      {
        areaId: area6.id,
        section: "6.1",
        title: "Ligação dos três Plasmas",
        description:
          "Identificar os respetivos botões de ligação na parte inferior de cada televisor.",
        order: 3,
      },
      {
        areaId: area6.id,
        section: "6.1",
        title: "Ligação dos três Plasmas",
        description: "Pressionar o botão de ligação de cada televisor.",
        order: 4,
      },
      {
        areaId: area6.id,
        section: "6.1",
        title: "Ligação dos três Plasmas",
        description: "Aguardar o arranque dos equipamentos.",
        order: 5,
      },
      {
        areaId: area6.id,
        section: "6.1",
        title: "Ligação dos três Plasmas",
        description:
          "Confirmar que os vídeos começam a ser reproduzidos automaticamente nos três televisores.",
        order: 6,
      },
      {
        areaId: area6.id,
        section: "6.1",
        title: "Ligação dos três Plasmas",
        description: "Verificar se os três televisores estão a funcionar corretamente.",
        order: 7,
      },
    ],
  });

  // 7. VERIFICAÇÃO DAS TELAS – OITAVO ANDAR
  const area7 = await prisma.area.create({
    data: {
      code: "7",
      name: "Verificação das Telas – Oitavo Andar",
      location: "8.º Andar",
      order: 7,
      notes:
        "Exposição: Anel da Aliança – Representação da Riqueza de Angola",
    },
  });

  await prisma.procedure.createMany({
    data: [
      {
        areaId: area7.id,
        section: "7.1",
        title: "Verificação das oito telas",
        description: "Subir até ao oitavo andar através do elevador.",
        order: 1,
      },
      {
        areaId: area7.id,
        section: "7.1",
        title: "Verificação das oito telas",
        description:
          "Dirigir-se à exposição do Anel da Aliança, que representa a riqueza de Angola.",
        order: 2,
      },
      {
        areaId: area7.id,
        section: "7.1",
        title: "Verificação das oito telas",
        description:
          "Localizar as oito telas instaladas na parte superior do anel.",
        order: 3,
      },
      {
        areaId: area7.id,
        section: "7.1",
        title: "Verificação das oito telas",
        description:
          "Verificar se os vídeos estão a ser reproduzidos automaticamente nas oito telas.",
        order: 4,
      },
      {
        areaId: area7.id,
        section: "7.1",
        title: "Verificação das oito telas",
        description: "Confirmar o funcionamento correto de todas as telas.",
        order: 5,
      },
    ],
  });

  // 8. SALA DE EXPOSIÇÃO 5 – BIBLIOTECA DE MEMÓRIA
  const area8 = await prisma.area.create({
    data: {
      code: "8",
      name: "Sala de Exposição 5 – Biblioteca de Memória",
      location: "Torre B – 4.º Andar",
      order: 8,
      notes:
        "Os quatro Plasmas possuem ligação e reprodução automática, seguindo o mesmo procedimento dos televisores do quarto andar.",
    },
  });

  await prisma.procedure.createMany({
    data: [
      {
        areaId: area8.id,
        section: "8.1",
        title: "Identificação dos equipamentos",
        description: "Dirigir-se à Sala de Exposição 5 – Biblioteca de Memória.",
        order: 1,
      },
      {
        areaId: area8.id,
        section: "8.1",
        title: "Identificação dos equipamentos",
        description: "Confirmar a existência dos quatro Plasmas fixados na parede.",
        order: 2,
      },
      {
        areaId: area8.id,
        section: "8.1",
        title: "Identificação dos equipamentos",
        description:
          "Localizar os dois computadores instalados na parte inferior da sala.",
        order: 3,
      },
      // 8.2 Ligação dos computadores
      {
        areaId: area8.id,
        section: "8.2",
        title: "Ligação dos computadores",
        description:
          "Localizar o botão preto de grandes dimensões na parte inferior do primeiro computador.",
        order: 4,
      },
      {
        areaId: area8.id,
        section: "8.2",
        title: "Ligação dos computadores",
        description: "Pressionar o botão para ligar o computador.",
        order: 5,
      },
      {
        areaId: area8.id,
        section: "8.2",
        title: "Ligação dos computadores",
        description: "Confirmar que o indicador acende a azul.",
        order: 6,
      },
      {
        areaId: area8.id,
        section: "8.2",
        title: "Ligação dos computadores",
        description: "Repetir o mesmo procedimento no segundo computador.",
        order: 7,
      },
      {
        areaId: area8.id,
        section: "8.2",
        title: "Ligação dos computadores",
        description: "Aguardar que os dois computadores iniciem.",
        order: 8,
      },
      // 8.3 Primeiro computador – Lado direito (Esqueleto 3D)
      {
        areaId: area8.id,
        section: "8.3",
        title: "Primeiro computador – Lado direito (Esqueleto 3D)",
        description: "Dirigir-se ao primeiro computador, localizado à direita.",
        order: 9,
      },
      {
        areaId: area8.id,
        section: "8.3",
        title: "Primeiro computador – Lado direito (Esqueleto 3D)",
        description: "Abrir o navegador.",
        order: 10,
      },
      {
        areaId: area8.id,
        section: "8.3",
        title: "Primeiro computador – Lado direito (Esqueleto 3D)",
        description: "Aceder à categoria Favoritos.",
        order: 11,
      },
      {
        areaId: area8.id,
        section: "8.3",
        title: "Primeiro computador – Lado direito (Esqueleto 3D)",
        description: "Localizar a página com o título Esqueleto 3D.",
        order: 12,
      },
      {
        areaId: area8.id,
        section: "8.3",
        title: "Primeiro computador – Lado direito (Esqueleto 3D)",
        description: "Clicar na página para abrir o conteúdo.",
        order: 13,
      },
      {
        areaId: area8.id,
        section: "8.3",
        title: "Primeiro computador – Lado direito (Esqueleto 3D)",
        description: "Colocar o Esqueleto 3D em ecrã inteiro.",
        order: 14,
      },
      {
        areaId: area8.id,
        section: "8.3",
        title: "Primeiro computador – Lado direito (Esqueleto 3D)",
        description: "Deixar o conteúdo em funcionamento.",
        order: 15,
      },
      // 8.4 Segundo computador – Lado esquerdo
      {
        areaId: area8.id,
        section: "8.4",
        title: "Segundo computador – Lado esquerdo",
        description: "Dirigir-se ao segundo computador, localizado à esquerda.",
        order: 16,
      },
      {
        areaId: area8.id,
        section: "8.4",
        title: "Segundo computador – Lado esquerdo",
        description: "Abrir a aplicação Explorer.",
        order: 17,
      },
      {
        areaId: area8.id,
        section: "8.4",
        title: "Segundo computador – Lado esquerdo",
        description: "Aceder à categoria Vídeos.",
        order: 18,
      },
      {
        areaId: area8.id,
        section: "8.4",
        title: "Segundo computador – Lado esquerdo",
        description: "Selecionar o vídeo disponível.",
        order: 19,
      },
      {
        areaId: area8.id,
        section: "8.4",
        title: "Segundo computador – Lado esquerdo",
        description: "Ativar a reprodução contínua (repetição).",
        order: 20,
      },
      {
        areaId: area8.id,
        section: "8.4",
        title: "Segundo computador – Lado esquerdo",
        description: "Colocar o vídeo em ecrã inteiro.",
        order: 21,
      },
      {
        areaId: area8.id,
        section: "8.4",
        title: "Segundo computador – Lado esquerdo",
        description: "Confirmar se o vídeo está a ser reproduzido corretamente.",
        order: 22,
      },
      // 8.5 Verificação dos quatro Plasmas
      {
        areaId: area8.id,
        section: "8.5",
        title: "Verificação dos quatro Plasmas",
        description: "Confirmar se os quatro Plasmas estão ligados.",
        order: 23,
      },
      {
        areaId: area8.id,
        section: "8.5",
        title: "Verificação dos quatro Plasmas",
        description:
          "Verificar se os conteúdos estão a ser reproduzidos automaticamente.",
        order: 24,
      },
    ],
  });

  // 9. SALA DE EXPOSIÇÃO 6 – VOO DO FUTURO
  const area9 = await prisma.area.create({
    data: {
      code: "9",
      name: "Sala de Exposição 6 – Voo do Futuro",
      location: "Torre A – 3.º Andar",
      order: 9,
      notes:
        "As telas são alimentadas pelos interruptores da sala elétrica da Torre B, no segundo andar. Após a ligação dos interruptores, as telas são ligadas automaticamente. (Confirmar localização exacta com a administração antes da publicação definitiva.)",
    },
  });

  await prisma.procedure.createMany({
    data: [
      {
        areaId: area9.id,
        section: "9.1",
        title: "Verificação e ligação das telas",
        description: "Dirigir-se à Sala de Exposição 6 – Voo do Futuro.",
        order: 1,
      },
      {
        areaId: area9.id,
        section: "9.1",
        title: "Verificação e ligação das telas",
        description: "Verificar se todas as telas estão ligadas.",
        order: 2,
      },
      {
        areaId: area9.id,
        section: "9.1",
        title: "Verificação e ligação das telas",
        description: "Confirmar o funcionamento correto das telas.",
        order: 3,
      },
      {
        areaId: area9.id,
        section: "9.2",
        title: "Ligação das cadeiras de movimentação",
        description:
          "Localizar a alavanca situada na parte direita e esquerda, da paredes da sala",
        order: 4,
      },
      {
        areaId: area9.id,
        section: "9.2",
        title: "Ligação das cadeiras de movimentação",
        description: "Levantar a alavanca para ligar o equipamento.",
        order: 5,
      },
      {
        areaId: area9.id,
        section: "9.2",
        title: "Ligação das cadeiras de movimentação",
        description: "Dirigir-se à parte esquerda e repetir o mesmo procedimento.",
        order: 6,
      },
      {
        areaId: area9.id,
        section: "9.2",
        title: "Ligação das cadeiras de movimentação",
        description: "Confirmar se os dois lados estão ligados.",
        order: 7,
      },
      {
        areaId: area9.id,
        section: "9.3",
        title: "Ligação do acumulador de carga",
        description:
          "Localizar o acumulador de carga e o CPU, guardados dentro de uma caixa.",
        order: 8,
      },
      {
        areaId: area9.id,
        section: "9.3",
        title: "Ligação do acumulador de carga",
        description: "Aceder ao acumulador.",
        order: 9,
      },
      {
        areaId: area9.id,
        section: "9.3",
        title: "Ligação do acumulador de carga",
        description: "Pressionar o botão de ligação do acumulador.",
        order: 10,
      },
      {
        areaId: area9.id,
        section: "9.3",
        title: "Ligação do acumulador de carga",
        description: "Confirmar se o acumulador está ligado.",
        order: 11,
      },
      {
        areaId: area9.id,
        section: "9.4",
        title: "Ligação do computador (CPU)",
        description: "Localizar o botão de ligação na parte superior do computador.",
        order: 12,
      },
      {
        areaId: area9.id,
        section: "9.4",
        title: "Ligação do computador (CPU)",
        description: "Pressionar o botão para ligar o computador.",
        order: 13,
      },
      {
        areaId: area9.id,
        section: "9.4",
        title: "Ligação do computador (CPU)",
        description: "Aguardar alguns segundos até o sistema iniciar.",
        order: 14,
      },
      {
        areaId: area9.id,
        section: "9.4",
        title: "Ligação do computador (CPU)",
        description:
          "Confirmar se o computador abre automaticamente a aplicação de projeção VR.",
        order: 15,
      },
      {
        areaId: area9.id,
        section: "9.4",
        title: "Ligação do computador (CPU)",
        description: "Verificar se a aplicação de projeção VR está em funcionamento.",
        order: 16,
      },
    ],
  });

  console.log("✅ 9 áreas e todos os procedimentos do PDF foram inseridos.");
  console.log("🎉 Seed concluído com sucesso!");
  console.log("");
  console.log("Credenciais iniciais:");
  console.log("  Admin     → username: admin     | password: Admin@Memorial2026");
  console.log("  Operador  → username: operador1 | password: Operador@2026");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
