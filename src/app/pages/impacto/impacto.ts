import { Component, inject, computed } from '@angular/core';
import { GuardaRoupaService } from '../../services/guarda-roupa.service';

@Component({
  selector: 'app-impacto',
  standalone: true,
  templateUrl: './impacto.html',
  styleUrl: './impacto.css'
})
export class Impacto {

  private readonly guardaRoupa = inject(GuardaRoupaService);

  readonly pecas = this.guardaRoupa.pecas;

  readonly totalPecas = computed(() => this.pecas().length);

  readonly totalDoacoes = computed(() =>
    this.pecas().filter(p => p.destino === 'Doação').length
  );

  readonly totalTrocas = computed(() =>
    this.pecas().filter(p => p.destino === 'Troca').length
  );

  readonly totalReutilizacoes = computed(() =>
    this.pecas().filter(p => p.destino === 'Reutilização').length
  );

  readonly totalConcluidas = computed(() =>
    this.pecas().filter(p => p.concluida).length
  );

  // Meta de ações sustentáveis por semana
readonly metaSemanal = 5;

// Conta as ações concluídas desde segunda-feira
readonly acoesDaSemana = computed(() => {

  const hoje = new Date();

  const inicioSemana = new Date(hoje);

  inicioSemana.setHours(0, 0, 0, 0);

  const dia = inicioSemana.getDay();

  const diferenca = (dia + 6) % 7;

  inicioSemana.setDate(
    inicioSemana.getDate() - diferenca
  );

  return this.pecas().filter(peca =>
    peca.concluida &&
    peca.concluidaEm !== undefined &&
    peca.concluidaEm >= inicioSemana.getTime()
  ).length;
});

// Calcula o percentual da meta alcançada
readonly progressoSemanal = computed(() =>
  Math.min(
    (this.acoesDaSemana() / this.metaSemanal) * 100,
    100
  )
);

// Calcula quantas ações faltam
readonly acoesRestantes = computed(() =>
  Math.max(
    this.metaSemanal - this.acoesDaSemana(),
    0
  )
);

}