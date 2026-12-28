import { Component, computed, input, signal } from '@angular/core';
import { EquipmentType } from '../../models/equipment.model';

/**
 * The picture of an item. If it cannot be loaded, an icon of its type
 * takes its place.
 */
@Component({
  selector: 'app-item-art',
  standalone: true,
  templateUrl: './item-art.component.html',
  styleUrls: ['./item-art.component.scss'],
})
export class ItemArtComponent {
  src = input.required<string>();
  type = input.required<string>();

  failed = signal(false);

  icon = computed(() => {
    switch (this.type()) {
      case EquipmentType.HEAD:
        return 'mortarboard-fill';
      case EquipmentType.BODY:
        return 'shield-fill';
      default:
        return 'gem';
    }
  });
}
