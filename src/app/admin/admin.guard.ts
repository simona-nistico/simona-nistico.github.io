import { inject } from '@angular/core'
import { toObservable } from '@angular/core/rxjs-interop'
import { CanActivateChildFn, Router } from '@angular/router'
import { filter, map, take } from 'rxjs'
import { AuthGateway } from '../core/auth.service'

/** Only decides what to show: what really protects the content are the Firestore rules. */
export const adminGuard: CanActivateChildFn = () => {
  const login = inject(Router).createUrlTree(['/admin/login'])
  return toObservable(inject(AuthGateway).user).pipe(
    filter(user => user !== undefined),
    take(1),
    map(user => (user ? true : login)),
  )
}
