import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'sortByYear'
})
export class SortByYearPipe implements PipeTransform {

  transform(value: any[]): any[] {
    return value.sort((n1,n2) => {
      return n2.year - n1.year;
    });
  }
}
