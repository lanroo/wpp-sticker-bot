const { default: makeWASocket, DisconnectReason, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const fs = require('fs-extra');
const { podeUsar, registrarUso } = require('./utils');
const stickerService = require('./stickerService');
const qrcode = require('qrcode-terminal');
const P = require('pino');
const { Boom } = require('@hapi/boom');
const config = require('./config');


async function connectToWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info');
    
    const sock = makeWASocket({
        auth: state,
        logger: P({ level: 'silent' }),
        getMessage: async (key) => {
            return {
                conversation: ''
            }
        }
    });
    
    sock.ev.on('creds.update', saveCreds);
    
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;
        
        if (qr) {
            console.log('\n🔍 Escaneie o QR Code abaixo no seu WhatsApp:');
            qrcode.generate(qr, { small: true });
        }
        
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('❌ Conexão fechada devido a:', lastDisconnect.error, '\nReconectando:', shouldReconnect);
            
            if (shouldReconnect) {
                connectToWhatsApp();
            }
        } else if (connection === 'open') {
            console.log('✅ Conectado com sucesso!');
        }
    });
    
    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        
        if (!msg.message || msg.key.fromMe) return;
        
        const chat = msg.key.remoteJid;
        const messageText = msg.message?.conversation || 
                           msg.message?.extendedTextMessage?.text || 
                           msg.message?.imageMessage?.caption || 
                           msg.message?.videoMessage?.caption || '';
        
        console.log('\n📩 Nova mensagem de:', chat);
        console.log('💬 Conteúdo:', messageText);
        
        const stickerRequest = stickerService.extractStickerRequest(messageText);
        
        if (stickerRequest) {
            try {
                console.log('\n🎯 Pedido de sticker identificado:', stickerRequest);
                
                const loadingMessages = [
                    `🔍 Procurando as melhores figurinhas de "${stickerRequest}" para você...`,
                    `✨ Garimpando stickers incríveis de "${stickerRequest}"...`,
                    `🎨 Selecionando figurinhas exclusivas de "${stickerRequest}"...`,
                    `🚀 Buscando nos melhores cantos da internet por "${stickerRequest}"...`,
                    `🎯 Encontrando stickers únicos de "${stickerRequest}" só para você...`
                ];
                
                const randomLoadingMessage = loadingMessages[Math.floor(Math.random() * loadingMessages.length)];
                
                await sock.sendMessage(chat, { 
                    text: randomLoadingMessage 
                });
                
                const stickers = await stickerService.getStickers(stickerRequest);
                
                if (stickers.length > 0) {
                    console.log(`\n📤 Enviando ${stickers.length} stickers...`);
                    
                    const successMessages = [
                        `🎉 Encontrei ${stickers.length} figurinhas incríveis! Enviando agora...`,
                        `✅ ${stickers.length} stickers selecionados especialmente para você!`,
                        `🔥 Preparei ${stickers.length} figurinhas top! Vai aí...`,
                        `🎨 ${stickers.length} stickers únicos chegando!`,
                        `⚡ ${stickers.length} figurinhas fresquinhas saindo do forno!`
                    ];
                    
                    const randomSuccessMessage = successMessages[Math.floor(Math.random() * successMessages.length)];
                    
                    await sock.sendMessage(chat, { 
                        text: randomSuccessMessage 
                    });
                    
                    for (const stickerPath of stickers) {
                        try {
                            await sock.sendMessage(chat, { 
                                sticker: await fs.readFile(stickerPath)
                            });
                            
                            await new Promise(resolve => setTimeout(resolve, 1000));
                        } catch (error) {
                            console.error('❌ Erro ao enviar sticker:', error.message);
                        }
                    }
                    
                    await stickerService.cleanup(stickers);
                    
                    const finalMessages = [
                        '🎯 Pronto! Espero que tenha gostado das figurinhas! 😊',
                        '✨ Missão cumprida! Pode pedir mais quando quiser! 🚀',
                        '🔥 Aí estão! Se precisar de mais, é só chamar! 😉',
                        '🎉 Figurinhas entregues com sucesso! Próximo pedido? 😎',
                        '⭐ Espero que use bastante! Estou aqui para mais! 🤖'
                    ];
                    
                    const randomFinalMessage = finalMessages[Math.floor(Math.random() * finalMessages.length)];
                    
                    await sock.sendMessage(chat, { 
                        text: randomFinalMessage 
                    });
                    
                    console.log('✅ Todos os stickers foram enviados!');
                } else {
                    const errorMessages = [
                        `😔 Poxa, não consegui encontrar figurinhas de "${stickerRequest}" desta vez...\n\n💡 Que tal tentar:\n• Usar termos mais simples\n• Tentar em inglês\n• Pedir algo mais popular\n\nExemplos: "gato", "meme", "amor", "engraçado" 🎯`,
                        `🤔 Hmm, "${stickerRequest}" não trouxe resultados...\n\n✨ Dicas para encontrar mais figurinhas:\n• Tente palavras-chave diferentes\n• Use nomes de personagens famosos\n• Experimente temas populares\n\nVamos tentar novamente? 😊`,
                        `😅 Ops! Não achei nada para "${stickerRequest}"...\n\n🎨 Sugestões que sempre funcionam:\n• "stitch", "pikachu", "memes"\n• "gato", "cachorro", "amor"\n• "engraçado", "feliz", "triste"\n\nQual vai ser o próximo? 🚀`,
                        `🔍 Busquei em todo canto mas "${stickerRequest}" não deu match...\n\n💭 Que tal tentar:\n• Nomes de artistas: "anitta", "bts"\n• Personagens: "naruto", "mickey"\n• Sentimentos: "feliz", "apaixonado"\n\nBora tentar outro? 😉`
                    ];
                    
                    const randomErrorMessage = errorMessages[Math.floor(Math.random() * errorMessages.length)];
                    
                    await sock.sendMessage(chat, { 
                        text: randomErrorMessage 
                    });
                }
            } catch (error) {
                console.error('❌ Erro ao processar pedido de sticker:', error);

                const techErrorMessages = [
                    '🤖 Oops! Tive um probleminha técnico aqui...\n\n🔧 Mas não desista! Tenta de novo em alguns segundos que eu já me recupero! 💪',
                    '😅 Deu uma travadinha no sistema...\n\n⚡ Já estou me reorganizando! Pode tentar novamente? Prometo que vai funcionar! 🚀',
                    '🛠️ Houston, tivemos um problema!\n\n🎯 Mas já estou resolvendo! Tenta mais uma vez? Desta vez vai dar certo! 😊',
                    '🤯 Algo deu errado nos meus circuitos...\n\n🔄 Já reiniciei tudo! Bora tentar de novo? Estou pronto para mais figurinhas! 🎨'
                ];
                
                const randomTechErrorMessage = techErrorMessages[Math.floor(Math.random() * techErrorMessages.length)];
                
                await sock.sendMessage(chat, { 
                    text: randomTechErrorMessage 
                });
            }
        }
    });
}

console.log('🤖 Iniciando WhatsApp Sticker Bot...');
console.log('📱 Aguardando QR Code...');


connectToWhatsApp();
