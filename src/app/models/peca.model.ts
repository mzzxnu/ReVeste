
export type Destino = 'Doação' | 'Troca' | 'Reutilização';

export type Conservacao =
  | 'Novo'
  | 'Ótimo estado'
  | 'Bom estado'
  | 'Precisa de reparo';

export interface Peca {
  id: number;
  nome: string;
  categoria: string;
  tamanho: string;
  conservacao: Conservacao;
  destino: Destino;
  imagem?: string;
  concluida: boolean;
  concluidaEm?: number;
  criadaEm: number;
}
