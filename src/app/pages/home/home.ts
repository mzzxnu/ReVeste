
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { PecaCard } from '../../components/peca-card/peca-card';
import { Destino, Peca } from '../../models/peca.model';
import { GuardaRoupaService } from '../../services/guarda-roupa.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule, PecaCard],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {

  private readonly guardaRoupa = inject(GuardaRoupaService);

  readonly pecas = this.guardaRoupa.pecas;

  busca = signal('');
  filtro = signal('Todas');

  nome = '';
  categoria = 'Blusa';
  tamanho = 'M';
  conservacao: Peca['conservacao'] = 'Bom estado';
  destino: Destino = 'Doação';

  mostrarFormulario = signal(false);
  imagemSelecionada = signal<string | null>(null);

  // Guarda o ID da peça que está sendo editada
  idEmEdicao = signal<number | null>(null);

  selecionarImagem(event: Event): void {
    const input = event.target as HTMLInputElement;
    const arquivo = input.files?.[0];

    if (!arquivo) return;

    if (!arquivo.type.startsWith('image/')) {
      alert('Selecione um arquivo de imagem válido.');
      input.value = '';
      return;
    }

    // Redimensiona e comprime a foto para evitar ultrapassar o limite
    // de armazenamento do localStorage (as imagens são salvas em Base64).
    const leitor = new FileReader();

    leitor.onload = () => {
      const imagem = new Image();

      imagem.onload = () => {
        const limite = 1200;
        const proporcao = Math.min(
          1,
          limite / Math.max(imagem.width, imagem.height)
        );

        const largura = Math.max(1, Math.round(imagem.width * proporcao));
        const altura = Math.max(1, Math.round(imagem.height * proporcao));
        const canvas = document.createElement('canvas');

        canvas.width = largura;
        canvas.height = altura;

        const contexto = canvas.getContext('2d');

        if (!contexto) {
          alert('Não foi possível preparar a imagem. Tente outra foto.');
          input.value = '';
          return;
        }

        // Fundo branco para manter compatibilidade ao converter para JPEG.
        contexto.fillStyle = '#ffffff';
        contexto.fillRect(0, 0, largura, altura);
        contexto.drawImage(imagem, 0, 0, largura, altura);

        const imagemComprimida = canvas.toDataURL('image/jpeg', 0.78);
        this.imagemSelecionada.set(imagemComprimida);
      };

      imagem.onerror = () => {
        alert('Não foi possível processar essa imagem.');
        input.value = '';
      };

      imagem.src = leitor.result as string;
    };

    leitor.onerror = () => {
      alert('Não foi possível carregar a imagem.');
      input.value = '';
    };

    leitor.readAsDataURL(arquivo);
  }

  readonly pecasFiltradas = computed(() => {
    const termo = this.busca().toLowerCase();

    return this.pecas().filter(peca => {
      const correspondeBusca =
        `${peca.nome} ${peca.categoria}`
          .toLowerCase()
          .includes(termo);

      const correspondeFiltro =
        this.filtro() === 'Todas' ||
        peca.destino === this.filtro();

      return correspondeBusca && correspondeFiltro;
    });
  });

  // Abre o formulário preenchido com os dados da peça
  iniciarEdicao(peca: Peca): void {
    this.idEmEdicao.set(peca.id);

    this.nome = peca.nome;
    this.categoria = peca.categoria;
    this.tamanho = peca.tamanho;
    this.conservacao = peca.conservacao;
    this.destino = peca.destino;

    this.imagemSelecionada.set(peca.imagem ?? null);

    this.mostrarFormulario.set(true);
  }

  // Salva uma nova peça ou atualiza uma existente
  salvarPeca(): void {
    if (!this.nome.trim()) return;

    const dados = {
      nome: this.nome.trim(),
      categoria: this.categoria,
      tamanho: this.tamanho,
      conservacao: this.conservacao,
      destino: this.destino,
      imagem: this.imagemSelecionada() ?? undefined
    };

    const id = this.idEmEdicao();

    const salvou = id !== null
      ? this.guardaRoupa.editarPeca(id, dados)
      : this.guardaRoupa.adicionarPeca(dados);

    if (!salvou) {
      alert(
        'Não foi possível salvar esta peça. O armazenamento do navegador pode estar cheio. ' +
        'Tente usar uma foto menor.'
      );
      return;
    }

    this.limparFormulario();
  }

  // Cancela a edição ou o cadastro
  cancelarFormulario(): void {
    this.limparFormulario();
  }

  private limparFormulario(): void {
    this.nome = '';
    this.categoria = 'Blusa';
    this.tamanho = 'M';
    this.conservacao = 'Bom estado';
    this.destino = 'Doação';

    this.imagemSelecionada.set(null);
    this.idEmEdicao.set(null);
    this.mostrarFormulario.set(false);
  }

  concluirPeca(id: number): void {
    this.guardaRoupa.alternarConclusao(id);
  }

  removerPeca(id: number): void {
    this.guardaRoupa.removerPeca(id);
  }
}
