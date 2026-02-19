import { BadRequestException, Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';
import { evidenceObject } from './evidence-object'; // Importe seu tipo aqui

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME_CLOUD,
    api_key: process.env.CLOUDINARY_KEY_API,
    api_secret: process.env.CLOUDINARY_SECRET_API
});

@Injectable()
export class CloudinaryServiceEvidence {
  
  async uploadFile(buffer: Buffer, fileName?: string): Promise<evidenceObject> {
    // 1. Limpeza do nome do arquivo: remove acentos, espaços e caracteres especiais
    const cleanFileName = fileName
      ? fileName
          .normalize('NFD') // Decompõe caracteres acentuados (ex: 'ã' vira 'a' + '~')
          .replace(/[\u0300-\u036f]/g, '') // Remove os acentos
          .replace(/[^a-zA-Z0-9.\-_]/g, '_') // Substitui qualquer outro especial por '_'
      : `file_${Date.now()}`;

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'Plataforma-De-Inovacao-Aberta-Corporativa',
          resource_type: 'auto', // Permite que o Cloudinary identifique o arquivo
          public_id: cleanFileName.split('.')[0], // Define o nome sem a extensão duplicada
        },
        (error, result) => {
          if (error || !result) {
            return reject(new BadRequestException(error?.message || 'Erro no upload para Cloudinary'));
          }

          // 2. Mapeamento para o seu tipo evidenceObject
          // O Cloudinary classifica PDF como 'image' ou 'raw' dependendo do caso.
          // Aqui garantimos que no seu sistema ele seja 'document'.
          let finalType: evidenceObject['type'] = 'image';

          const isPdf = result.format === 'pdf' || result.secure_url.toLowerCase().endsWith('.pdf');
          const isRaw = result.resource_type === 'raw';

          if (isPdf || isRaw) {
            finalType = 'document';
          } else if (result.resource_type === 'video') {
            finalType = 'video';
          }

          resolve({
            url: result.secure_url,
            public_id: result.public_id,
            type: finalType,
          });
        },
      );

      // Converte o Buffer em Stream para o Cloudinary
      const readable = new Readable();
      readable.push(buffer);
      readable.push(null);
      readable.pipe(uploadStream);
    });
  }

  async deleteFile(public_id: string, type: evidenceObject['type']): Promise<void> {
    try {
      // Para o Cloudinary, o resource_type na deleção deve ser 'image', 'video' ou 'raw'.
      // PDFs geralmente ficam sob 'image' (se permitirem thumbs) ou 'raw'.
      // Na dúvida, tentamos mapear document -> image (comportamento padrão do auto-upload para PDF)
      const cloudinaryResourceType = (type === 'document') ? 'image' : type;

      await cloudinary.uploader.destroy(public_id, {
        resource_type: cloudinaryResourceType === 'video' ? 'video' : 'image',
      });
    } catch (error) {
      console.error('Erro ao deletar arquivo:', error);
      // Não lançamos erro aqui para não travar a deleção do registro no banco
    }
  }

  async uploadReport(buffer: Buffer, fileName: string): Promise<evidenceObject> {
    const cleanFileName = fileName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9.\-_]/g, '_');

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'Plataforma-De-Inovacao-Aberta-Corporativa',
          resource_type: 'raw',
          public_id: cleanFileName.split('.')[0],
        },
        (error, result) => {
          if (error || !result) {
            return reject(new BadRequestException(error?.message || 'Erro no upload do relatório'));
          }

          resolve({
            url: result.secure_url,
            public_id: result.public_id,
            type: 'document',
          });
        },
      );

      uploadStream.end(buffer);
    });
  }
}
