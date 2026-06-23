import { Directive, Input, ElementRef, OnChanges, SimpleChanges, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appStockStatus]',
  standalone: true
})
export class StockStatusDirective implements OnChanges {

  @Input('appStockStatus') quantiteStock: number = 0;
  @Input() seuilBas: number = 5;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  /**
   * ngOnChanges : appelé à chaque changement de valeur d'un @Input
   * Ici il recalcule le style quand le stock change
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['quantiteStock'] || changes['seuilBas']) { this.appliquerStyle(); }
  }

  private appliquerStyle(): void {
    // Réinitialiser les classes précédentes
    this.renderer.removeClass(this.el.nativeElement, 'stock-critique');
    this.renderer.removeClass(this.el.nativeElement, 'stock-bas');
    this.renderer.removeClass(this.el.nativeElement, 'stock-ok');

    if (this.quantiteStock === 0) {
      this.renderer.addClass(this.el.nativeElement, 'stock-critique');
    } else if (this.quantiteStock <= this.seuilBas) {
      this.renderer.addClass(this.el.nativeElement, 'stock-bas');
    } else {
      this.renderer.addClass(this.el.nativeElement, 'stock-ok');
    }
  }
}
