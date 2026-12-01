import { Injectable, signal } from '@angular/core';
import { Peca } from '../models/peca.model';

const STORAGE_KEY = 'reveste-pecas';

@Injectable({
  providedIn: 'root'
})
export class GuardaRoupaService {

  // O signal mantém a lista atualizada enquanto a aplicação está aberta.
  // Na inicialização, carregarPecas() recupera os dados que ficaram no navegador.
  private listaPecas = signal<Peca[]>(this.carregarPecas());

  pecas = this.listaPecas.asReadonly();

  // Recupera as peças salvas no navegador
  private carregarPecas(): Peca[] {
    try {
      // localStorage guarda os dados como texto; por isso usamos JSON.parse
      // para transformar esse texto novamente em uma lista de peças.
      const dados = localStorage.getItem(STORAGE_KEY);

      return dados ? JSON.parse(dados) as Peca[] : [];
    } catch {
      return [];
    }
  }

  // Tenta salvar a lista no navegador. Se o armazenamento estiver cheio,
  // retorna false e mantém a lista anterior sem alterações.
  private salvarLista(pecas: Peca[]): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pecas));
      return true;
    } catch (erro) {
      console.error('Não foi possível salvar as peças no navegador:', erro);
      return false;
    }
  }

  // Cadastra uma nova peça
  adicionarPeca(
    peca: Omit<Peca, 'id' | 'concluida' | 'criadaEm'>
  ): boolean {
    const agora = Date.now();

    const novaPeca: Peca = {
      ...peca,
      id: agora,
      concluida: false,
      criadaEm: agora
    };

    const atualizadas = [novaPeca, ...this.listaPecas()];

    if (!this.salvarLista(atualizadas)) return false;

    this.listaPecas.set(atualizadas);
    return true;
  }

  // Atualiza as informações de uma peça
  editarPeca(
    id: number,
    dados: Partial<Omit<Peca, 'id' | 'criadaEm'>>
  ): boolean {
    const atualizadas = this.listaPecas().map(peca =>
      peca.id === id ? { ...peca, ...dados } : peca
    );

    if (!this.salvarLista(atualizadas)) return false;

    this.listaPecas.set(atualizadas);
    return true;
  }

  // Marca uma peça como concluída ou desfaz a conclusão
  alternarConclusao(id: number): boolean {
    const atualizadas = this.listaPecas().map(peca =>
      peca.id === id
        ? {
            ...peca,
            concluida: !peca.concluida,
            concluidaEm: peca.concluida ? undefined : Date.now()
          }
        : peca
    );

    if (!this.salvarLista(atualizadas)) return false;

    this.listaPecas.set(atualizadas);
    return true;
  }

  // Remove uma peça
  removerPeca(id: number): boolean {
    const atualizadas = this.listaPecas().filter(peca => peca.id !== id);

    if (!this.salvarLista(atualizadas)) return false;

    this.listaPecas.set(atualizadas);
    return true;
  }
}
