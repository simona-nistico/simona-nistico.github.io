import { Component, computed, inject, input } from '@angular/core'
import { SITE_DOCS } from '../../lib/content'
import { ContentGateway } from '../core/content-gateway'
import { ContentStore } from '../core/content-store'
import { EntityForm } from './entity-form'
import { Field } from './fields'

type Value = Record<string, unknown>

/** The form of one of the single documents of the site. */
@Component({
  selector: 'app-document-view',
  imports: [EntityForm],
  template: `<div class="card"><app-entity-form [fields]="fields()" [value]="value()" [save]="save" /></div>`,
})
export class DocumentView {
  readonly doc = input.required<typeof SITE_DOCS[number]>()
  readonly fields = input.required<Field[]>()
  /** How the value is shown in the form, when it differs from how it is stored. */
  readonly prepare = input<(value: object) => object>(v => v)
  /** Last change to the value before it is written. */
  readonly finish = input<(value: Value) => Value>(v => v)

  private readonly gateway = inject(ContentGateway)
  private readonly all = inject(ContentStore).all
  protected readonly value = computed(() => this.prepare()(this.all()[this.doc()]))
  protected readonly save = (value: Value): Promise<void> => this.gateway.save(`site/${this.doc()}`, this.finish()(value))
}
