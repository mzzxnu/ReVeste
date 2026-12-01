
import { Component, input, output } from '@angular/core';
import { Peca } from '../../models/peca.model';

@Component({
  selector: 'app-peca-card',
  standalone: true,
  templateUrl: './peca-card.html',
  styleUrl: './peca-card.css'
})
export class PecaCard {

  peca = input.required<Peca>();

  concluir = output<number>();
  remover = output<number>();
  editar = output<Peca>();

}
