# BlackRock Live

Extraia o ZIP, abra a pasta backstage e use Node.js 22 LTS.

    npm install
    npm run dev

Abra a URL indicada pelo Vite. No PowerShell com scripts bloqueados use npm.cmd. Execute npm run build para publicar a pasta dist.

## Conteúdo e operação

config.ts contém a seleção ilustrativa, os destaques e links. Os horários e as regras dos formulários ficam em main.tsx. As fotos da galeria e seleção são do site da casa. Os três banners e as imagens em camadas são ilustrações fotográficas geradas. Substitua os arquivos WebP em public para trocar as imagens.

A agenda é consultada no Instagram. O menu completo, reservas e delivery abrem respectivamente LiveMenu, Tagme e iFood, pelos endereços divulgados em https://dass.website/black-rock-burger-beer/. O acesso depende desses serviços. Durante os testes a consulta de disponibilidade da Tagme retornou erro e o menu externo não pôde ser validado por completo. Confira as páginas externas antes do lançamento.

Os formulários abrem mensagens para o visitante revisar e enviar por WhatsApp. A casa confirma as reservas. O site não armazena contatos nem processa pagamentos. Favoritos duram durante a visita. Sound.tsx gera áudio localmente após ativação.
