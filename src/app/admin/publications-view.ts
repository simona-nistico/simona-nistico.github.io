import { Component } from '@angular/core'
import { BibtexImport } from './bibtex-import'
import { CollectionView } from './collection-view'
import { CONFIGS } from './configs'

@Component({
  selector: 'app-publications-view',
  imports: [BibtexImport, CollectionView],
  template: `
    <h1 class="h2">Publications</h1>
    <app-bibtex-import />
    <app-collection-view [config]="config" [heading]="false" />
  `,
  styles: `:host { display: grid; gap: 32px; }`,
})
export class PublicationsView {
  protected readonly config = CONFIGS.publications
}
