import { challengeSummary } from "../catalog.js";

// Metadados para o registro pelo integrador da segunda onda. O módulo também roda isolado.
export const storageChoiceSummary = {
  id: "clf-armazenamento-objetos-blocos-arquivos",
  version: 1,
  title: "Onde guardar os dados da loja?",
  task: "3.6",
  secondaryTasks: [],
  domainId: "tecnologia-servicos",
  domain: "Tecnologia e serviços da nuvem",
  description: "Monte a loja virtual, do envio das fotos ao backup. Decida quais dados podem ser refeitos e quais precisam durar.",
  icon: ["categories", "storage"],
  related: ["f:tipos-de-armazenamento", "c:armazenamento-aws", "s:s3", "s:ebs", "s:ec2", "s:efs", "s:fsx", "s:backup", "s:storage-gateway"],
};

// A interface e o modo de uso fazem parte da premissa. SMB, por exemplo,
// está disponível tanto no gateway quanto no servidor Windows.
function option(id, name, icon, facts) {
  return { id, name, icon, facts: { id, ...facts } };
}

const options = [
  option("s3", "S3", ["services", "s3"], { bucket: true }),
  option("ebs", "EBS", ["services", "ebs"], { block: true, reattach: true }),
  option("instance-store", "EC2 Instance Store", ["resources", "instance-store"], { block: true, hostDisk: true }),
  option("efs", "EFS", ["services", "efs"], { nfs41: true, directFileSystem: true }),
  option("fsx-openzfs", "FSx OpenZFS", ["services", "fsx"], { nfs41: true, directFileSystem: true }),
  option("fsx-windows", "FSx Windows", ["services", "fsx"], { smb: true, windowsServer: true }),
  option("backup", "AWS Backup", ["services", "backup"], { backupPlan: true }),
  option("file-gateway", "S3 File Gateway", ["services", "storage-gateway"], { nfs41: true, smb: true, nfs3: true, localCacheToS3: true }),
];

function requirement(label, text, features, reasons) {
  return {
    label, text,
    checks: features.map((feature) => [feature, "eq", true]),
    explain: ({ id }) => reasons[id],
  };
}

const requirements = {
  R1: requirement("R1", "O site usa a API de objetos diretamente. Grava os originais em um bucket e lê cada foto pela chave.", ["bucket"], {
    s3: "No Amazon S3, o site grava a foto com uma chave como produtos/42.jpg. Com o nome do bucket e a chave, lê o mesmo objeto pela API do S3.",
    ebs: "O volume fornece blocos para uma instância. A loja precisa gravar um objeto pela API do bucket.",
    "instance-store": "O disco local serve para cópias de trabalho. Ao parar a instância, a loja perderia o original.",
    efs: "O EFS armazena a foto como arquivo em uma pasta NFS. O site exige um objeto no bucket.",
    "fsx-openzfs": "Mesmo com um ponto de acesso S3, o arquivo fica no volume OpenZFS. A loja exige o original como objeto no bucket.",
    "fsx-windows": "O cliente abriria um arquivo via SMB. O site grava direto pela API de objetos.",
    backup: "Um plano protege dados que já existem. O site ainda precisa de um destino para o envio de cada foto.",
    "file-gateway": "A ponte recebe arquivos via NFS ou SMB. O site precisa usar a API do bucket diretamente.",
  }),
  R2: requirement("R2", "Após encerrar a instância, a loja deve anexar o mesmo volume de blocos à nova EC2 na mesma zona (AZ).", ["block", "reattach"], {
    s3: "O bucket mantém objetos, mas o banco de pedidos precisa de um disco de blocos que possa anexar à EC2.",
    ebs: "Com a exclusão ao encerrar desativada, o Amazon EBS mantém o volume. A equipe pode anexá-lo à nova instância na mesma zona.",
    "instance-store": "O disco pertence ao host. Encerrar a instância apaga os dados e impede que a nova EC2 use o mesmo disco.",
    efs: "O EFS mantém a pasta acessível por NFS. O banco precisa de um disco que possa anexar à nova EC2.",
    "fsx-openzfs": "A nova EC2 poderia montar os arquivos por NFS. O banco exige o mesmo dispositivo de blocos.",
    "fsx-windows": "A nova EC2 acessaria uma pasta por SMB. O banco espera um volume de blocos anexado à instância.",
    backup: "Restaurar um backup gera outro volume. A equipe precisa anexar o volume original.",
    "file-gateway": "O gateway expõe arquivos. O banco de pedidos precisa de um disco que possa anexar à EC2.",
  }),
  R3: requirement("R3", "A EC2 que gera as miniaturas já tem um disco local no host e deve usá-lo. Os dados podem ser refeitos.", ["block", "hostDisk"], {
    s3: "Baixar um objeto exige acesso ao bucket. A tarefa pede escrita no disco do próprio host.",
    ebs: "O EBS fornece blocos por rede. A instância já dispõe de um disco local para este trabalho.",
    "instance-store": "O EC2 Instance Store usa o disco do host para os dados de trabalho. Ao parar ou encerrar a EC2, a loja pode gerar as miniaturas de novo.",
    efs: "O acesso ao EFS passa pela rede. Os dados de trabalho devem ficar no host da EC2.",
    "fsx-openzfs": "Uma montagem NFS usa a rede. O gerador deve aproveitar o disco físico do host.",
    "fsx-windows": "Uma pasta SMB fica na rede. O gerador deve usar o disco do host EC2.",
    backup: "O plano cria pontos de recuperação. O gerador precisa de espaço de trabalho onde possa escrever.",
    "file-gateway": "O cache fica no gateway. O gerador precisa do disco no host da instância que processa as fotos.",
  }),
  R4: requirement("R4", "Duas EC2 Linux montam o mesmo sistema de arquivos gerenciado via NFSv4.1, sem bucket ou gateway.", ["nfs41", "directFileSystem"], {
    s3: "A equipe quer montar um sistema de arquivos por NFS sem depender de um bucket de objetos.",
    ebs: "Mesmo quando um volume aceita vários anexos, os clientes recebem blocos. Aqui ambos precisam montar arquivos por NFS.",
    "instance-store": "O disco está ligado a um host. As duas instâncias precisam dos mesmos arquivos mesmo após trocar de host.",
    efs: "No Amazon EFS, as duas EC2 podem montar o mesmo sistema de arquivos via NFSv4.1 e ver a mesma pasta.",
    "fsx-openzfs": "O Amazon FSx for OpenZFS oferece volumes via NFSv4.1. A equipe pode montar o mesmo volume nas duas EC2.",
    "fsx-windows": "Esta edição do FSx atende clientes SMB. As duas máquinas Linux precisam de NFSv4.1.",
    backup: "Pontos de recuperação protegem arquivos. Os servidores precisam editar a pasta em uso.",
    "file-gateway": "O gateway oferece NFS, mas depende do equipamento de ponte e de um bucket. A equipe quer a montagem direta.",
  }),
  R5: requirement("R5", "O setor de vendas exige um servidor de arquivos Windows nativo gerenciado, com SMB e Microsoft Active Directory (AD).", ["smb", "windowsServer"], {
    s3: "Um bucket de objetos não é um servidor Windows ao qual a equipe se conecta por SMB.",
    ebs: "Daria para instalar e cuidar de um servidor Windows com esse disco. A loja quer o servidor já gerenciado.",
    "instance-store": "Um disco local não fornece uma pasta SMB gerenciada e os arquivos seriam perdidos ao parar a EC2.",
    efs: "Os clientes montam o EFS por NFS. A equipe de vendas precisa abrir a pasta por SMB em um servidor Windows.",
    "fsx-openzfs": "A montagem aqui usa NFS. Vendas precisa de um servidor Windows nativo e permissões do domínio via SMB.",
    "fsx-windows": "O Amazon FSx for Windows File Server usa Windows Server. Vendas acessa a pasta por SMB com as contas do Active Directory.",
    backup: "O plano protege dados. Vendas precisa abrir e editar os arquivos na pasta do domínio.",
    "file-gateway": "A ponte pode usar SMB e Active Directory, mas os arquivos viram objetos no S3. A loja exige Windows Server nativo.",
  }),
  R6: requirement("R6", "Um plano central deve agendar cópias e definir por quanto tempo guardar pontos de recuperação de EBS e EFS.", ["backupPlan"], {
    s3: "Guardar objetos em um bucket não cria um plano de cópias dos volumes EBS e dos arquivos EFS.",
    ebs: "Uma cópia do volume cobre dados do EBS. Falta uma política comum que também proteja o EFS.",
    "instance-store": "Perder o host também pode eliminar a cópia local. É preciso manter pontos de recuperação fora da instância.",
    efs: "O EFS mantém os arquivos em uso. A equipe ainda precisa agendar cópias de EFS e EBS em um só plano.",
    "fsx-openzfs": "As cópias do volume OpenZFS protegem esse volume. A loja precisa de um plano para EBS e EFS.",
    "fsx-windows": "Uma pasta SMB permite acesso aos arquivos atuais. Falta o plano de proteção para EBS e EFS.",
    backup: "No AWS Backup, a equipe atribui os recursos ao plano e define a frequência e a retenção dos pontos de recuperação.",
    "file-gateway": "Enviar arquivos ao S3 atende à filial. Isso não agenda nem retém cópias dos recursos EBS e EFS.",
  }),
  R7: requirement("R7", "Na filial, um aplicativo usa NFSv3 e cache local. Cada arquivo deve ir para o bucket S3 já em uso como objeto.", ["nfs3", "localCacheToS3"], {
    s3: "O bucket é o destino. Falta a ponte local que aceita a escrita por NFSv3 e guarda os dados em cache.",
    ebs: "Um volume anexo na AWS não traduz a escrita NFSv3 da filial em objetos no bucket.",
    "instance-store": "O disco de uma EC2 fica no host da AWS. O cache precisa ficar na filial e enviar arquivos ao bucket.",
    efs: "O EFS aceita NFSv4, mas a filial usa NFSv3 e precisa de cache local com envio ao bucket.",
    "fsx-openzfs": "Mesmo com acesso por NFS, ainda falta um cache na filial que transforme os arquivos em objetos no bucket.",
    "fsx-windows": "O servidor Windows expõe SMB. A aplicação da filial mantém NFSv3 e precisa enviar objetos ao S3.",
    backup: "A filial escreve arquivos no dia a dia. Uma rotina de backup não fornece o ponto de montagem NFSv3.",
    "file-gateway": "O S3 File Gateway faz parte do AWS Storage Gateway. Aceita NFSv3, usa cache local e envia os dados ao S3 em segundo plano.",
  }),
};

const slots = [
  { id: "fotos", title: "Fotos", description: "R1 · Usar a API com bucket e chave.", requirements: ["R1"] },
  { id: "pedidos", title: "Disco EC2", description: "R2 · Mover o disco de blocos para a nova EC2.", requirements: ["R2"] },
  { id: "temporarios", title: "Uso local", description: "R3 · Usar o disco do host para gerar fotos para a web.", requirements: ["R3"] },
  { id: "linux", title: "Pasta Linux", description: "R4 · Duas EC2 via NFS 4.1, sem ponte.", requirements: ["R4"] },
  { id: "windows", title: "Pasta SMB", description: "R5 · Servir a pasta via SMB com o AD da loja.", requirements: ["R5"] },
  { id: "protecao", title: "Plano", description: "R6 · Definir ciclo e prazo das cópias de EBS e EFS.", requirements: ["R6"] },
  { id: "filial", title: "Ponte da filial", description: "R7 · Ligar NFSv3 ao S3 com cache local.", requirements: ["R7"] },
];

export const storageChoice = {
  ...(challengeSummary(storageChoiceSummary.id) ?? storageChoiceSummary),
  factsCheckedAt: "2026-12-13",
  taskDescription: "Escolher onde guardar os dados na AWS.",
  scenario: "Uma loja vende pela web e mantém uma filial. Escolha onde cada sistema lê e grava dados e como a equipe protege o que já existe.",
  assumptions: [
    ["Na loja", "A troca da EC2 de pedidos ocorre na mesma zona de disponibilidade (AZ). A equipe desativou a exclusão do disco ao encerrar a instância."],
    ["Na equipe", "NFS e SMB são formas de acessar pastas pela rede. O plano de backup cobre recursos já em uso, seja qual for a sua escolha para a nova pasta Linux."],
    ["Na filial", "O aplicativo antigo precisa continuar a usar NFSv3. A equipe pode instalar uma ponte local."],
  ],
  scenarioRequirements: Object.keys(requirements),
  layout: {
    kind: "diagram", pieceUse: "single",
    title: "Monte a loja",
    diagramLabel: "Áreas da loja e suas necessidades de dados",
    paletteTitle: "Serviços e recursos",
    paletteOrder: ["efs", "ebs", "backup", "fsx-windows", "s3", "file-gateway", "instance-store", "fsx-openzfs"],
    steps: [
      { title: "Loja virtual", description: "Do envio das fotos à compra.", branches: [{ slot: "fotos" }, { slot: "pedidos" }, { slot: "temporarios" }] },
      { title: "Equipe e filial", description: "Acesso em rede e proteção dos dados.", branches: [{ slot: "linux" }, { slot: "windows" }, { slot: "protecao" }, { slot: "filial" }] },
    ],
  },
  options,
  slots,
  requirements,
  hints: [
    "Veja como o programa pede os dados. Ele usa uma chave, espera um disco ou abre um arquivo em uma pasta?",
    "Se a loja trocar de instância, o que precisa voltar intacto? O que ela pode gerar de novo?",
    "Na filial, procure uma ponte entre o protocolo do aplicativo e o destino dos arquivos.",
  ],
  explanations: [
    ["Objeto, bloco ou arquivo?", "O site busca a foto por uma chave. O banco de pedidos usa um disco de blocos. Na pasta em rede, duas máquinas abrem o mesmo arquivo pelo caminho."],
    ["Pasta em rede e backup", "Se uma pessoa apagar um arquivo da pasta, a outra também deixa de vê-lo. Um ponto de recuperação anterior pode ajudar a restaurá-lo."],
  ],
  advanced: {
    title: "O que muda se a loja trocar de servidor?",
    items: [
      ["Pedidos", "A equipe desativa a exclusão do volume ao encerrar a EC2. Depois anexa o EBS à nova instância na mesma zona e monta os dados."],
      ["Miniaturas", "Reiniciar a EC2 mantém os dados do Instance Store. Parar, hibernar ou encerrar a instância apaga esses dados. A loja gera as miniaturas de novo a partir das fotos originais."],
      ["Pasta Linux", "A nova EC2 monta a pasta pela rede. Tanto o EFS quanto o FSx for OpenZFS aceitam NFSv4.1."],
    ],
  },
  references: [
    ["Objetos, buckets e chaves no S3", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html"],
    ["Como manter o volume EBS ao encerrar uma instância", "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/preserving-volumes-on-termination.html"],
    ["Como anexar um volume EBS na mesma zona", "https://docs.aws.amazon.com/ebs/latest/userguide/ebs-attaching-volume.html"],
    ["Vida útil dos dados no EC2 Instance Store", "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-store-lifetime.html"],
    ["Montagem de um sistema de arquivos EFS", "https://docs.aws.amazon.com/efs/latest/ug/mounting-fs.html"],
    ["Protocolos do FSx for OpenZFS", "https://docs.aws.amazon.com/fsx/latest/OpenZFSGuide/what-is-fsx.html"],
    ["FSx for Windows File Server", "https://docs.aws.amazon.com/fsx/latest/WindowsGuide/what-is.html"],
    ["Pontos de acesso S3 para o FSx for OpenZFS", "https://docs.aws.amazon.com/fsx/latest/OpenZFSGuide/s3accesspoints-for-FSx.html"],
    ["Planos do AWS Backup", "https://docs.aws.amazon.com/aws-backup/latest/devguide/about-backup-plans.html"],
    ["Recursos aceitos pelo AWS Backup", "https://docs.aws.amazon.com/aws-backup/latest/devguide/backup-feature-availability.html"],
    ["Como funciona o S3 File Gateway", "https://docs.aws.amazon.com/filegateway/latest/files3/what-is-file-s3.html"],
    ["Protocolos e requisitos do gateway", "https://docs.aws.amazon.com/filegateway/latest/files3/Requirements.html"],
  ],
};
