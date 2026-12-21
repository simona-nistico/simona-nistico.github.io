import { inject, Injectable } from '@angular/core'
import { CanDeactivateFn } from '@angular/router'

/** Which open forms hold text that has not been saved. */
@Injectable({ providedIn: 'root' })
export class UnsavedChanges {
  private readonly forms = new Set<object>()

  mark(form: object, unsaved: boolean): void {
    if (unsaved) { this.forms.add(form) }
    else { this.forms.delete(form) }
  }

  any(): boolean { return this.forms.size > 0 }

  /** Asks before losing the text of one form. */
  mayClose(form: object | undefined): boolean {
    return !form || !this.forms.has(form) || this.ask()
  }

  /** Asks before losing everything on the page. */
  mayLeave(): boolean {
    if (this.any() && !this.ask()) { return false }
    this.forms.clear()
    return true
  }

  private ask(): boolean {
    // eslint-disable-next-line no-alert -- the browser's own dialog blocks the navigation until there is an answer
    return window.confirm('You have changes that are not saved. Leave them?')
  }
}

export const unsavedGuard: CanDeactivateFn<unknown> = () => inject(UnsavedChanges).mayLeave()
