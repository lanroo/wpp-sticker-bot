# 🤖 Bot de Figurinhas com IA para WhatsApp

Um bot inteligente do WhatsApp que busca e envia figurinhas automaticamente usando IA para processar linguagem natural em português.

## ✨ Funcionalidades

- **Busca Inteligente**: Entende pedidos em português natural
- **IA Integrada**: Processa mensagens como "quero figurinhas do stitch"
- **Conversão Automática**: Converte GIFs em stickers WebP
- **Sistema de Limites**: Controle de uso gratuito e premium
- **Interface Amigável**: Comandos simples e intuitivos

## 🚀 Como Funciona

O usuário pode fazer pedidos naturais como:
- "Quero figurinhas do Stitch"
- "Figurinhas de gato fofo"
- "Manda adesivos do Naruto"
- "Preciso stickers de amor"

O bot processa a mensagem, identifica o que está sendo pedido e busca figurinhas relevantes!

## 📋 Pré-requisitos

- Node.js 16+ instalado
- Conta no Giphy (para API gratuita)
- WhatsApp no celular

## 🔧 Instalação

1. **Clone o projeto**:
```bash
git clone <seu-repositorio>
cd whatsapp-sticker-bot
```

2. **Instale as dependências**:
```bash
npm install
```

3. **Configure a API do Giphy**:
   - Acesse [developers.giphy.com](https://developers.giphy.com)
   - Crie uma conta gratuita
   - Crie um novo app e copie a API Key
   - Edite o arquivo `config.js` e cole sua chave:
   
```javascript
module.exports = {
  GIPHY_API_KEY: 'SUA_CHAVE_AQUI', // Cole sua chave do Giphy
  MAX_STICKERS_PER_REQUEST: 3,
  STICKER_SIZE: 512
};
```

4. **Inicie o bot**:
```bash
node index.js
```

5. **Conecte ao WhatsApp**:
   - Escaneie o QR Code que aparece no terminal
   - Aguarde a mensagem "Bot iniciado!"

## 📱 Como Usar

### Comandos de Figurinhas:
- `"Quero figurinhas do Pokemon"`
- `"Figurinhas de cachorro"`
- `"Manda stickers de amor"`
- `"Preciso adesivos engraçados"`

### Comandos do Sistema:
- `/help` ou `/ajuda` - Mostra o menu de ajuda
- `/premium` - Informações sobre o plano premium

## ⚙️ Configurações

### Arquivo `config.js`:
```javascript
module.exports = {
  GIPHY_API_KEY: 'sua-chave-aqui',
  MAX_STICKERS_PER_REQUEST: 3,    // Máximo de figurinhas por pedido
  STICKER_SIZE: 512               // Tamanho das figurinhas em pixels
};
```

### Personalizar Limites:
Edite `utils.js` para ajustar:
- Limite de pedidos gratuitos
- Preços do plano premium
- Tempo de validade

## 🤖 Como a IA Funciona

O bot usa processamento de linguagem natural simples mas eficaz:

1. **Detecção de Padrões**: Regex patterns para identificar pedidos
2. **Extração de Termos**: Isola o que o usuário realmente quer
3. **Busca Inteligente**: Consulta APIs de conteúdo relevante
4. **Processamento**: Converte para formato de sticker

### Padrões Reconhecidos:
- "quero/preciso figurinhas de X"
- "figurinhas do/da X"
- "manda/envia stickers de X"
- "X figurinhas"

## 🛠️ Estrutura do Projeto

```
whatsapp-sticker-bot/
├── index.js           # Bot principal
├── stickerService.js  # Serviço de IA para figurinhas
├── utils.js          # Utilitários (limites, usuários)
├── config.js         # Configurações
├── package.json      # Dependências
├── usuarios.json     # Banco de dados simples
└── temp/            # Arquivos temporários (criado automaticamente)
```

## 💎 Sistema Premium

- **Gratuito**: 2 pedidos por dia
- **Premium**: Uso ilimitado por R$12/mês
- **Pagamento**: Via Pix (configure sua chave)

## 🐛 Resolução de Problemas

### Bot não conecta:
- Verifique se o WhatsApp Web não está aberto
- Delete `auth_info.json` e reconecte

### Não encontra figurinhas:
- Verifique sua chave do Giphy
- Teste com termos em inglês
- Verifique sua conexão com internet

### Erros de conversão:
- Instale as dependências Sharp/Jimp corretamente
- Verifique espaço em disco

## 📈 Melhorias Futuras

- [ ] Integração com mais APIs (Tenor, etc)
- [ ] IA mais avançada (OpenAI, etc)
- [ ] Interface web para administração
- [ ] Suporte a vídeos
- [ ] Banco de dados real

## 🤝 Contribuição

Contribuições são bem-vindas! Abra uma issue ou envie um PR.

## 📄 Licença

MIT License - veja `LICENSE` para detalhes.

## 🎯 Suporte

Para dúvidas ou suporte:
- Abra uma issue no GitHub
- Entre em contato via WhatsApp (se tiver o bot rodando!)

---

**⚡ Dica**: Para melhores resultados, use termos específicos como "gato fofo" ao invés de apenas "gato"! 