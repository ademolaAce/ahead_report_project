import { Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../material/material-module';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  templateUrl: './button.html',
})
export class ButtonComponent {

  label = input<string | null>(null);

  type = input<'button' | 'submit' | 'reset'>('button');

  variant = input<'primary' | 'secondary' | 'danger'>('primary');

  disabled = input(false);

  clicked = output<void>();

 buttonClass = computed(() => {
  let classes =
    'inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl font-medium transition';

  switch (this.variant()) {
    case 'secondary':
      classes +=
        ' border border-slate-300 text-slate-700 hover:bg-slate-100';
      break;

    case 'danger':
      classes +=
        ' bg-slate-600 text-white hover:bg-slate-700';
      break;

    default:
      classes +=
        ' bg-amber-500 text-white hover:bg-amber-600';
  }

  classes +=
    ' disabled:opacity-50 disabled:cursor-not-allowed';

  return classes;
});

  onClick(): void {
    if (!this.disabled()) {
      this.clicked.emit();
    }
  }
}