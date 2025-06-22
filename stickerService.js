const axios = require('axios');
const fs = require('fs-extra');
const path = require('path');
const config = require('./config');
const sharp = require('sharp');

class StickerService {
  constructor() {
    this.tempDir = './temp';
    this.APIs = {
      giphy: 'https://api.giphy.com/v1/gifs/search',
      tenor: 'https://tenor.googleapis.com/v2/search',
      duckduckgo: 'https://duckduckgo.com/',
      imgur: 'https://api.imgur.com/3/gallery/search'
    };
    this.stickerHistory = new Set();
    this.loadStickerHistory();
    this.ensureTempDir();
  }

  async ensureTempDir() {
    await fs.ensureDir(this.tempDir);
  }

  async loadStickerHistory() {
    try {
      if (await fs.pathExists(config.STICKER_HISTORY_FILE)) {
        const history = await fs.readJson(config.STICKER_HISTORY_FILE);
        this.stickerHistory = new Set(history);
        console.log(`📚 Carregado histórico de ${this.stickerHistory.size} stickers únicos`);
      }
    } catch (error) {
      console.error('❌ Erro ao carregar histórico de stickers:', error.message);
      this.stickerHistory = new Set();
    }
  }

  async saveStickerHistory() {
    try {
      const historyArray = Array.from(this.stickerHistory);
  
      if (historyArray.length > config.STICKER_HISTORY_SIZE) {
        const limitedHistory = historyArray.slice(-config.STICKER_HISTORY_SIZE);
        this.stickerHistory = new Set(limitedHistory);
      }
      
      await fs.writeJson(config.STICKER_HISTORY_FILE, Array.from(this.stickerHistory));
      console.log(`💾 Histórico salvo com ${this.stickerHistory.size} stickers únicos`);
    } catch (error) {
      console.error('❌ Erro ao salvar histórico de stickers:', error.message);
    }
  }

  // Adicionar sticker ao histórico
  addToHistory(stickerUrl) {
    this.stickerHistory.add(stickerUrl);
  }

  // Verificar se sticker já foi usado
  isUsedSticker(stickerUrl) {
    return this.stickerHistory.has(stickerUrl);
  }

  // Função para extrair o que o usuário quer das figurinhas
  extractStickerRequest(message) {
    const text = message.toLowerCase().trim();
    
    // Se for apenas uma palavra, assume que é o que o usuário quer
    if (!text.includes(' ') && text.length > 2) {
      return text;
    }
    
    // Padrões em português
    const ptPatterns = [
      /(?:quero|queria|preciso|manda|envia|me\s+da|me\s+manda)\s+(?:figurinha[s]?|sticker[s]?|adesivo[s]?)\s+(?:do|da|de|sobre|com)\s+(.+)/i,
      /(?:figurinha[s]?|sticker[s]?|adesivo[s]?)\s+(?:do|da|de|sobre|com)\s+(.+)/i,
      /(?:quero|queria|preciso|manda|envia)\s+(.+)\s+(?:figurinha[s]?|sticker[s]?|adesivo[s]?)/i,
      /(.+)\s+(?:figurinha[s]?|sticker[s]?|adesivo[s]?)/i,
      /busca[r]?\s+(?:figurinha[s]?|sticker[s]?|adesivo[s]?)\s+(?:do|da|de|sobre|com)\s+(.+)/i,
      /procura[r]?\s+(?:figurinha[s]?|sticker[s]?|adesivo[s]?)\s+(?:do|da|de|sobre|com)\s+(.+)/i
    ];

    // Padrões em inglês
    const enPatterns = [
      /(?:i\s+want|i\s+need|send|give\s+me)\s+(?:sticker[s]?|gif[s]?)\s+(?:of|about|with)\s+(.+)/i,
      /(?:sticker[s]?|gif[s]?)\s+(?:of|about|with)\s+(.+)/i,
      /(?:search|find|look\s+for)\s+(?:sticker[s]?|gif[s]?)\s+(?:of|about|with)\s+(.+)/i,
      /(.+)\s+(?:sticker[s]?|gif[s]?)/i
    ];

    // Tentar padrões em português primeiro
    for (const pattern of ptPatterns) {
      const match = text.match(pattern);
      if (match) {
        return match[1].trim();
      }
    }

    // Depois tentar padrões em inglês
    for (const pattern of enPatterns) {
      const match = text.match(pattern);
      if (match) {
        return match[1].trim();
      }
    }

    // Se a mensagem tem mais de uma palavra mas não segue os padrões,
    // assume que é o que o usuário quer
    if (text.length > 2) {
      return text;
    }

    return null;
  }

  // Buscar GIFs no Giphy (mais confiável que stickers)
  async searchGiphy(query) {
    try {
      const response = await axios.get(this.APIs.giphy, {
        params: {
          api_key: config.GIPHY_API_KEY,
          q: query,
          limit: 20,
          rating: 'g'
        },
        timeout: config.REQUEST_TIMEOUT
      });

      if (response.data && response.data.data) {
        return response.data.data.map(item => ({
          url: item.images.fixed_height_downsampled.webp || item.images.fixed_height.url,
          title: item.title,
          source: 'giphy',
          id: item.id,
          isPhoto: false
        })).filter(item => item.url && item.url.startsWith('http'));
      }
      return [];
    } catch (error) {
      console.error('❌ Erro ao buscar no Giphy:', error.message);
      return [];
    }
  }

  // Buscar no Tenor (mais confiável)
  async searchTenor(query) {
    try {
      const response = await axios.get(this.APIs.tenor, {
        params: {
          key: config.TENOR_API_KEY,
          q: query,
          limit: 20,
          media_filter: 'gif'
        },
        timeout: config.REQUEST_TIMEOUT
      });

      if (response.data && response.data.results) {
        return response.data.results.map(item => ({
          url: item.media_formats.gif?.url || item.media_formats.mp4?.url,
          title: item.content_description,
          source: 'tenor',
          id: item.id,
          isPhoto: false
        })).filter(item => item.url && item.url.startsWith('http'));
      }
      return [];
    } catch (error) {
      console.error('❌ Erro ao buscar no Tenor:', error.message);
      return [];
    }
  }

  // Buscar stickers em múltiplas fontes
  async searchStickers(query) {
    try {
      console.log('🔍 Buscando stickers para:', query);
      
      // Buscar em paralelo nas APIs que funcionam
      const [giphyResults, tenorResults] = await Promise.all([
        this.searchGiphy(query),
        this.searchTenor(query)
      ]);

      // Combinar resultados
      const allStickers = [...giphyResults, ...tenorResults];
      
      // Filtrar URLs válidas
      const validStickers = allStickers.filter(sticker => 
        sticker.url && 
        sticker.url.startsWith('http') && 
        !this.isUsedSticker(sticker.url)
      );
      
      console.log(`🔍 Total encontrados: ${allStickers.length} (Giphy: ${giphyResults.length}, Tenor: ${tenorResults.length})`);
      console.log(`✅ Válidos e novos: ${validStickers.length}`);
      
      if (validStickers.length === 0) {
        console.log('⚠️ Nenhum sticker novo encontrado, usando alguns antigos...');
        const oldStickers = allStickers.filter(sticker => 
          sticker.url && sticker.url.startsWith('http')
        );
        return oldStickers.slice(0, config.MAX_STICKERS_PER_REQUEST);
      }
      
      // Embaralhar e limitar
      const shuffled = validStickers.sort(() => Math.random() - 0.5);
      const limited = shuffled.slice(0, config.MAX_STICKERS_PER_REQUEST);

      console.log(`🎯 Selecionados ${limited.length} stickers únicos`);
      return limited;
    } catch (error) {
      console.error('❌ Erro ao buscar stickers:', error.message);
      return [];
    }
  }

  // Converter para sticker
  async convertToSticker(inputPath) {
    try {
      const outputPath = inputPath.replace(/\.(gif|jpg|jpeg|png|webp)$/i, '.webp');
      
      await sharp(inputPath)
        .resize(512, 512, {
          fit: 'inside',
          withoutEnlargement: true
        })
        .webp({ quality: 80 })
        .toFile(outputPath);
      
      // Remover arquivo original se for diferente
      if (inputPath !== outputPath) {
        await fs.remove(inputPath);
      }
      
      return outputPath;
    } catch (error) {
      console.error('❌ Erro ao converter para sticker:', error.message);
      return inputPath;
    }
  }

  // Baixar sticker
  async downloadSticker(sticker) {
    try {
      console.log(`📥 Baixando: ${sticker.url.substring(0, 50)}...`);
      
      const response = await axios.get(sticker.url, {
        responseType: 'arraybuffer',
        timeout: config.DOWNLOAD_TIMEOUT,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      // Detectar extensão do arquivo
      const contentType = response.headers['content-type'] || '';
      let extension = '.gif';
      if (contentType.includes('webp')) extension = '.webp';
      else if (contentType.includes('png')) extension = '.png';
      else if (contentType.includes('jpeg') || contentType.includes('jpg')) extension = '.jpg';
      
      const filename = `sticker_${Date.now()}_${Math.random().toString(36).substring(7)}${extension}`;
      const tempPath = path.join(this.tempDir, filename);
      
      await fs.writeFile(tempPath, Buffer.from(response.data));
      
      // Converter para sticker
      const finalPath = await this.convertToSticker(tempPath);
      
      // Adicionar ao histórico
      this.addToHistory(sticker.url);
      
      return finalPath;
    } catch (error) {
      console.error('❌ Erro ao baixar sticker:', error.message);
      return null;
    }
  }

  // Buscar e processar figurinhas
  async getStickers(query) {
    try {
      console.log('\n🎯 Iniciando busca de stickers para:', query);
      
      const stickers = await this.searchStickers(query);
      
      if (stickers.length === 0) {
        console.log('❌ Nenhum sticker encontrado');
        return [];
      }

      const downloadedStickers = [];
      const maxStickers = Math.min(stickers.length, config.MAX_STICKERS_PER_REQUEST);
      
      console.log(`⚙️ Processando ${maxStickers} stickers...`);
      
      for (let i = 0; i < maxStickers; i++) {
        const sticker = stickers[i];
        const stickerPath = await this.downloadSticker(sticker);
        
        if (stickerPath) {
          downloadedStickers.push(stickerPath);
          console.log(`✅ Sticker ${i + 1}/${maxStickers} processado (${sticker.source})`);
        } else {
          console.log(`❌ Falha ao processar sticker ${i + 1}/${maxStickers}`);
        }
        
        // Pequena pausa entre downloads
        await new Promise(resolve => setTimeout(resolve, 800));
      }
      
      // Salvar histórico atualizado
      await this.saveStickerHistory();
      
      console.log(`\n✨ Processamento concluído! ${downloadedStickers.length} stickers prontos para envio\n`);
      return downloadedStickers;
    } catch (error) {
      console.error('\n❌ Erro ao processar stickers:', error.message);
      return [];
    }
  }

  // Limpar arquivos temporários
  async cleanup(files) {
    try {
      console.log('\n🧹 Limpando arquivos temporários...');
      for (const file of files) {
        await fs.remove(file);
      }
      console.log('✅ Limpeza concluída\n');
    } catch (error) {
      console.error('❌ Erro ao limpar arquivos:', error.message);
    }
  }
}

module.exports = new StickerService(); 