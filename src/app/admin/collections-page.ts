import { Component, inject } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { CollectionView } from './collection-view'
import { EntityConfig } from './configs'

/** A page made of one or more collections, listed in the data of its route. */
@Component({
  selector: 'app-collections-page',
  imports: [CollectionView],
  template: `
    <h1 class="h2">{{ title }}</h1>
    @for (c of configs; track c.collection) { <app-collection-view [config]="c" [heading]="configs.length > 1" /> }
  `,
  styles: `:host { display: grid; gap: 40px; }`,
})
export class CollectionsPage {
  private readonly data = inject(ActivatedRoute).snapshot.data
  protected readonly title: string = this.data.title
  protected readonly configs: EntityConfig[] = this.data.configs
}
